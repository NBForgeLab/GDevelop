import { cameraTransform, adjustLens } from './CameraOverlay';
import { applyGesture } from './GizmoMath';
import { directions, frustum } from './SceneLens';
import { SpatialCamera, axes, hitDepth, snap } from './Camera';
import { prepareInstancesEditorSettings } from '../InstancesEditorSettings';

describe('Direct scene viewport', () => {
  const camera = new SpatialCamera(0, 0, 800);
  camera.width = 1280;
  camera.height = 720;
  it('round-trips the editor camera without persisting an inspected lens or canvas size', () => {
    const c = new SpatialCamera(4, 5, 600);
    c.orbit(12, 31);
    c.pan(-10, 4);
    const view = c.snapshot();
    const restored = new SpatialCamera(0, 0, 100);
    restored.restore(view);
    expect(restored.eye).toEqual(c.eye);
    expect(restored.lens).toBeNull();
    restored.restore({ ...view, distance: -1 });
    expect(restored.snapshot()).toEqual(view);
  });

  it('projects a pointer back onto all three construction planes', () => {
    for (const axis of [0, 1, 2]) {
      const point = camera.project([100, -80, 120])!;
      const hit = camera.intersect(point, axis, [100, -80, 120][axis])!;
      [100, -80, 120].forEach((v, i) => expect(hit[i]).toBeCloseTo(v));
    }
  });
  it('preserves the eye in free look and the orbit pivot in orbit mode', () => {
    const eye = camera.eye;
    camera.orbit(23, 44, true);
    eye.forEach((v, i) => expect(camera.eye[i]).toBeCloseTo(v));
    const target = camera.target;
    camera.orbit(-17, -20);
    expect(camera.target).toEqual(target);
  });
  it('orders overlapping boxes and rejects misses and boxes behind the eye', () => {
    const box = {
      center: axes[0],
      half: [0.25, 0.25, 0.25] as [number, number, number],
      basis: axes,
    };
    expect(hitDepth([0, 0, 0], [1, 0, 0], box)).toBeCloseTo(0.75);
    expect(hitDepth([0, 0, 0], [-1, 0, 0], box)).toBe(Infinity);
    expect(hitDepth([0, 1, 0], [1, 0, 0], box)).toBe(Infinity);
    expect(hitDepth([1, 0, 0], [1, 0, 0], box)).toBe(0);
  });
  it('uses grid offset, handles disabled steps and never restores a play session from disk', () => {
    expect(snap(18, 10, 4)).toBe(14);
    expect(snap(-18, 10, 4)).toBe(-16);
    expect(snap(12.4, 0)).toBe(12.4);
    expect(
      prepareInstancesEditorSettings(
        { gameEditorMode: 'embedded-game', editorMode: '3d-editor' },
        1920
      )
    ).toMatchObject({
      gameEditorMode: 'instances-editor',
      editorMode: '3d-editor',
    });
  });
});

it('aligns a scene camera to the viewport without changing the viewing direction', () => {
  const c = new SpatialCamera(50, -100, 800);
  c.orbit(151, -67);
  const actual = directions(c.pose());
  for (const axis of ['forward', 'right', 'up'] as const)
    actual[axis].forEach((n, j) => expect(n).toBeCloseTo(c[axis][j]));
});

it('builds perspective and orthographic camera helpers with zoom in scene coordinates', () => {
  const lens = {
    pose: { x: 0, y: 0, z: 100, rotationX: 0, rotationY: 0, rotationZ: 0 },
    orthographic: false,
    extent: 40,
    aspect: 2,
    fov: 90,
    zoom: 2,
    near: 5,
    far: 50,
  };
  const points = frustum(lens, 50);
  expect(points[0][0]).toBeCloseTo(-5);
  expect(points[7][1]).toBeCloseTo(25);
  expect(points[7][2]).toBeCloseTo(50);
  const ortho = frustum({ ...lens, orthographic: true }, 50);
  expect(ortho[0]).toEqual([-20, -10, 95]);
  expect(ortho[7]).toEqual([20, 10, 50]);
});

describe('Authored camera handles', () => {
  const lens = {
    pose: { x: 1, y: 2, z: 3, rotationX: 37, rotationY: -13, rotationZ: 70 },
    orthographic: false,
    extent: 40,
    aspect: 2,
    fov: 45,
    zoom: 2,
    near: 5,
    far: 50,
  };

  it('previews the active lens without mutating the camera or its other optics', () => {
    expect(adjustLens(lens, 40)).toEqual({ ...lens, fov: 55 });
    expect(adjustLens(lens, 1000).fov).toBe(179);
    expect(adjustLens(lens, -1000).fov).toBe(1);
    const ortho = { ...lens, orthographic: true };
    const zoomed = adjustLens(ortho, 120);
    expect(zoomed.extent).toBeCloseTo(40 * Math.E);
    expect(adjustLens(zoomed, -120).extent).toBeCloseTo(40);
    expect(zoomed.fov).toBe(45);
    expect(ortho.extent).toBe(40);
    expect(lens.fov).toBe(45);
  });

  it('preserves tilt, roll and position when rotating about world Z', () => {
    const source = cameraTransform(lens);
    const { position, rotation } = applyGesture(
      source,
      { tool: 'Rotate', axis: 2, point: [0, 0], amount: [0, 0, 30] },
      axes,
      source.pivot
    );
    expect(position).toEqual([1, 2, 3]);
    expect(-rotation[0]).toBeCloseTo(37);
    expect(rotation[1]).toBeCloseTo(-13);
    expect(rotation[2]).toBeCloseTo(100);
  });
});
