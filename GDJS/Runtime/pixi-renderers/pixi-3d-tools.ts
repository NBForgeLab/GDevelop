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
      normal: PIXI3D.Vector3;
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

    // Two-sided Möller–Trumbore. Read the edges directly from the position
    // buffer so misses never need to materialize three transformed vectors.
    const intersectRayTriangle = (
      ray: PIXI3D.Ray,
      positions: Float32Array,
      a: number,
      b: number,
      c: number
    ): number => {
      const ax = positions[a],
        ay = positions[a + 1],
        az = positions[a + 2];
      const e1x = positions[b] - ax,
        e1y = positions[b + 1] - ay,
        e1z = positions[b + 2] - az;
      const e2x = positions[c] - ax,
        e2y = positions[c + 1] - ay,
        e2z = positions[c + 2] - az;
      const { origin, direction } = ray;
      const px = direction.y * e2z - direction.z * e2y;
      const py = direction.z * e2x - direction.x * e2z;
      const pz = direction.x * e2y - direction.y * e2x;
      const det = e1x * px + e1y * py + e1z * pz;
      if (Math.abs(det) < 1e-12) return -1;

      const invDet = 1 / det;
      const tx = origin.x - ax,
        ty = origin.y - ay,
        tz = origin.z - az;
      const u = (tx * px + ty * py + tz * pz) * invDet;
      if (u < 0 || u > 1) return -1;
      const qx = ty * e1z - tz * e1y;
      const qy = tz * e1x - tx * e1z;
      const qz = tx * e1y - ty * e1x;
      const v =
        (direction.x * qx + direction.y * qy + direction.z * qz) * invDet;
      if (v < 0 || u + v > 1) return -1;
      return (e2x * qx + e2y * qy + e2z * qz) * invDet;
    };

    // Scratch buffers belong to the synchronous triangle scan. Never write
    // a pose back to a geometry: several instances can share it.
    let positionsBuffer = new Float32Array(0);
    let jointsBuffer = new Float32Array(0);
    let weightsBuffer = new Float32Array(0);

    const applyMorphTargets = (
      geometry: PIXI3D.Geometry3D,
      weights: Float32Array,
      positions: Float32Array,
      vertexCount: number
    ) => {
      // Pixi3D releases the source targets on first upload. Keep the layout
      // dependency here, matching MorphStoreBuffer.uploadDeltas: each vertex
      // stores one vec4 per target, plus an optional vec4 for its normal.
      const targets = geometry._morphTargets;
      const packed = geometry._morphStore?.data;
      const stride = geometry.hasMorphNormals ? 8 : 4;
      const count = geometry.morphTargetCount;
      for (let target = 0; target < count; ++target) {
        const weight = weights[target];
        if (!weight) continue;
        const data = targets ? targets[target].positions : packed;
        if (!data) continue;
        let offset = targets ? 0 : geometry._morphDeltaBase + target * stride;
        const step = targets ? 3 : stride * count;
        for (let i = 0; i < vertexCount * 3; i += 3, offset += step) {
          positions[i] += weight * data[offset];
          positions[i + 1] += weight * data[offset + 1];
          positions[i + 2] += weight * data[offset + 2];
        }
      }
    };

    const applySkinning = (
      geometry: PIXI3D.Geometry3D,
      skeleton: PIXI3D.Skeleton,
      positions: Float32Array,
      vertexCount: number
    ) => {
      if (jointsBuffer.length < vertexCount * 4) {
        jointsBuffer = new Float32Array(vertexCount * 4);
        weightsBuffer = new Float32Array(vertexCount * 4);
      }
      const joints = PIXI3D.getAttributeData(
        geometry,
        'aJoints',
        4,
        jointsBuffer
      );
      const weights = PIXI3D.getAttributeData(
        geometry,
        'aWeights',
        4,
        weightsBuffer
      );
      // Events can run after a pose change but before Pixi renders the frame.
      skeleton.updateWorld();
      const matrices = skeleton.worldMatrix;
      for (let v = 0; v < vertexCount; ++v) {
        const i = v * 3;
        const x = positions[i],
          y = positions[i + 1],
          z = positions[i + 2];
        let px = 0,
          py = 0,
          pz = 0;
        for (let j = v * 4; j < v * 4 + 4; ++j) {
          const w = weights[j];
          if (!w) continue;
          // Skeleton.worldMatrix contains three row-major vec4s per joint.
          const m = joints[j] * 12;
          px +=
            w *
            (matrices[m] * x +
              matrices[m + 1] * y +
              matrices[m + 2] * z +
              matrices[m + 3]);
          py +=
            w *
            (matrices[m + 4] * x +
              matrices[m + 5] * y +
              matrices[m + 6] * z +
              matrices[m + 7]);
          pz +=
            w *
            (matrices[m + 8] * x +
              matrices[m + 9] * y +
              matrices[m + 10] * z +
              matrices[m + 11]);
        }
        positions[i] = px;
        positions[i + 1] = py;
        positions[i + 2] = pz;
      }
    };

    const intersectMesh = (
      worldRay: PIXI3D.Ray,
      mesh: PIXI3D.Mesh3D,
      maxDistance: number,
      hits: RaycastMeshHit[] | null
    ): RaycastMeshHit | null => {
      const geometry = mesh.geometry;
      const topology = geometry.topology || 'triangle-list';
      const attribute = geometry.attributes.aPosition;
      if (
        !attribute ||
        (topology !== 'triangle-list' && topology !== 'triangle-strip')
      )
        return null;

      const worldMatrix = mesh.getGlobalTransform(_tempMatrix);
      if (Math.abs(worldMatrix.determinant()) <= 1e-12) return null;
      _tempInvMatrix.getInverse(worldMatrix);
      _tempLocalRay.copyFrom(worldRay).applyMatrix4(_tempInvMatrix);

      const skeleton =
        geometry.attributes.aJoints && geometry.attributes.aWeights
          ? mesh.skeleton
          : undefined;
      const morphWeights = mesh.weights;
      const morphing =
        morphWeights && morphWeights.some((weight) => weight !== 0);
      const bounds = geometry.bounds3D;
      // Bind-pose bounds can exclude the entire animated mesh.
      if (!skeleton && !morphing && bounds && !bounds.isEmpty()) {
        const entry = _tempLocalRay.intersectBoxT(bounds);
        if (entry < 0) return null;
        // The box test returns the exit distance when starting inside.
        if (
          maxDistance < Infinity &&
          !bounds.containsPoint(_tempLocalRay.origin)
        ) {
          const point = _tempLocalRay
            .at(entry, _tempCorner)
            .applyMatrix4(worldMatrix);
          if (
            point.distanceToSquared(worldRay.origin) >
            maxDistance * maxDistance
          )
            return null;
        }
      }

      const data = attribute.buffer.data;
      const vertexCount = geometry.vertexCount;
      let positions: Float32Array;
      if (
        !skeleton &&
        !morphing &&
        data instanceof Float32Array &&
        attribute.format === 'float32x3' &&
        !attribute.offset &&
        (!attribute.stride || attribute.stride === 12)
      ) {
        positions = data;
      } else {
        if (positionsBuffer.length < vertexCount * 3)
          positionsBuffer = new Float32Array(vertexCount * 3);
        positions = PIXI3D.getAttributeData(
          geometry,
          'aPosition',
          3,
          positionsBuffer
        );
        if (morphing)
          applyMorphTargets(geometry, morphWeights, positions, vertexCount);
        if (skeleton) applySkinning(geometry, skeleton, positions, vertexCount);
      }

      const indices = getGeometryIndices(geometry);
      const count = indices
        ? Math.min(geometry.indexCount || indices.length, indices.length)
        : vertexCount;
      const strip = topology === 'triangle-strip';
      const step = strip ? 1 : 3;
      let closest: RaycastMeshHit | null = null;
      for (let i = 0; i + 2 < count; i += step) {
        const flip = strip && i % 2 === 1;
        const a = indices ? indices[i] : i;
        const second = i + (flip ? 2 : 1);
        const third = i + (flip ? 1 : 2);
        const b = indices ? indices[second] : second;
        const c = indices ? indices[third] : third;
        if (
          a >= vertexCount ||
          b >= vertexCount ||
          c >= vertexCount ||
          a === b ||
          b === c ||
          c === a
        )
          continue;
        const t = intersectRayTriangle(
          _tempLocalRay,
          positions,
          a * 3,
          b * 3,
          c * 3
        );
        if (!(t >= 0)) continue;
        const point = _tempLocalRay
          .at(t, _tempCorner)
          .applyMatrix4(worldMatrix);
        const distance = point.distanceTo(worldRay.origin);
        if (distance > maxDistance || (closest && distance >= closest.distance))
          continue;

        // Transform before crossing to account for non-uniform and mirrored scales.
        _vA.set(positions[3 * a], positions[3 * a + 1], positions[3 * a + 2]);
        _vB.set(positions[3 * b], positions[3 * b + 1], positions[3 * b + 2]);
        _vC.set(positions[3 * c], positions[3 * c + 1], positions[3 * c + 2]);
        _vA.applyMatrix4(worldMatrix);
        _vB.applyMatrix4(worldMatrix).subtract(_vA);
        _vC.applyMatrix4(worldMatrix).subtract(_vA);
        const normal = _vB.cross(_vC).normalize();
        if (normal.dot(worldRay.direction) > 0) normal.multiplyScalar(-1);
        if (closest) {
          closest.point.copyFrom(point);
          closest.normal.copyFrom(normal);
          closest.distance = distance;
          closest.triangleIndex = i / step;
        } else {
          const hit = {
            object: mesh,
            point: point.clone(),
            normal: normal.clone(),
            distance,
            triangleIndex: i / step,
          };
          if (hits) hits.push(hit);
          else closest = hit;
        }
      }
      return closest;
    };

    // Both entry points share visibility, triangle order and world-space math.
    // In nearest-only mode the current hit tightens the range for each subtree.
    const raycastNode = (
      ray: PIXI3D.Ray,
      node: PIXI3D.Container3D,
      recursive: boolean,
      maxDistance: number,
      hits: RaycastMeshHit[] | null
    ): RaycastMeshHit | null => {
      if (!node.visible) return null;
      let closest =
        node instanceof PIXI3D.Mesh3D
          ? intersectMesh(ray, node, maxDistance, hits)
          : null;
      if (recursive) {
        for (const child of node.children) {
          const hit = raycastNode(
            ray,
            child,
            true,
            closest ? closest.distance : maxDistance,
            hits
          );
          if (hit && (!closest || hit.distance < closest.distance))
            closest = hit;
        }
      }
      return closest;
    };

    /** Closest visible triangle in a subtree, including the range endpoint. */
    export const raycastClosestMesh = (
      ray: PIXI3D.Ray,
      root: PIXI3D.Container3D,
      maxDistance: number = Infinity
    ): RaycastMeshHit | null => {
      if (typeof PIXI3D === 'undefined' || !(maxDistance >= 0)) return null;
      return raycastNode(ray, root, true, maxDistance, null);
    };

    /** All visible triangle intersections, ordered by world distance for editor selection. */
    export const raycastMeshes = (
      worldRay: PIXI3D.Ray,
      roots: PIXI3D.Container3D[],
      recursive: boolean = true
    ): RaycastMeshHit[] => {
      const hits: RaycastMeshHit[] = [];
      if (typeof PIXI3D === 'undefined') return hits;
      for (const root of roots)
        raycastNode(worldRay, root, recursive, Infinity, hits);
      return hits.sort((a, b) => a.distance - b.distance);
    };
  }
}
