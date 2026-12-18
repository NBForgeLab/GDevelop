import type { Gesture } from './GizmoMath';
import type { Point, Vec } from './Camera';
import type { Tool } from './Transform';

export type Frame = {
  origin: Point;
  right: Vec;
  up: Vec;
  forward: Vec;
  pixelsPerUnit: number;
  eye?: Vec;
};
export type Handle = {
  axis: number;
  a: Point;
  b: Point;
  polygon?: Point[];
  gripRadius?: number;
  arrowLength?: number;
  angle?: number;
  // Each gesture keeps its initial projection even while the object moves.
  begin: (start: Point) => (point: Point) => number;
};
const colors = ['#ff485d', '#a4d91b', '#428fff'];
const tau = 2 * Math.PI;
const sub = (a: Point, b: Point): Point => [a[0] - b[0], a[1] - b[1]];
const cross = (a: Point, b: Point) => a[0] * b[1] - a[1] * b[0];
function line(
  ctx: CanvasRenderingContext2D,
  a: Point,
  b: Point,
  color: string,
  width: number
) {
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.beginPath();
  ctx.moveTo(...a);
  ctx.lineTo(...b);
  ctx.stroke();
}

export function drawBounds(
  ctx: CanvasRenderingContext2D,
  points: (Point | null)[]
) {
  // Corner bits encode XYZ. Projected winding identifies the front faces.
  const front = new Set<number>();
  for (let i = 0; i < 3; i++) {
    const j = 1 << ((i + 1) % 3),
      k = 1 << ((i + 2) % 3);
    for (const side of [0, 1 << i]) {
      const a = points[side],
        b = points[side + j],
        c = points[side + k];
      if (a && b && c && cross(sub(b, a), sub(c, a)) * (side ? 1 : -1) > 0.001)
        front.add(i * 2 + Number(!!side));
    }
  }
  ctx.save();
  for (const visible of [false, true]) {
    ctx.setLineDash(visible ? [] : [3, 4]);
    points.forEach((a, n) => {
      if (!a) return;
      for (let i = 0; i < 3; i++) {
        const bit = 1 << i,
          b = points[n | bit];
        if (!b || bit & n) continue;
        if (
          [0, 1, 2].some(
            (j) => i !== j && front.has(j * 2 + ((n >> j) & 1))
          ) === visible
        )
          line(
            ctx,
            a,
            b,
            visible ? '#ffb93f' : 'rgba(241,159,35,.52)',
            visible ? 1.35 : 1
          );
      }
    });
  }
  ctx.restore();
}

export function pickHandle(handles: Handle[], point: Point) {
  let best: Handle | undefined;
  let distance = 11;
  for (const h of handles) {
    if (h.polygon) {
      const poly = h.polygon;
      const sides = poly.map((a, i) =>
        cross(sub(poly[(i + 1) % 4], a), sub(point, a))
      );
      if (sides.every((x) => x >= 0) || sides.every((x) => x <= 0)) return h;
      continue;
    }
    if (h.gripRadius && Math.hypot(...sub(point, h.b)) <= h.gripRadius)
      return h;
    const [x, y] = sub(point, h.a),
      [u, v] = sub(h.b, h.a);
    const t = Math.min(1, Math.max(0, (x * u + y * v) / (u * u + v * v || 1)));
    const d = Math.hypot(x - t * u, y - t * v);
    if (
      h.arrowLength &&
      (1 - t) * Math.hypot(u, v) <= h.arrowLength + 1 &&
      d <= h.arrowLength * 0.49 + 1
    )
      return h;
    if (d <= distance) {
      distance = d;
      best = h;
    }
  }
  return best;
}

export function drawGhostBounds(
  ctx: CanvasRenderingContext2D,
  points: (Point | null)[]
) {
  ctx.save();
  ctx.setLineDash([6, 4]);
  points.forEach((p, n) => {
    if (!p) return;
    for (const bit of [1, 2, 4]) {
      const other = points[n | bit];
      if (!(n & bit) && other) {
        line(ctx, p, other, 'rgba(9,45,91,.58)', 2.8);
        line(ctx, p, other, 'rgba(121,233,255,.94)', 1.4);
      }
    }
  });
  ctx.restore();
}

// Screen-space length stays stable across zoom. Projection foreshortens each axis.
export function drawGizmo(
  ctx: CanvasRenderingContext2D,
  frame: Frame,
  tool: Tool,
  active?: number,
  size = 100,
  drag?: Gesture
) {
  const { origin, right, up, forward, pixelsPerUnit } = frame;
  const handles: Handle[] = [];
  const limit = Math.max(
    40,
    Math.min(ctx.canvas.clientWidth, ctx.canvas.clientHeight) * 0.32
  );
  const length = Math.min(size, limit);
  const axisLength = Math.min(size * 1.12, limit);
  const cap = Math.min(1.25, Math.max(0.86, length / 100));
  const opacity = (axis: number) => (drag && drag.axis !== axis ? 0.22 : 1);
  const width = ctx.canvas.clientWidth,
    height = ctx.canvas.clientHeight;
  const room = (p: number, d: number, limit: number) =>
    Math.abs(d) < 1e-6 ? Infinity : ((d > 0 ? limit - 20 : 20) - p) / d;
  const ringRadius = length * 0.9;
  let faceAxis = 3;
  const project = (v: Vec): Point => [
    origin[0] + v[0] * right[0] + v[1] * right[1] + v[2] * right[2],
    origin[1] - v[0] * up[0] - v[1] * up[1] - v[2] * up[2],
  ];
  const depth = (v: Vec) =>
    v[0] * forward[0] + v[1] * forward[1] + v[2] * forward[2];
  const faces: {
    vertices: Vec[];
    color: string;
    light: number;
    z: number;
    axis: number;
  }[] = [];
  function face(vertices: Vec[], color: string, light: number) {
    faces.push({
      vertices,
      axis: faceAxis,
      color,
      light,
      z: vertices.reduce((sum, v) => sum + depth(v), 0) / vertices.length,
    });
  }
  function cube(center: Vec, r: number, color: string) {
    for (let i = 0; i < 3; i++)
      for (const sign of [-1, 1]) {
        if (sign * forward[i] > 0) continue;
        const points = [
          [1, 1],
          [1, -1],
          [-1, -1],
          [-1, 1],
        ].map(([x, y]) => {
          const v: Vec = [...center];
          v[i] += sign * r;
          v[(i + 1) % 3] += x * r;
          v[(i + 2) % 3] += y * r;
          return v;
        });
        face(
          points,
          color,
          0.68 + 0.32 * Math.abs(forward[i]) + 0.07 * up[i] * sign
        );
      }
  }
  ctx.save();
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  const rings: {
    a: Point;
    b: Point;
    color: string;
    near: boolean;
    axis: number;
    begin: Handle['begin'];
    angle: number;
  }[] = [];
  if (tool === 'Move') {
    // Plane ids 4,5,6 omit X,Y,Z respectively.
    for (let i = 0; i < 3; i++) {
      if (Math.abs(forward[i]) < 0.28) continue;
      ctx.globalAlpha = opacity(i + 4);
      const j = (i + 1) % 3,
        k = (i + 2) % 3;
      const at = (x: number, y: number) => {
        const v: Vec = [0, 0, 0];
        v[j] = x * length;
        v[k] = y * length;
        return project(v);
      };
      const points = [
        at(0.15, 0.15),
        at(0.49, 0.15),
        at(0.49, 0.49),
        at(0.15, 0.49),
      ];
      const color = active === i + 4 ? '#ffcb27' : colors[i];
      ctx.beginPath();
      points.forEach((p, n) => (n ? ctx.lineTo(...p) : ctx.moveTo(...p)));
      ctx.closePath();
      ctx.fillStyle = color + (active === i + 4 ? 'c8' : '8c');
      ctx.fill();
      ctx.strokeStyle = color;
      ctx.lineWidth = 1.3;
      ctx.stroke();
      handles.push({
        a: at(0.32, 0.32),
        b: at(0.32, 0.32),
        axis: i + 4,
        polygon: points,
        begin: () => () => 0,
      });
    }
  }
  for (const i of [0, 1, 2].sort((a, b) => forward[b] - forward[a])) {
    faceAxis = i;
    ctx.globalAlpha = opacity(i);
    const color = active === i ? '#ffce32' : colors[i];
    const j = (i + 1) % 3,
      k = (i + 2) % 3;
    const vector = (along: number, x = 0, y = 0): Vec => {
      const v: Vec = [0, 0, 0];
      v[i] = along;
      v[j] = x;
      v[k] = y;
      return v;
    };
    if (tool === 'Rotate') {
      if (drag && drag.axis !== i) continue;
      const radius = ringRadius;
      const ring = (angle: number) =>
        vector(0, radius * Math.cos(angle), radius * Math.sin(angle));
      const u = sub(project(ring(0)), origin),
        v = sub(project(ring(Math.PI / 2)), origin);
      if (drag?.axis === i) {
        const start = drag.angle ?? 0;
        const total = (drag.amount[i] * Math.PI) / 180;
        const sweep =
          Math.abs(total) > tau ? total % tau || Math.sign(total) * tau : total;
        const steps = Math.max(1, Math.ceil(Math.abs(sweep) * 32));
        const at = (t: number) => project(ring(start + t * sweep));
        ctx.save();
        ctx.beginPath();
        ctx.moveTo(...origin);
        for (let n = 0; n <= steps; n++) ctx.lineTo(...at(n / steps));
        ctx.closePath();
        ctx.fillStyle = 'rgba(255,197,42,.32)';
        ctx.fill();
        ctx.setLineDash([5, 4]);
        line(ctx, origin, at(0), '#fff4bb', 2);
        ctx.setLineDash([]);
        line(ctx, origin, at(1), '#ffcc35', 2.5);
        ctx.restore();
      }
      for (let n = 0; n < 96; n++) {
        const t = (tau * n) / 96,
          a3 = ring(t),
          b3 = ring(t + tau / 96);
        const a = project(a3),
          b = project(b3);
        const begin: Handle['begin'] = (start) => {
          // Edge-on rings collapse to a line. Use the visible arc tangent.
          if (Math.abs(forward[i]) < 0.18) {
            const [dx, dy] = sub(b, a),
              d = Math.hypot(dx, dy) || 1;
            return (p) =>
              ((((p[0] - start[0]) * dx + (p[1] - start[1]) * dy) / d) * 180) /
              (Math.PI * radius);
          }
          const angle = (p: Point) => {
            const q = sub(p, origin);
            return Math.atan2(cross(u, q), cross(q, v));
          };
          let last = angle(start),
            total = 0;
          return (p) => {
            const next = angle(p),
              delta = next - last;
            total += Math.atan2(Math.sin(delta), Math.cos(delta));
            last = next;
            return (total * 180) / Math.PI;
          };
        };
        rings.push({
          a,
          b,
          axis: i,
          color,
          near: depth(a3) <= 0,
          begin,
          angle: t + tau / 192,
        });
      }
      continue;
    }
    const dx = right[i],
      dy = -up[i],
      d = Math.hypot(dx, dy);
    if (d < 0.22) continue;
    const dir: Point = [dx / d, dy / d];
    const space = Math.min(
      room(origin[0], dir[0], width),
      room(origin[1], dir[1], height)
    );
    const extent = Math.max(20, Math.min(axisLength * d, space)) / d;
    const tip = project(vector(extent));
    const head = Math.min(22 * cap, extent * d * 0.46);
    const a = project(vector(15 / d));
    const factor =
      tool === 'Move' ? 1 / (pixelsPerUnit * d * d) : 1 / (100 * d);
    handles.push({
      axis: i,
      a,
      b: tip,
      arrowLength: tool === 'Move' ? head : undefined,
      // Cover the projected cube corners, including the antialiased rim.
      gripRadius: tool === 'Scale' ? Math.sqrt(3) * 8.5 * cap + 1 : undefined,
      begin: (start) => (p) =>
        ((p[0] - start[0]) * dx + (p[1] - start[1]) * dy) * factor,
    });
    const halfWidth = active === i ? 2.5 : 2;
    if (tool === 'Move') {
      // Draw the shaft and broad, screen-facing tip as one path to avoid
      // overlapping translucent surfaces when another handle is active.
      const offset = (back: number, side: number): Point => [
        tip[0] - dir[0] * back - dir[1] * side,
        tip[1] - dir[1] * back + dir[0] * side,
      ];
      ctx.beginPath();
      ctx.moveTo(...tip);
      ctx.lineTo(...offset(head, head * 0.49));
      ctx.lineTo(...offset(head, halfWidth));
      ctx.lineTo(...offset(extent * d, halfWidth));
      ctx.lineTo(...offset(extent * d, -halfWidth));
      ctx.lineTo(...offset(head, -halfWidth));
      ctx.lineTo(...offset(head, -head * 0.49));
      ctx.closePath();
      ctx.fillStyle = color;
      ctx.fill();
    } else {
      line(
        ctx,
        origin,
        project(vector(extent - 6 * cap)),
        color,
        2 * halfWidth
      );
      cube(vector(extent), 8.5 * cap, color);
    }
  }
  // Stroke each arc as one path so adjacent translucent caps never stack.
  if (rings.length)
    for (const near of [false, true]) {
      for (const axis of [0, 1, 2]) {
        const arc = rings.filter(
          (segment) => segment.axis === axis && segment.near === near
        );
        if (!arc.length) continue;
        ctx.beginPath();
        let previous: Point | undefined;
        for (const segment of arc) {
          const { a, b } = segment;
          if (!previous || Math.hypot(...sub(previous, a)) > 0.01)
            ctx.moveTo(...a);
          ctx.lineTo(...b);
          previous = b;
          if (near || Math.abs(forward[axis]) > 0.18) handles.push(segment);
        }
        ctx.globalAlpha = opacity(axis) * (near || active === axis ? 1 : 0.36);
        if (near) {
          ctx.lineWidth = 5;
          ctx.strokeStyle = 'rgba(12,16,30,.32)';
          ctx.stroke();
        }
        ctx.lineWidth = active === axis ? 4.5 : 3.5;
        ctx.strokeStyle = arc[0].color;
        ctx.stroke();
      }
    }
  ctx.globalAlpha = 1;
  if (tool === 'Scale') {
    faceAxis = 3;
    cube([0, 0, 0], 8 * cap, active === 3 ? '#ffce32' : '#e1e6ef');
    handles.push({
      axis: 3,
      a: origin,
      b: origin,
      gripRadius: Math.sqrt(3) * 8 * cap + 1,
      begin: (start) => (p) => (p[0] - start[0] - p[1] + start[1]) / 120,
    });
  }
  for (const { vertices, color, light, axis } of faces.sort(
    (a, b) => b.z - a.z
  )) {
    ctx.globalAlpha = opacity(axis);
    ctx.beginPath();
    vertices.forEach((v, n) =>
      n ? ctx.lineTo(...project(v)) : ctx.moveTo(...project(v))
    );
    ctx.closePath();
    ctx.fillStyle = color;
    ctx.strokeStyle = color;
    ctx.lineWidth = 0.7;
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = 'rgba(0,0,0,' + Math.max(0, 1 - light) + ')';
    ctx.fill();
  }
  ctx.globalAlpha = 1;
  if (drag) {
    const { axis, amount, point } = drag;
    ctx.setLineDash([5, 5]);
    const indices =
      axis === 3
        ? [0]
        : axis < 3
          ? [axis]
          : [0, 1, 2].filter((i) => i !== axis - 4);
    if (tool !== 'Rotate' && axis !== 3)
      for (const i of indices) {
        const t =
          2 * Math.hypot(ctx.canvas.clientWidth, ctx.canvas.clientHeight);
        line(
          ctx,
          [origin[0] - t * right[i], origin[1] + t * up[i]],
          [origin[0] + t * right[i], origin[1] - t * up[i]],
          colors[i],
          1.4
        );
      }
    ctx.setLineDash([]);
    const label = indices
      .map((i) => {
        const value =
          tool === 'Scale' ? Math.max(0.01, 1 + amount[i]) * 100 : amount[i];
        return (
          (axis === 3 ? 'XYZ' : 'XYZ'[i]) +
          '  ' +
          Number(value.toFixed(2)) +
          (tool === 'Rotate' ? '°' : tool === 'Scale' ? '%' : '')
        );
      })
      .join('   ');
    ctx.font = 'bold 12px system-ui';
    ctx.textBaseline = 'middle';
    ctx.textAlign = 'left';
    const w = ctx.measureText(label).width + 18;
    const x = Math.max(
      3,
      Math.min(ctx.canvas.clientWidth - w - 4, point[0] + 18)
    );
    const y = Math.max(
      4,
      Math.min(ctx.canvas.clientHeight - 30, point[1] - 36)
    );
    ctx.fillStyle = '#161c2bee';
    ctx.beginPath();
    ctx.roundRect(x, y, w, 25, 5);
    ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.fillText(label, x + 9, y + 13);
  }
  ctx.restore();
  return handles;
}
