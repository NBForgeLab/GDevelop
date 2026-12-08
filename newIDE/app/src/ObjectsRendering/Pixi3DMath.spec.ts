import * as PIXI3D from '@pixi/3d';
import {
  setQuaternionFromEulerZYX,
  setNodeRotationZYX,
  makeRotationMatrixFromEulerZYX,
  computeWorldBoundingBox,
  getGeometryIndices,
} from './Pixi3DMath';

describe('Pixi3DMath', () => {
  it('computes intrinsic ZYX Euler quaternions and applies them to nodes', () => {
    const rx = Math.PI / 4;
    const ry = -Math.PI / 6;
    const rz = Math.PI / 3;

    const qx = new PIXI3D.Quaternion().setFromAxisAngle(
      { x: 1, y: 0, z: 0 },
      rx
    );
    const qy = new PIXI3D.Quaternion().setFromAxisAngle(
      { x: 0, y: 1, z: 0 },
      ry
    );
    const qz = new PIXI3D.Quaternion().setFromAxisAngle(
      { x: 0, y: 0, z: 1 },
      rz
    );
    const expected = qz.clone().multiply(qy).multiply(qx);

    const out = new PIXI3D.Quaternion();
    const returned = setQuaternionFromEulerZYX(out, rx, ry, rz);
    expect(returned).toBe(out);
    expect(out.x).toBeCloseTo(expected.x, 6);
    expect(out.y).toBeCloseTo(expected.y, 6);
    expect(out.z).toBeCloseTo(expected.z, 6);
    expect(out.w).toBeCloseTo(expected.w, 6);

    const node = new PIXI3D.Container3D();
    // Pre-set Euler rotation to ensure quaternion takes precedence.
    node.rotation.set(1, 1, 1);
    setNodeRotationZYX(node, rx, ry, rz);
    expect(node.quaternion.x).toBeCloseTo(expected.x, 6);
    expect(node.quaternion.y).toBeCloseTo(expected.y, 6);
    expect(node.quaternion.z).toBeCloseTo(expected.z, 6);
    expect(node.quaternion.w).toBeCloseTo(expected.w, 6);
  });

  it('builds a ZYX rotation Matrix4 with or without an explicit out matrix', () => {
    const rx = 0.4;
    const ry = -0.7;
    const rz = 1.1;

    const expectedQuat = new PIXI3D.Quaternion();
    setQuaternionFromEulerZYX(expectedQuat, rx, ry, rz);

    const defaultMatrix = makeRotationMatrixFromEulerZYX(rx, ry, rz);
    const explicitOut = new PIXI3D.Matrix4();
    const returnedOut = makeRotationMatrixFromEulerZYX(rx, ry, rz, explicitOut);
    expect(returnedOut).toBe(explicitOut);

    const testVec = new PIXI3D.Vector3(1.5, -2.25, 0.75);
    const byDefaultMatrix = testVec.clone().applyMatrix4(defaultMatrix);
    const byExplicitMatrix = testVec.clone().applyMatrix4(explicitOut);
    const byQuat = testVec.clone().applyQuaternion(expectedQuat);

    expect(byDefaultMatrix.x).toBeCloseTo(byQuat.x, 5);
    expect(byDefaultMatrix.y).toBeCloseTo(byQuat.y, 5);
    expect(byDefaultMatrix.z).toBeCloseTo(byQuat.z, 5);
    expect(byExplicitMatrix.x).toBeCloseTo(byQuat.x, 5);
    expect(byExplicitMatrix.y).toBeCloseTo(byQuat.y, 5);
    expect(byExplicitMatrix.z).toBeCloseTo(byQuat.z, 5);
  });

  it('computes world bounding boxes with bounds3D vs precise vertex accuracy', () => {
    const root = new PIXI3D.Container3D();
    root.position.set(10, 0, 0);

    // Triangle whose local bounds3D is [-1, 1] x [-1, 1] x [0, 0],
    // while vertices sit at (-1, -1, 0), (1, -1, 0), (0, 1, 0).
    // Rotating 45 degrees around Z leaves the top-right corner of the AABB
    // empty in precise mode, whereas transforming all 8 AABB corners inflates to sqrt(2).
    const geometry = new PIXI3D.Geometry3D({
      positions: new Float32Array([-1, -1, 0, 1, -1, 0, 0, 1, 0]),
      indices: new Uint16Array([0, 1, 2]),
    });
    const mesh = new PIXI3D.Mesh3D({ geometry });
    setNodeRotationZYX(mesh, 0, 0, Math.PI / 4);
    root.addChild(mesh);

    const approxBox = computeWorldBoundingBox(root);
    // Transformed AABB corner (1, 1, 0) rotated 45 deg gives y = sqrt(2) around 1.4142.
    expect(approxBox.max.y).toBeCloseTo(Math.SQRT2, 4);

    // Reusing an out Box clears previous bounds before measuring precise vertices.
    const outBox = new PIXI3D.Box(
      new PIXI3D.Vector3(-100, -100, -100),
      new PIXI3D.Vector3(100, 100, 100)
    );
    const preciseBox = computeWorldBoundingBox(root, outBox, true);
    expect(preciseBox).toBe(outBox);
    // Transformed vertices:
    // (-1,-1,0) -> (0, -sqrt(2), 0)
    // (1,-1,0) -> (sqrt(2), 0, 0)
    // (0,1,0) -> (-sqrt(2)/2, sqrt(2)/2, 0)
    // Plus root.position.x = 10.
    expect(preciseBox.min.x).toBeCloseTo(10 - Math.SQRT2 / 2, 4);
    expect(preciseBox.max.x).toBeCloseTo(10 + Math.SQRT2, 4);
    expect(preciseBox.min.y).toBeCloseTo(-Math.SQRT2, 4);
    expect(preciseBox.max.y).toBeCloseTo(Math.SQRT2 / 2, 4);

    const emptyRoot = new PIXI3D.Container3D();
    expect(computeWorldBoundingBox(emptyRoot).isEmpty()).toBe(true);

    geometry.destroy(true);
    root.destroy({ children: true });
    emptyRoot.destroy();
  });

  it('reads Uint16Array, Uint32Array, and null indices from Geometry3D', () => {
    // Geometry3D keeps 4-byte-aligned (even index count) Uint16Array indices as Uint16Array.
    const geo16 = new PIXI3D.Geometry3D({
      positions: new Float32Array([0, 0, 0, 1, 0, 0, 1, 1, 0, 0, 1, 0]),
      indices: new Uint16Array([0, 1, 2, 0, 2, 3]),
    });
    const idx16 = getGeometryIndices(geo16);
    expect(idx16).toBeInstanceOf(Uint16Array);
    expect(Array.from(idx16!)).toEqual([0, 1, 2, 0, 2, 3]);

    const geo32 = new PIXI3D.Geometry3D({
      positions: new Float32Array([0, 0, 0, 1, 0, 0, 0, 1, 0]),
      indices: new Uint32Array([0, 2, 1]),
    });
    const idx32 = getGeometryIndices(geo32);
    expect(idx32).toBeInstanceOf(Uint32Array);
    expect(Array.from(idx32!)).toEqual([0, 2, 1]);

    const emptyGeometry = new PIXI3D.Geometry3D({ attributes: {} });
    expect(getGeometryIndices(emptyGeometry)).toBeNull();

    geo16.destroy(true);
    geo32.destroy(true);
    emptyGeometry.destroy(true);
  });
});
