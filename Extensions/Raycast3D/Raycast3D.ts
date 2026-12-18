namespace gdjs.raycast3d {
  // A scene on the stack keeps its own last successful hit while another runs.
  type Intersection = {
    distance: number;
    x: number;
    y: number;
    z: number;
    nx: number;
    ny: number;
    nz: number;
  };
  const last = new WeakMap<RuntimeScene, Intersection>();

  const cast = (
    scene: RuntimeScene,
    lists: ObjectsLists,
    ray: PIXI3D.Ray,
    max: number
  ): boolean => {
    const scale = scene.getRenderer3DWorldScale();
    // Allow for rounding when a segment ends exactly on a transformed face.
    const limit = (max + 1e-6 * Math.max(1, max)) / scale;
    let hit: gdjs.Pixi3DTools.RaycastMeshHit | null = null;
    let picked: RuntimeObject | null = null;
    for (const name in lists.items) {
      for (const object of lists.items[name]) {
        if (object.isHidden()) continue;
        const root = object.get3DRendererObject();
        if (!root || !scene.getLayer(object.getLayer()).isVisible()) continue;
        const candidate = gdjs.Pixi3DTools.raycastClosestMesh(
          ray,
          root,
          hit ? hit.distance : limit
        );
        if (candidate && (!hit || candidate.distance < hit.distance)) {
          hit = candidate;
          picked = object;
        }
      }
    }
    if (!hit || !picked) return false;
    gdjs.evtTools.object.pickOnly(lists, picked);
    last.set(scene, {
      distance: hit.distance * scale,
      x: hit.point.x * scale,
      y: -hit.point.y * scale,
      z: hit.point.z * scale,
      nx: hit.normal.x,
      ny: -hit.normal.y,
      nz: hit.normal.z,
    });
    return true;
  };

  const fromDirection = (
    scene: RuntimeScene,
    lists: ObjectsLists,
    x: number,
    y: number,
    z: number,
    dx: number,
    dy: number,
    dz: number,
    max: number
  ) => {
    if (
      typeof PIXI3D === 'undefined' ||
      !(max > 0) ||
      !Number.isFinite(max) ||
      !Number.isFinite(x) ||
      !Number.isFinite(y) ||
      !Number.isFinite(z) ||
      !Number.isFinite(dx) ||
      !Number.isFinite(dy) ||
      !Number.isFinite(dz)
    )
      return false;
    const k = scene.getRenderer3DInverseWorldScale();
    const ray = new PIXI3D.Ray();
    ray.origin.set(x * k, -y * k, z * k);
    ray.direction.set(dx, -dy, dz).normalize();
    return cast(scene, lists, ray, max);
  };

  export const betweenPositions = (
    scene: RuntimeScene,
    lists: ObjectsLists,
    x: number,
    y: number,
    z: number,
    tx: number,
    ty: number,
    tz: number
  ) =>
    fromDirection(
      scene,
      lists,
      x,
      y,
      z,
      tx - x,
      ty - y,
      tz - z,
      Math.hypot(tx - x, ty - y, tz - z)
    );

  export const withAngle = (
    scene: RuntimeScene,
    lists: ObjectsLists,
    x: number,
    y: number,
    z: number,
    angle: number,
    elevation: number,
    max: number
  ) => {
    const a = gdjs.toRad(angle),
      e = gdjs.toRad(elevation);
    return fromDirection(
      scene,
      lists,
      x,
      y,
      z,
      Math.cos(a) * Math.cos(e),
      Math.sin(a) * Math.cos(e),
      Math.sin(e),
      max
    );
  };

  const atPixel = (
    scene: RuntimeScene,
    lists: ObjectsLists,
    x: number,
    y: number,
    max: number
  ) => {
    if (
      !(max > 0) ||
      !Number.isFinite(max) ||
      !Number.isFinite(x) ||
      !Number.isFinite(y)
    )
      return false;
    const world = scene.getRenderer().getSceneView3D();
    if (!world) return false;
    return cast(scene, lists, world.view.screenToRay({ x, y }), max);
  };

  export const fromCameraPoint = (
    scene: RuntimeScene,
    lists: ObjectsLists,
    u: number,
    v: number,
    max: number
  ) =>
    atPixel(
      scene,
      lists,
      // A resolution change reaches the scene at the next frame boundary.
      u * scene.getViewportWidth(),
      v * scene.getViewportHeight(),
      max
    );

  export const fromCameraCenter = (
    scene: RuntimeScene,
    lists: ObjectsLists,
    max: number
  ) => fromCameraPoint(scene, lists, 0.5, 0.5, max);

  export const fromCameraCursor = (
    scene: RuntimeScene,
    lists: ObjectsLists,
    max: number
  ) => {
    const input = scene.getGame().getInputManager();
    return atPixel(scene, lists, input.getCursorX(), input.getCursorY(), max);
  };

  export const distance = (scene: RuntimeScene) =>
    last.get(scene)?.distance ?? 0;
  export const intersectionX = (scene: RuntimeScene) => last.get(scene)?.x ?? 0;
  export const intersectionY = (scene: RuntimeScene) => last.get(scene)?.y ?? 0;
  export const intersectionZ = (scene: RuntimeScene) => last.get(scene)?.z ?? 0;
  export const normalX = (scene: RuntimeScene) => last.get(scene)?.nx ?? 0;
  export const normalY = (scene: RuntimeScene) => last.get(scene)?.ny ?? 0;
  export const normalZ = (scene: RuntimeScene) => last.get(scene)?.nz ?? 0;
}
