import { directions, type SceneLens } from './SceneLens';
import type { View3D } from '@pixi/3d';
import type { InstancesEditorSettings } from '../InstancesEditorSettings';

export type Vec = [number, number, number];
export type Point = [number, number];
export const add = (a: Vec, b: Vec, k = 1): Vec => [
  a[0] + k * b[0],
  a[1] + k * b[1],
  a[2] + k * b[2],
];
export const dot = (a: Vec, b: Vec) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
export const axes: Vec[] = [
  [1, 0, 0],
  [0, 1, 0],
  [0, 0, 1],
];
export const gridOrigin = (s: InstancesEditorSettings): Vec => [
  s.gridOffsetX,
  s.gridOffsetY,
  s.gridOffsetZ,
];
export const gridStep = (s: InstancesEditorSettings): Vec => [
  s.gridWidth,
  s.gridHeight,
  s.gridDepth,
];
export const normalAxis = (s: InstancesEditorSettings) =>
  s.worldGridPlane === 'YZ' ? 0 : s.worldGridPlane === 'XZ' ? 1 : 2;
export const snap = (x: number, step: number, origin = 0) =>
  step > 0 ? origin + Math.round((x - origin) / step) * step : x;

// Work in scene coordinates. Only the Pixi camera crosses the inverted Y boundary.
export class SpatialCamera {
  target: Vec;
  distance: number;
  yaw = 0.55;
  pitch = 0.72;
  width = 1;
  height = 1;
  constructor(x: number, y: number, span: number) {
    this.target = [x, y, 0];
    this.distance = Math.max(100, span * 1.35);
  }
  snapshot() {
    return {
      target: [...this.target] as Vec,
      distance: this.distance,
      yaw: this.yaw,
      pitch: this.pitch,
    };
  }
  restore(view: ReturnType<SpatialCamera['snapshot']>) {
    if (
      !Array.isArray(view.target) ||
      view.target.length !== 3 ||
      ![...view.target, view.distance, view.yaw, view.pitch].every(
        Number.isFinite
      ) ||
      view.distance <= 0 ||
      Math.abs(view.pitch) >= Math.PI / 2
    )
      return;
    this.target = [...view.target];
    this.distance = view.distance;
    this.yaw = view.yaw;
    this.pitch = view.pitch;
  }
  lens: SceneLens | null = null;
  pose() {
    const [x, y, z] = this.eye;
    return (
      this.lens?.pose ?? {
        x,
        y,
        z,
        rotationX: 90 - (this.pitch * 180) / Math.PI,
        rotationY: 0,
        rotationZ: (-this.yaw * 180) / Math.PI,
      }
    );
  }
  get forward(): Vec {
    const c = Math.cos(this.pitch);
    return [
      -Math.sin(this.yaw) * c,
      -Math.cos(this.yaw) * c,
      -Math.sin(this.pitch),
    ];
  }
  get right(): Vec {
    return [Math.cos(this.yaw), -Math.sin(this.yaw), 0];
  }
  get up(): Vec {
    const s = Math.sin(this.pitch);
    return [
      -Math.sin(this.yaw) * s,
      -Math.cos(this.yaw) * s,
      Math.cos(this.pitch),
    ];
  }
  get eye() {
    return add(this.target, this.forward, -this.distance);
  }
  get focal() {
    return this.height / (2 * Math.tan(Math.PI / 8));
  }
  apply(view: View3D) {
    const [x, y, z] = this.eye;
    const [tx, ty, tz] = this.target;
    view.setSize(this.width, this.height);
    const camera = view.camera;
    const lens = this.lens;
    if (lens) {
      const { pose, near, far, zoom, aspect } = lens;
      const { forward, up } = directions(pose);
      const fit = Math.min(1, this.width / (this.height * aspect));
      camera.mode = lens.orthographic ? 'orthographic' : 'perspective';
      camera.orthographicSize = (lens.extent * this.width) / (2 * this.height);
      camera.fov = lens.fov;
      camera.near = near;
      camera.far = far;
      camera.zoom = zoom * fit;
      camera.position.set(pose.x, -pose.y, pose.z);
      camera.lookAt(
        {
          x: pose.x + forward[0],
          y: -pose.y - forward[1],
          z: pose.z + forward[2],
        },
        { x: up[0], y: -up[1], z: up[2] }
      );
      return;
    }
    camera.mode = 'perspective';
    camera.fov = 45;
    camera.zoom = 1;
    camera.near = Math.max(0.05, Math.min(3, this.distance / 1000));
    camera.far = Math.max(10000, this.distance * 30);
    camera.position.set(x, -y, z);
    camera.lookAt({ x: tx, y: -ty, z: tz }, { x: 0, y: 0, z: 1 });
  }
  orbit(dx: number, dy: number, free = false) {
    const eye = this.eye;
    this.yaw -= dx * 0.006;
    this.pitch = Math.max(-1.565, Math.min(1.565, this.pitch + dy * 0.006));
    if (free) this.target = add(eye, this.forward, this.distance);
  }
  pan(dx: number, dy: number) {
    const scale = this.distance / this.focal;
    this.target = add(
      add(this.target, this.right, -dx * scale),
      this.up,
      dy * scale
    );
  }
  zoom(factor: number) {
    this.distance = Math.min(1e7, Math.max(1, this.distance * factor));
  }
  project(point: Vec): Point | null {
    const v = add(point, this.eye, -1);
    const depth = dot(v, this.forward);
    if (depth < 0.05) return null;
    return [
      this.width / 2 + (dot(v, this.right) * this.focal) / depth,
      this.height / 2 - (dot(v, this.up) * this.focal) / depth,
    ];
  }
  ray([x, y]: Point) {
    return add(
      add(this.forward, this.right, (x - this.width / 2) / this.focal),
      this.up,
      (this.height / 2 - y) / this.focal
    );
  }
  intersect(point: Point, axis: number, value: number): Vec | null {
    const ray = this.ray(point),
      eye = this.eye;
    if (Math.abs(ray[axis]) < 1e-6) return null;
    const t = (value - eye[axis]) / ray[axis];
    return t >= 0 && t < this.distance * 30 ? add(eye, ray, t) : null;
  }
  placement(point: Point, s: InstancesEditorSettings) {
    const axis = normalAxis(s),
      origin = gridOrigin(s);
    const hit = this.intersect(point, axis, origin[axis]);
    if (hit && s.snap)
      gridStep(s).forEach(
        (step, i) => (hit[i] = snap(hit[i], step, origin[i]))
      );
    return hit;
  }
}

// Intersect a ray with an oriented box in its local basis. Return the nearest
// positive depth, independent of the order of layers or their Z indices.
export type Box = { center: Vec; half: Vec; basis: Vec[] };
export function hitDepth(eye: Vec, ray: Vec, box: Box) {
  const delta = add(box.center, eye, -1);
  let near = 0,
    far = Infinity;
  for (let i = 0; i < 3; i++) {
    const d = dot(ray, box.basis[i]),
      p = dot(delta, box.basis[i]),
      h = Math.max(0.01, box.half[i]);
    if (Math.abs(d) < 1e-8) {
      if (Math.abs(p) > h) return Infinity;
      continue;
    }
    const a = (p - h) / d,
      b = (p + h) / d;
    near = Math.max(near, Math.min(a, b));
    far = Math.min(far, Math.max(a, b));
    if (near > far) return Infinity;
  }
  return near;
}
