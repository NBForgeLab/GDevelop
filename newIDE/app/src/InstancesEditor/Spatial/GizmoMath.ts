import { add, axes, dot, type Vec, type Box, type Point } from './Camera';
import type { Tool } from './Transform';
import type { Frame, Handle } from './Gizmo';

export type Pose = {
  position: Vec;
  rotation: Vec;
  size: Vec;
  pivot: Vec;
  center: Vec;
  basis: Vec[];
};
export const minus = (a: Vec, b: Vec) => add(a, b, -1);
const mul = (v: Vec, k: number): Vec => [v[0] * k, v[1] * k, v[2] * k];
const cross = (a: Vec, b: Vec): Vec => [
  a[1] * b[2] - a[2] * b[1],
  a[2] * b[0] - a[0] * b[2],
  a[0] * b[1] - a[1] * b[0],
];
const unit = (v: Vec) => mul(v, 1 / (Math.hypot(...v) || 1));
export function corners(box: Box) {
  return Array.from({ length: 8 }, (_, n) =>
    box.basis.reduce(
      (p, v, i) => add(p, v, box.half[i] * ((n >> i) & 1 ? 1 : -1)),
      box.center
    )
  );
}
export function boundsCenter(points: Vec[]): Vec {
  const lo: Vec = [Infinity, Infinity, Infinity],
    hi: Vec = [-Infinity, -Infinity, -Infinity];
  for (const p of points)
    for (let i = 0; i < 3; i++) {
      lo[i] = Math.min(lo[i], p[i]);
      hi[i] = Math.max(hi[i], p[i]);
    }
  return mul(add(lo, hi), 0.5);
}
// Solve both frustum inequalities for every corner, including its signed depth.
export function fitDistance(
  points: Vec[],
  center: Vec,
  frame: Pick<Frame, 'right' | 'up' | 'forward'>,
  focal: number,
  width: number,
  height: number
) {
  let distance = 1;
  for (const p of points) {
    const v = minus(p, center);
    distance = Math.max(
      distance,
      Math.max(
        1,
        (Math.abs(dot(v, frame.right)) * focal) / (0.35 * width),
        (Math.abs(dot(v, frame.up)) * focal) / (0.35 * height)
      ) - dot(v, frame.forward)
    );
  }
  return distance;
}

export function orientedFrame(frame: Frame, basis: Vec[]): Frame {
  const project = (v: Vec): Vec => [
    dot(basis[0], v),
    dot(basis[1], v),
    dot(basis[2], v),
  ];
  return {
    ...frame,
    right: project(frame.right),
    up: project(frame.up),
    forward: project(frame.forward),
    eye: frame.eye && project(frame.eye),
  };
}

// Coordinates are relative to the frozen drag pivot, in the chosen axis basis.
function planeHit(frame: Frame, point: Point, normal: Vec) {
  const offset = add(
    mul(frame.right, (point[0] - frame.origin[0]) / frame.pixelsPerUnit),
    frame.up,
    (frame.origin[1] - point[1]) / frame.pixelsPerUnit
  );
  const eye = frame.eye || add(offset, frame.forward, -1);
  const ray = frame.eye ? minus(offset, eye) : frame.forward;
  const denominator = dot(normal, ray);
  if (Math.abs(denominator) < 1e-6) return null;
  const t = -dot(normal, eye) / denominator;
  return t >= 0 && t < 1e5 ? add(eye, ray, t) : null;
}
export type Gesture = {
  angle?: number;
  axis: number;
  amount: Vec;
  point: Point;
  tool: Tool;
};
export function beginGesture(
  handle: Handle,
  frame: Frame,
  start: Point,
  tool: Tool
) {
  const { axis } = handle,
    normal = axes[axis % 4];
  const view = frame.eye ? unit(frame.eye) : frame.forward;
  const plane =
    axis >= 4
      ? axes[axis - 4]
      : axis === 3
        ? view
        : tool === 'Rotate'
          ? normal
          : minus(view, mul(normal, dot(view, normal)));
  const initial = planeHit(frame, start, plane);
  const fallback = handle.begin(start);
  const amount: Vec = [0, 0, 0];
  let previous = start,
    lastAngle = 0;
  return (point: Point, precise: boolean): Gesture => {
    const from = planeHit(frame, previous, plane),
      to = planeHit(frame, point, plane);
    const gain = precise ? 0.1 : 1;
    if (tool === 'Move') {
      if (from && to) {
        const step = minus(to, from);
        for (let i = 0; i < 3; i++)
          if (axis === i || (axis >= 4 && axis - 4 !== i))
            amount[i] += gain * step[i];
      }
    } else if (tool === 'Rotate') {
      let delta = 0;
      if (initial && from && to && Math.abs(dot(view, normal)) > 0.18) {
        delta =
          (Math.atan2(dot(normal, cross(from, to)), dot(from, to)) * 180) /
          Math.PI;
      } else {
        const next = fallback(point);
        delta = next - lastAngle;
        lastAngle = next;
      }
      amount[axis] += gain * delta;
    } else {
      const dx = point[0] - previous[0],
        dy = point[1] - previous[1];
      const x = frame.right[axis],
        y = -frame.up[axis];
      const delta =
        axis === 3
          ? (dx - dy) / 120
          : (dx * x + dy * y) / (100 * Math.hypot(x, y));
      for (let i = 0; i < 3; i++)
        if (axis === 3 || axis === i) amount[i] += gain * delta;
    }
    previous = point;
    return { axis, tool, point, amount: [...amount], angle: handle.angle };
  };
}

function rotate(v: Vec, n: Vec, degrees: number) {
  const a = (degrees * Math.PI) / 180,
    c = Math.cos(a);
  return add(add(mul(v, c), cross(n, v), Math.sin(a)), n, dot(n, v) * (1 - c));
}
// ZYX Euler angles, with the equivalent representation nearest the original.
function euler([x, y, z]: Vec[], old: Vec): Vec {
  const pitch = Math.atan2(-x[2], Math.hypot(x[0], x[1]));
  const singular = Math.hypot(x[0], x[1]) < 1e-7;
  const roll = singular ? 0 : Math.atan2(y[2], z[2]);
  const yaw = singular ? Math.atan2(-y[0], y[1]) : Math.atan2(x[1], x[0]);
  const near = (v: Vec) =>
    v.map((a, i) => {
      const d = (a * 180) / Math.PI;
      return d + 360 * Math.round((old[i] - d) / 360);
    }) as Vec;
  const a = near([roll, pitch, yaw]),
    b = near([roll + Math.PI, Math.PI - pitch, yaw + Math.PI]);
  return Math.hypot(...minus(a, old)) <= Math.hypot(...minus(b, old)) ? a : b;
}
export function applyGesture(
  source: Pose,
  gesture: Gesture,
  basis: Vec[],
  pivot: Vec
) {
  const { tool, axis, amount } = gesture;
  let { position, rotation, size } = source;
  if (tool === 'Move') {
    position = basis.reduce((p, v, i) => add(p, v, amount[i]), position);
  } else if (tool === 'Rotate') {
    const turn = (v: Vec) => rotate(v, basis[axis], amount[axis]);
    rotation = euler(source.basis.map(turn), rotation);
    position = add(
      position,
      minus(turn(minus(source.pivot, pivot)), minus(source.pivot, pivot))
    );
  } else {
    size = size.map((s, i) => Math.max(0.01, s * (1 + amount[i]))) as Vec;
    // Resize about the requested center, accounting for the object's custom origin.
    const relative = minus(source.center, source.pivot);
    const offset = minus(source.pivot, source.position);
    const group = minus(source.center, pivot);
    source.basis.forEach((v, i) => {
      const change = size[i] / (source.size[i] || 1) - 1;
      position = add(position, v, (dot(v, group) - dot(v, relative)) * change);
      position[i] -= offset[i] * change;
    });
  }
  return { position, rotation, size };
}
