import type { CameraPose } from '../../SceneEditor/SceneCameraCommands';
import type { Vec } from './Camera';

export type SceneLens = {
  pose: CameraPose;
  orthographic: boolean;
  extent: number;
  fov: number;
  near: number;
  far: number;
  zoom: number;
  aspect: number;
};

export function sceneLens(
  camera: ReturnType<gdLayout['getSceneCameraAt']>,
  project: gdProject
): SceneLens {
  const width = project.getGameResolutionWidth();
  const height = project.getGameResolutionHeight();
  const orthographic = camera.isOrthographic();
  const near = camera.getNearPlane(),
    far = camera.getFarPlane();
  const fov = camera.getFieldOfView();
  return {
    near,
    far,
    orthographic,
    fov,
    zoom: camera.getZoom(),
    extent: camera.getOrthographicExtent() || height,
    aspect: width / height,
    pose: camera.hasPose()
      ? {
          x: camera.getX(),
          y: camera.getY(),
          z: camera.getZ(),
          rotationX: camera.getRotationX(),
          rotationY: camera.getRotationY(),
          rotationZ: camera.getRotationZ(),
        }
      : {
          x: width / 2,
          y: height / 2,
          z: orthographic
            ? (near + far) / 2
            : height / (2 * Math.tan((fov * Math.PI) / 360)),
          rotationX: 0,
          rotationY: 0,
          rotationZ: 0,
        },
  };
}

// ZYX Euler rotation in the renderer's coordinate system. Return the three
// camera directions in scene coordinates (+Y down, +Z towards the viewer).
export function directions(pose: CameraPose) {
  const rad = Math.PI / 180;
  const x = pose.rotationX * rad,
    y = pose.rotationY * rad,
    z = -pose.rotationZ * rad;
  const sx = Math.sin(x),
    cx = Math.cos(x);
  const sy = Math.sin(y),
    cy = Math.cos(y);
  const sz = Math.sin(z),
    cz = Math.cos(z);
  const right: Vec = [cz * cy, -sz * cy, -sy];
  const up: Vec = [cz * sy * sx - sz * cx, -sz * sy * sx - cz * cx, cy * sx];
  const forward: Vec = [
    -cz * sy * cx - sz * sx,
    sz * sy * cx - cz * sx,
    -cy * cx,
  ];
  return { right, up, forward };
}

export function frustum(lens: SceneLens, far: number) {
  const { pose, zoom, extent, orthographic, fov, aspect } = lens;
  const { right, up, forward } = directions(pose);
  const corners: Vec[] = [];
  const eye = [pose.x, pose.y, pose.z];
  for (const distance of [lens.near, far]) {
    const half =
      (orthographic ? extent / 2 : distance * Math.tan((fov * Math.PI) / 360)) /
      zoom;
    for (let i = 0; i < 4; i++) {
      const x = (i % 2 ? 1 : -1) * half * aspect,
        y = (i < 2 ? 1 : -1) * half;
      corners.push(
        eye.map(
          (v, j) => v + distance * forward[j] + x * right[j] + y * up[j]
        ) as Vec
      );
    }
  }
  return corners;
}
