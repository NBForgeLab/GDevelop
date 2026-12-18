import { SpatialCamera, axes, type Vec } from './Camera';
import {
  applyGesture,
  beginGesture,
  fitDistance,
  corners,
  orientedFrame,
  type Pose,
} from './GizmoMath';
import type { Handle, Frame } from './Gizmo';

const camera: Frame = {
  right: [1, 0, 0],
  up: [0, -1, 0],
  forward: [0, 0, -1],
  eye: [0, 0, 500],
  pixelsPerUnit: 2,
  origin: [0, 0],
};
const handle = (axis: number): Handle => ({
  axis,
  a: [0, 0],
  b: [0, 0],
  begin: () => () => 0,
});
const pose: Pose = {
  position: [0, 0, 0],
  pivot: [50, 50, 50],
  center: [50, 50, 50],
  size: [100, 100, 100],
  basis: axes,
  rotation: [0, 0, 0],
};

it('fits rotated corners of multiple boxes within both viewport limits', () => {
  const c = new SpatialCamera(0, 0, 1);
  c.width = 380;
  c.height = 800;
  const basis: Vec[] = [
    [0.8, 0.6, 0],
    [-0.6, 0.8, 0],
    [0, 0, 1],
  ];
  const points = [-1, 1].flatMap((sign) =>
    corners({ center: [100 * sign, 0, 0], basis, half: [75, 45, 30] })
  );
  c.distance = fitDistance(points, c.target, c, c.focal, c.width, c.height);
  for (const p of points) {
    const [x, y] = c.project(p)!;
    expect(Math.abs(x / c.width - 0.5)).toBeLessThanOrEqual(0.350001);
    expect(Math.abs(y / c.height - 0.5)).toBeLessThanOrEqual(0.350001);
  }
});
it.each([4, 5, 6])(
  'constrains plane %i and supports incremental precision',
  (axis) => {
    const c = new SpatialCamera(0, 0, 400);
    const frame = {
      ...camera,
      right: c.right,
      up: c.up,
      forward: c.forward,
      eye: c.eye,
    };
    const move = beginGesture(handle(axis), frame, [0, 0], 'Move');
    const p = move([20, 40], false).amount;
    expect(p[axis - 4]).toBe(0);
    const precise = beginGesture(
      handle(axis),
      frame,
      [0, 0],
      'Move'
    )([20, 40], true).amount;
    p.forEach((v, i) => expect(precise[i]).toBeCloseTo(v * 0.1));
    expect(Math.hypot(...p)).toBeGreaterThan(1);
  }
);
it('maps a local X gesture to world Y after a quarter turn', () => {
  const basis: Vec[] = [
    [0, 1, 0],
    [-1, 0, 0],
    [0, 0, 1],
  ];
  const frame = orientedFrame(camera, basis);
  const drag = beginGesture(handle(0), frame, [0, 50], 'Move');
  const result = applyGesture(pose, drag([0, 90], false), basis, pose.center);
  expect(result.position).toEqual([0, 20, 0]);
});
it('rotates about the selection center and keeps an individual pivot fixed', () => {
  const turn = beginGesture(
    handle(2),
    camera,
    [90, 0],
    'Rotate'
  )([0, 90], false);
  const grouped = applyGesture(pose, turn, axes, [0, 0, 0]);
  expect(grouped.rotation[2]).toBeCloseTo(90);
  expect(grouped.position[0]).toBeCloseTo(-100);
  const single = applyGesture(pose, turn, axes, pose.pivot);
  expect(single.position).toEqual([0, 0, 0]);
});
it('scales about a custom pivot or the geometric center without moving the anchor', () => {
  const custom: Pose = { ...pose, pivot: [0, 0, 0] };
  const drag = beginGesture(handle(3), camera, [0, 0], 'Scale');
  const scale = drag([30, -30], false);
  expect(applyGesture(custom, scale, axes, custom.pivot).position).toEqual([
    0, 0, 0,
  ]);
  const centered = applyGesture(custom, scale, axes, custom.center);
  expect(centered.position).toEqual([-25, -25, -25]);
  expect(centered.size).toEqual([150, 150, 150]);
});
