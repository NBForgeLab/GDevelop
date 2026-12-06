import * as PIXI3D from '@pixi/3d';

const _tempQuat = new PIXI3D.Quaternion();
const _tempMatrix = new PIXI3D.Matrix4();
const _tempCorner = new PIXI3D.Vector3();

/**
 * Set a quaternion from intrinsic ZYX Euler angles (in radians).
 */
export const setQuaternionFromEulerZYX = (
  out: PIXI3D.Quaternion,
  rx: number,
  ry: number,
  rz: number
): PIXI3D.Quaternion => {
  const c1 = Math.cos(rx * 0.5);
  const s1 = Math.sin(rx * 0.5);
  const c2 = Math.cos(ry * 0.5);
  const s2 = Math.sin(ry * 0.5);
  const c3 = Math.cos(rz * 0.5);
  const s3 = Math.sin(rz * 0.5);

  return out.set(
    s1 * c2 * c3 - c1 * s2 * s3,
    c1 * s2 * c3 + s1 * c2 * s3,
    c1 * c2 * s3 - s1 * s2 * c3,
    c1 * c2 * c3 + s1 * s2 * s3
  );
};

/**
 * Set a Container3D orientation from intrinsic ZYX Euler angles (in radians).
 */
export const setNodeRotationZYX = (
  node: PIXI3D.Container3D,
  rx: number,
  ry: number,
  rz: number
): void => {
  setQuaternionFromEulerZYX(node.quaternion, rx, ry, rz);
};

/**
 * Build a rotation Matrix4 from intrinsic ZYX Euler angles (in radians).
 */
export const makeRotationMatrixFromEulerZYX = (
  rx: number,
  ry: number,
  rz: number,
  out: PIXI3D.Matrix4 = new PIXI3D.Matrix4()
): PIXI3D.Matrix4 => {
  setQuaternionFromEulerZYX(_tempQuat, rx, ry, rz);
  return out.makeRotationFromQuaternion(_tempQuat);
};

/**
 * Compute an axis-aligned bounding box for `node` and all descendant `Mesh3D`s
 * in the space of `node`'s ancestor chain.
 */
export const computeWorldBoundingBox = (
  node: PIXI3D.Container3D,
  out: PIXI3D.Box = new PIXI3D.Box(),
  precise = false
): PIXI3D.Box => {
  const box = out.makeEmpty();
  node.traverse((child: PIXI3D.Container3D) => {
    if (!(child instanceof PIXI3D.Mesh3D) || !child.geometry) {
      return;
    }
    const worldMatrix = child.getGlobalTransform(_tempMatrix);
    if (precise) {
      const positions = PIXI3D.getAttributeData(child.geometry, 'aPosition', 3);
      for (let i = 0; i + 2 < positions.length; i += 3) {
        _tempCorner
          .set(positions[i], positions[i + 1], positions[i + 2])
          .applyMatrix4(worldMatrix);
        box.expandByPoint(_tempCorner);
      }
      return;
    }
    const localBounds = child.geometry.bounds3D;
    if (!localBounds || localBounds.isEmpty()) {
      return;
    }
    const { min, max } = localBounds;
    for (let sx = 0; sx < 2; sx++) {
      const x = sx === 0 ? min.x : max.x;
      for (let sy = 0; sy < 2; sy++) {
        const y = sy === 0 ? min.y : max.y;
        for (let sz = 0; sz < 2; sz++) {
          const z = sz === 0 ? min.z : max.z;
          _tempCorner.set(x, y, z).applyMatrix4(worldMatrix);
          box.expandByPoint(_tempCorner);
        }
      }
    }
  });
  return box;
};

/**
 * Read indices from a `Geometry3D`'s index buffer (handles `Uint16Array` and `Uint32Array`).
 */
export const getGeometryIndices = (
  geometry: PIXI3D.Geometry3D
): Uint16Array | Uint32Array | null => {
  const indexBuffer = geometry.indexBuffer;
  if (!indexBuffer || !indexBuffer.data) {
    return null;
  }
  const data = indexBuffer.data;
  if (data instanceof Uint16Array || data instanceof Uint32Array) {
    return data;
  }
  return null;
};
