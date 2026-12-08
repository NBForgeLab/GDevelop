/** @jest-environment jsdom */

import type * as Pixi3DType from '@pixi/3d';
import type ViewPositionType from './ViewPosition';
import type { InstancesEditorSettings } from './InstancesEditorSettings';

if (typeof global.TextDecoder === 'undefined') {
  const nodeUtil = require('util');
  (global as unknown as Record<string, unknown>).TextDecoder =
    nodeUtil.TextDecoder;
  (global as unknown as Record<string, unknown>).TextEncoder =
    nodeUtil.TextEncoder;
}

const PIXI3D = require('@pixi/3d') as typeof Pixi3DType;
const ViewPosition = (
  require('./ViewPosition') as {
    default: typeof ViewPositionType;
  }
).default;

const makeEditorSettings = (zoomFactor: number): InstancesEditorSettings => ({
  grid: false,
  gridType: 'rectangular',
  gridWidth: 32,
  gridHeight: 32,
  gridDepth: 32,
  gridOffsetX: 0,
  gridOffsetY: 0,
  gridOffsetZ: 0,
  gridColor: 0,
  gridAlpha: 0.8,
  snap: false,
  zoomFactor,
  windowMask: false,
  selectedLayer: '',
  gameEditorMode: 'instances-editor',
  editorMode: '3d-editor',
});

describe('ViewPosition.applyTransformationTo3D', () => {
  it('sets camera and Z=0 plane transforms cleanly at default zoom', () => {
    const viewPosition = new ViewPosition({
      initialViewX: 120,
      initialViewY: 80,
      width: 800,
      height: 600,
      instancesEditorSettings: makeEditorSettings(1),
    });
    const camera3D = new PIXI3D.Camera3D({ fov: 45, near: 3, far: 2000 });
    const view3D = new PIXI3D.View3D({
      width: 800,
      height: 600,
      camera: camera3D,
    });
    const planeMesh3D = new PIXI3D.Mesh3D({
      geometry: new PIXI3D.PlaneGeometry({ width: 1, height: 1 }),
      material: new PIXI3D.FlatMaterial(),
    });

    viewPosition.applyTransformationTo3D(view3D, camera3D, 45, planeMesh3D);

    const expectedZ = 300 / Math.tan((45 * Math.PI) / 360);
    expect(view3D.width).toBe(800);
    expect(view3D.height).toBe(600);
    expect(camera3D.fov).toBe(45);
    expect(camera3D.position.x).toBe(120);
    expect(camera3D.position.y).toBe(-80);
    expect(camera3D.position.z).toBeCloseTo(expectedZ, 5);
    expect(camera3D.near).toBe(3);
    expect(camera3D.far).toBeCloseTo(expectedZ + 2000, 5);
    expect(planeMesh3D.scale.x).toBe(800);
    expect(planeMesh3D.scale.y).toBe(600);
    expect(planeMesh3D.position.x).toBe(120);
    expect(planeMesh3D.position.y).toBe(80);

    planeMesh3D.destroy({ geometry: true, material: true });
    view3D.destroy({ children: true });
  });

  it('dynamically lowers camera3D.near below cameraZPosition when zoomed in closely so Z=0 is never clipped', () => {
    const viewPosition = new ViewPosition({
      initialViewX: 0,
      initialViewY: 0,
      width: 800,
      height: 600,
      instancesEditorSettings: makeEditorSettings(300),
    });
    const camera3D = new PIXI3D.Camera3D({ fov: 45, near: 3, far: 2000 });
    const view3D = new PIXI3D.View3D({
      width: 800,
      height: 600,
      camera: camera3D,
    });

    viewPosition.applyTransformationTo3D(view3D, camera3D, 45);
    expect(camera3D.position.z).toBeLessThan(3);
    expect(camera3D.near).toBeGreaterThan(0);
    expect(camera3D.near).toBeLessThan(camera3D.position.z);
    expect(camera3D.far).toBeGreaterThan(camera3D.position.z);

    // Even deeper zoom: near continues tracking below cameraZPosition.
    viewPosition.setInstancesEditorSettings(makeEditorSettings(5000));
    viewPosition.applyTransformationTo3D(view3D, camera3D, 45);
    expect(camera3D.position.z).toBeGreaterThan(0);
    expect(camera3D.near).toBeGreaterThan(0);
    expect(camera3D.near).toBeLessThan(camera3D.position.z);
    expect(camera3D.far).toBeGreaterThanOrEqual(camera3D.near + 1);

    view3D.destroy({ children: true });
  });

  it('clamps extreme or invalid fov values safely without NaN/Infinity or clipping Z=0', () => {
    const viewPosition = new ViewPosition({
      initialViewX: 10,
      initialViewY: 20,
      width: 800,
      height: 600,
      instancesEditorSettings: makeEditorSettings(2),
    });
    const camera3D = new PIXI3D.Camera3D({ fov: 45, near: 3, far: 2000 });
    const view3D = new PIXI3D.View3D({
      width: 800,
      height: 600,
      camera: camera3D,
    });

    for (const badFov of [0, -25, 180, 270, NaN, Infinity]) {
      viewPosition.applyTransformationTo3D(view3D, camera3D, badFov);
      expect(camera3D.fov).toBeGreaterThanOrEqual(0.1);
      expect(camera3D.fov).toBeLessThanOrEqual(179.9);
      expect(Number.isFinite(camera3D.position.z)).toBe(true);
      expect(camera3D.position.z).toBeGreaterThan(0);
      expect(Number.isFinite(camera3D.near)).toBe(true);
      expect(Number.isFinite(camera3D.far)).toBe(true);
      expect(camera3D.near).toBeGreaterThan(0);
      expect(camera3D.near).toBeLessThan(camera3D.position.z);
      expect(camera3D.far).toBeGreaterThan(camera3D.position.z);
    }

    view3D.destroy({ children: true });
  });

  it('guards non-positive or non-finite zoomFactor and zero viewport dimensions', () => {
    const viewPosition = new ViewPosition({
      initialViewX: 0,
      initialViewY: 0,
      width: 0,
      height: 0,
      instancesEditorSettings: makeEditorSettings(0),
    });
    const camera3D = new PIXI3D.Camera3D({ fov: 45, near: 3, far: 2000 });
    const view3D = new PIXI3D.View3D({
      width: 100,
      height: 100,
      camera: camera3D,
    });
    const planeMesh3D = new PIXI3D.Mesh3D({
      geometry: new PIXI3D.PlaneGeometry({ width: 1, height: 1 }),
      material: new PIXI3D.FlatMaterial(),
    });

    for (const badZoom of [0, -5, NaN, Infinity]) {
      viewPosition.setInstancesEditorSettings(makeEditorSettings(badZoom));
      viewPosition.applyTransformationTo3D(view3D, camera3D, 45, planeMesh3D);
      expect(view3D.width).toBe(1);
      expect(view3D.height).toBe(1);
      expect(Number.isFinite(camera3D.position.z)).toBe(true);
      expect(camera3D.position.z).toBeGreaterThan(0);
      expect(Number.isFinite(camera3D.near)).toBe(true);
      expect(camera3D.near).toBeGreaterThan(0);
      expect(camera3D.near).toBeLessThan(camera3D.position.z);
      expect(Number.isFinite(camera3D.far)).toBe(true);
      expect(camera3D.far).toBeGreaterThan(camera3D.position.z);
      expect(Number.isFinite(planeMesh3D.scale.x)).toBe(true);
      expect(Number.isFinite(planeMesh3D.scale.y)).toBe(true);
      expect(planeMesh3D.scale.x).toBeGreaterThan(0);
      expect(planeMesh3D.scale.y).toBeGreaterThan(0);
    }

    planeMesh3D.destroy({ geometry: true, material: true });
    view3D.destroy({ children: true });
  });
});
