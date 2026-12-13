/*
 * GDevelop JS Platform
 * Copyright 2013-present Florian Rival (Florian.Rival@gmail.com). All rights reserved.
 * This project is released under the MIT License.
 */
namespace gdjs {
  /**
   * Utility helpers for PixiJS 3D (`@pixi/3d`) math, bounding boxes, and raycasting.
   * @category Renderers > 3D
   */
  export namespace Pixi3DTools {
    export type RaycastMeshHit = {
      object: PIXI3D.Mesh3D;
      point: PIXI3D.Vector3;
      distance: float;
      triangleIndex: integer;
    };

    const _tempMatrix = new (typeof PIXI3D !== 'undefined'
      ? PIXI3D.Matrix4
      : class {})() as PIXI3D.Matrix4;
    const _tempQuat = new (typeof PIXI3D !== 'undefined'
      ? PIXI3D.Quaternion
      : class {})() as PIXI3D.Quaternion;
    const _tempCorner = new (typeof PIXI3D !== 'undefined'
      ? PIXI3D.Vector3
      : class {})() as PIXI3D.Vector3;
    const _tempInvMatrix = new (typeof PIXI3D !== 'undefined'
      ? PIXI3D.Matrix4
      : class {})() as PIXI3D.Matrix4;
    const _tempLocalRay = new (typeof PIXI3D !== 'undefined'
      ? PIXI3D.Ray
      : class {})() as PIXI3D.Ray;
    const _vA = new (typeof PIXI3D !== 'undefined'
      ? PIXI3D.Vector3
      : class {})() as PIXI3D.Vector3;
    const _vB = new (typeof PIXI3D !== 'undefined'
      ? PIXI3D.Vector3
      : class {})() as PIXI3D.Vector3;
    const _vC = new (typeof PIXI3D !== 'undefined'
      ? PIXI3D.Vector3
      : class {})() as PIXI3D.Vector3;
    const _edge1 = new (typeof PIXI3D !== 'undefined'
      ? PIXI3D.Vector3
      : class {})() as PIXI3D.Vector3;
    const _edge2 = new (typeof PIXI3D !== 'undefined'
      ? PIXI3D.Vector3
      : class {})() as PIXI3D.Vector3;
    const _pvec = new (typeof PIXI3D !== 'undefined'
      ? PIXI3D.Vector3
      : class {})() as PIXI3D.Vector3;
    const _tvec = new (typeof PIXI3D !== 'undefined'
      ? PIXI3D.Vector3
      : class {})() as PIXI3D.Vector3;
    const _qvec = new (typeof PIXI3D !== 'undefined'
      ? PIXI3D.Vector3
      : class {})() as PIXI3D.Vector3;

    /**
     * Resolve a URL (possibly relative like `./pixi-renderers/...`) into an
     * absolute URL, which `@pixi/3d`'s inline Draco WebWorker requires because
     * blob workers resolve relative paths against origin instead of `location.href`.
     */
    export const resolveAbsoluteUrl = (url: string): string => {
      if (
        typeof window !== 'undefined' &&
        typeof URL !== 'undefined' &&
        window.location &&
        window.location.href
      ) {
        try {
          return new URL(url, window.location.href).href;
        } catch {
          return url;
        }
      }
      return url;
    };

    /**
     * Set a quaternion from GDevelop intrinsic ZYX Euler angles (radians).
     * Pixi Quaternion.setFromEuler uses XYZ, so its result differs for combined rotations.
     */
    export const setQuaternionFromEulerZYX = (
      out: PIXI3D.Quaternion,
      rx: float,
      ry: float,
      rz: float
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
     * Extract intrinsic ZYX Euler angles (in radians) `[rx, ry, rz]` from a unit quaternion.
     */
    export const getEulerZYXFromQuaternion = (
      q: PIXI3D.Quaternion,
      out: [float, float, float] = [0, 0, 0]
    ): [float, float, float] => {
      const { x, y, z, w } = q;
      const x2 = x + x;
      const y2 = y + y;
      const z2 = z + z;
      const xx = x * x2;
      const xy = x * y2;
      const xz = x * z2;
      const yy = y * y2;
      const yz = y * z2;
      const zz = z * z2;
      const wx = w * x2;
      const wy = w * y2;
      const wz = w * z2;

      const m11 = 1 - (yy + zz);
      const m12 = xy - wz;
      const m21 = xy + wz;
      const m22 = 1 - (xx + zz);
      const m31 = xz - wy;
      const m32 = yz + wx;
      const m33 = 1 - (xx + yy);

      const clampedM31 = Math.max(-1, Math.min(1, m31));
      const ry = Math.asin(-clampedM31);
      let rx: float;
      let rz: float;

      if (Math.abs(clampedM31) < 0.9999999) {
        rx = Math.atan2(m32, m33);
        rz = Math.atan2(m21, m11);
      } else {
        rx = 0;
        rz = Math.atan2(-m12, m22);
      }

      out[0] = rx;
      out[1] = ry;
      out[2] = rz;
      return out;
    };

    /**
     * Set a `Container3D` node's orientation using intrinsic ZYX Euler angles (in radians).
     * Always writes `node.quaternion` so it stays authoritative with `lookAt` and glTF transforms.
     */
    export const setNodeRotationZYX = (
      node: PIXI3D.Container3D,
      rx: float,
      ry: float,
      rz: float
    ): void => {
      setQuaternionFromEulerZYX(node.quaternion, rx, ry, rz);
    };

    /**
     * Rotate a `Container3D` around a world-space unit axis (in local parent frame) by `angleRad`
     * and return the updated intrinsic ZYX Euler angles in radians.
     */
    export const rotateNodeAroundAxisZYX = (
      node: PIXI3D.Container3D,
      axisX: float,
      axisY: float,
      axisZ: float,
      angleRad: float,
      out: [float, float, float] = [0, 0, 0]
    ): [float, float, float] => {
      _tempCorner.set(axisX, axisY, axisZ);
      _tempQuat.setFromAxisAngle(_tempCorner, angleRad);
      // premultiply: q = qAxis * node.quaternion
      node.quaternion.copyFrom(_tempQuat.multiply(node.quaternion));
      return getEulerZYXFromQuaternion(node.quaternion, out);
    };

    /**
     * Build a rotation Matrix4 from intrinsic ZYX Euler angles (in radians).
     */
    export const makeRotationMatrixFromEulerZYX = (
      rx: float,
      ry: float,
      rz: float,
      out: PIXI3D.Matrix4 = new PIXI3D.Matrix4()
    ): PIXI3D.Matrix4 => {
      setQuaternionFromEulerZYX(_tempQuat, rx, ry, rz);
      return out.makeRotationFromQuaternion(_tempQuat);
    };

    /**
     * Write the ZYX rotation matrix of a `Container3D`'s quaternion into `out`.
     */
    export const getRotationMatrixFromNode = (
      node: PIXI3D.Container3D,
      out: PIXI3D.Matrix4 = new PIXI3D.Matrix4()
    ): PIXI3D.Matrix4 => {
      return out.makeRotationFromQuaternion(node.quaternion);
    };

    /**
     * Compute an axis-aligned bounding box for `node` and all of its descendant `Mesh3D`s
     * in world space (or relative to an ancestor when computed after root transforms).
     */
    export const computeWorldBoundingBox = (
      node: PIXI3D.Container3D,
      out?: PIXI3D.Box,
      precise: boolean = false
    ): PIXI3D.Box => {
      const box = out ? out.makeEmpty() : new PIXI3D.Box();
      if (typeof PIXI3D === 'undefined') {
        return box;
      }
      node.traverse((child) => {
        if (!(child instanceof PIXI3D.Mesh3D) || !child.geometry) {
          return;
        }
        const worldMatrix = child.getGlobalTransform(_tempMatrix);
        if (precise) {
          const positions = PIXI3D.getAttributeData(
            child.geometry,
            'aPosition',
            3
          );
          for (let i = 0; i + 2 < positions.length; i += 3) {
            _tempCorner.set(positions[i], positions[i + 1], positions[i + 2]);
            _tempCorner.applyMatrix4(worldMatrix);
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

    const intersectRayTriangle = (
      ray: PIXI3D.Ray,
      vA: PIXI3D.Vector3,
      vB: PIXI3D.Vector3,
      vC: PIXI3D.Vector3
    ): float => {
      _edge1.copyFrom(vB).subtract(vA);
      _edge2.copyFrom(vC).subtract(vA);
      _pvec.copyFrom(ray.direction).cross(_edge2);
      const det = _edge1.dot(_pvec);
      if (Math.abs(det) < 1e-12) {
        return -1;
      }
      const invDet = 1 / det;
      _tvec.copyFrom(ray.origin).subtract(vA);
      const u = _tvec.dot(_pvec) * invDet;
      if (u < 0 || u > 1) {
        return -1;
      }
      _qvec.copyFrom(_tvec).cross(_edge1);
      const v = ray.direction.dot(_qvec) * invDet;
      if (v < 0 || u + v > 1) {
        return -1;
      }
      const t = _edge2.dot(_qvec) * invDet;
      return t >= 0 ? t : -1;
    };

    /**
     * Perform triangle-accurate raycasting against `roots` (optionally recursive),
     * sorted ascending by distance in world space. Preserves nearest-hit picking order
     * for editor selection (tests visible meshes and their triangles).
     */
    export const raycastMeshes = (
      worldRay: PIXI3D.Ray,
      roots: PIXI3D.Container3D[],
      recursive: boolean = true
    ): RaycastMeshHit[] => {
      const hits: RaycastMeshHit[] = [];
      if (typeof PIXI3D === 'undefined') {
        return hits;
      }

      const testNode = (node: PIXI3D.Container3D) => {
        if (!node.visible) {
          return;
        }
        if (node instanceof PIXI3D.Mesh3D && node.geometry) {
          const geometry = node.geometry;
          const topology = geometry.topology || 'triangle-list';
          if (topology === 'triangle-list' || topology === 'triangle-strip') {
            const worldMatrix = node.getGlobalTransform(_tempMatrix);
            if (Math.abs(worldMatrix.determinant()) > 1e-12) {
              _tempInvMatrix.getInverse(worldMatrix);
              _tempLocalRay.copyFrom(worldRay).applyMatrix4(_tempInvMatrix);

              const bounds = geometry.bounds3D;
              if (
                !bounds ||
                bounds.isEmpty() ||
                _tempLocalRay.intersectsBox(bounds)
              ) {
                const positions = PIXI3D.getAttributeData(
                  geometry,
                  'aPosition',
                  3
                );
                const indices = getGeometryIndices(geometry);
                const pushHit = (localT: float, triangleIndex: integer) => {
                  const worldPoint = _tempLocalRay
                    .at(localT, new PIXI3D.Vector3())
                    .applyMatrix4(worldMatrix);
                  const distance = worldPoint.distanceTo(worldRay.origin);
                  hits.push({
                    object: node,
                    point: worldPoint,
                    distance,
                    triangleIndex,
                  });
                };

                if (topology === 'triangle-list') {
                  if (indices) {
                    for (let i = 0; i + 2 < indices.length; i += 3) {
                      const i0 = indices[i] * 3;
                      const i1 = indices[i + 1] * 3;
                      const i2 = indices[i + 2] * 3;
                      if (
                        i0 + 2 >= positions.length ||
                        i1 + 2 >= positions.length ||
                        i2 + 2 >= positions.length
                      ) {
                        continue;
                      }
                      _vA.set(
                        positions[i0],
                        positions[i0 + 1],
                        positions[i0 + 2]
                      );
                      _vB.set(
                        positions[i1],
                        positions[i1 + 1],
                        positions[i1 + 2]
                      );
                      _vC.set(
                        positions[i2],
                        positions[i2 + 1],
                        positions[i2 + 2]
                      );
                      const localT = intersectRayTriangle(
                        _tempLocalRay,
                        _vA,
                        _vB,
                        _vC
                      );
                      if (localT >= 0) {
                        pushHit(localT, i / 3);
                      }
                    }
                  } else {
                    for (let i = 0; i + 8 < positions.length; i += 9) {
                      _vA.set(positions[i], positions[i + 1], positions[i + 2]);
                      _vB.set(
                        positions[i + 3],
                        positions[i + 4],
                        positions[i + 5]
                      );
                      _vC.set(
                        positions[i + 6],
                        positions[i + 7],
                        positions[i + 8]
                      );
                      const localT = intersectRayTriangle(
                        _tempLocalRay,
                        _vA,
                        _vB,
                        _vC
                      );
                      if (localT >= 0) {
                        pushHit(localT, i / 9);
                      }
                    }
                  }
                } else {
                  const vertexCount = indices
                    ? indices.length
                    : Math.floor(positions.length / 3);
                  for (let i = 0; i + 2 < vertexCount; i++) {
                    const raw0 = indices ? indices[i] : i;
                    const raw1 = indices ? indices[i + 1] : i + 1;
                    const raw2 = indices ? indices[i + 2] : i + 2;
                    // Degenerate stitch triangles in strips share vertices; skip them.
                    if (raw0 === raw1 || raw1 === raw2 || raw0 === raw2) {
                      continue;
                    }
                    const aIdx = raw0 * 3;
                    const bIdx = (i % 2 === 1 ? raw2 : raw1) * 3;
                    const cIdx = (i % 2 === 1 ? raw1 : raw2) * 3;
                    if (
                      aIdx + 2 >= positions.length ||
                      bIdx + 2 >= positions.length ||
                      cIdx + 2 >= positions.length
                    ) {
                      continue;
                    }
                    _vA.set(
                      positions[aIdx],
                      positions[aIdx + 1],
                      positions[aIdx + 2]
                    );
                    _vB.set(
                      positions[bIdx],
                      positions[bIdx + 1],
                      positions[bIdx + 2]
                    );
                    _vC.set(
                      positions[cIdx],
                      positions[cIdx + 1],
                      positions[cIdx + 2]
                    );
                    const localT = intersectRayTriangle(
                      _tempLocalRay,
                      _vA,
                      _vB,
                      _vC
                    );
                    if (localT >= 0) {
                      pushHit(localT, i);
                    }
                  }
                }
              }
            }
          }
        }
        if (recursive) {
          for (const child of node.children) {
            testNode(child);
          }
        }
      };

      for (const root of roots) {
        testNode(root);
      }

      hits.sort((a, b) => a.distance - b.distance);
      return hits;
    };
  }
}
