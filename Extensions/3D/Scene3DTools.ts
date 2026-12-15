namespace gdjs {
  /**
   * @category Core Engine > Events interfacing
   */
  export namespace scene3d {
    const assumedFovIn2D = 45;

    export namespace camera {
      export const getCameraZ = (
        runtimeScene: RuntimeScene,
        layerName: string,
        cameraIndex: integer
      ): float => {
        const layer = runtimeScene.getLayer(layerName);
        const fov = layer.getRenderer().getCamera3D() ? null : assumedFovIn2D;
        return layer.getCameraZ(fov, cameraIndex);
      };

      export const setCameraZ = (
        runtimeScene: RuntimeScene,
        z: float,
        layerName: string,
        cameraIndex: integer
      ) => {
        const layer = runtimeScene.getLayer(layerName);
        const fov = layer.getRenderer().getCamera3D() ? null : assumedFovIn2D;
        layer.setCameraZ(z, fov, cameraIndex);
      };

      export const getCameraRotationX = (
        runtimeScene: RuntimeScene,
        layerName: string,
        cameraIndex: integer
      ): float => {
        const layer = runtimeScene.getLayer(layerName);
        return layer.getCameraRotationX(cameraIndex);
      };

      export const setCameraRotationX = (
        runtimeScene: RuntimeScene,
        angle: float,
        layerName: string,
        cameraIndex: integer
      ) => {
        const layer = runtimeScene.getLayer(layerName);
        layer.setCameraRotationX(angle, cameraIndex);
      };

      export const getCameraRotationY = (
        runtimeScene: RuntimeScene,
        layerName: string,
        cameraIndex: integer
      ): float => {
        const layer = runtimeScene.getLayer(layerName);
        return layer.getCameraRotationY(cameraIndex);
      };

      export const setCameraRotationY = (
        runtimeScene: RuntimeScene,
        angle: float,
        layerName: string,
        cameraIndex: integer
      ) => {
        const layer = runtimeScene.getLayer(layerName);
        layer.setCameraRotationY(angle, cameraIndex);
      };

      export const getCameraForwardX = (
        runtimeScene: RuntimeScene,
        layerName: string,
        cameraIndex: integer
      ): float => {
        const layer = runtimeScene.getLayer(layerName);
        return layer.getCameraForwardX(cameraIndex);
      };

      export const getCameraForwardY = (
        runtimeScene: RuntimeScene,
        layerName: string,
        cameraIndex: integer
      ): float => {
        const layer = runtimeScene.getLayer(layerName);
        return layer.getCameraForwardY(cameraIndex);
      };

      export const getCameraForwardZ = (
        runtimeScene: RuntimeScene,
        layerName: string,
        cameraIndex: integer
      ): float => {
        const layer = runtimeScene.getLayer(layerName);
        return layer.getCameraForwardZ(cameraIndex);
      };

      export const getCameraUpX = (
        runtimeScene: RuntimeScene,
        layerName: string,
        cameraIndex: integer
      ): float => {
        const layer = runtimeScene.getLayer(layerName);
        return layer.getCameraUpX(cameraIndex);
      };

      export const getCameraUpY = (
        runtimeScene: RuntimeScene,
        layerName: string,
        cameraIndex: integer
      ): float => {
        const layer = runtimeScene.getLayer(layerName);
        return layer.getCameraUpY(cameraIndex);
      };

      export const getCameraUpZ = (
        runtimeScene: RuntimeScene,
        layerName: string,
        cameraIndex: integer
      ): float => {
        const layer = runtimeScene.getLayer(layerName);
        return layer.getCameraUpZ(cameraIndex);
      };

      export const getCameraRightX = (
        runtimeScene: RuntimeScene,
        layerName: string,
        cameraIndex: integer
      ): float => {
        const layer = runtimeScene.getLayer(layerName);
        return layer.getCameraRightX(cameraIndex);
      };

      export const getCameraRightY = (
        runtimeScene: RuntimeScene,
        layerName: string,
        cameraIndex: integer
      ): float => {
        const layer = runtimeScene.getLayer(layerName);
        return layer.getCameraRightY(cameraIndex);
      };

      export const getCameraRightZ = (
        runtimeScene: RuntimeScene,
        layerName: string,
        cameraIndex: integer
      ): float => {
        const layer = runtimeScene.getLayer(layerName);
        return layer.getCameraRightZ(cameraIndex);
      };

      export const turnCameraTowardObject = (
        runtimeScene: RuntimeScene,
        object: gdjs.RuntimeObject | null,
        layerName: string,
        cameraIndex: integer,
        isStandingOnY: boolean
      ) => {
        if (!object) return;
        const target: gdjs.RuntimeObject & { getZ?: () => float } = object;
        turnCameraTowardPosition(
          runtimeScene,
          target.getCenterXInScene(),
          target.getCenterYInScene(),
          typeof target.getZ === 'function' ? target.getZ() : 0,
          layerName,
          cameraIndex,
          isStandingOnY
        );
      };

      export const turnCameraTowardPosition = (
        runtimeScene: RuntimeScene,
        x: float,
        y: float,
        z: float,
        layerName: string,
        cameraIndex: integer,
        isStandingOnY: boolean
      ) => {
        const layer = runtimeScene.getLayer(layerName);
        const layerRenderer = layer.getRenderer();

        const camera3D = layerRenderer.getCamera3D();
        if (!camera3D || typeof PIXI3D === 'undefined') return;

        const inverseWorldScale = runtimeScene.getRenderer3DInverseWorldScale();
        const up = isStandingOnY ? { x: 0, y: 1, z: 0 } : { x: 0, y: 0, z: 1 };
        const rotMatrix = new PIXI3D.Matrix4().lookAt(
          camera3D.position,
          {
            x: x * inverseWorldScale,
            y: -y * inverseWorldScale,
            z: z * inverseWorldScale,
          },
          up
        );
        const quat = new PIXI3D.Quaternion().setFromRotationMatrix(rotMatrix);
        const euler = gdjs.Pixi3DTools.getEulerZYXFromQuaternion(quat);
        layer.setCameraRotationX(gdjs.toDegrees(euler[0]), cameraIndex);
        layer.setCameraRotationY(gdjs.toDegrees(euler[1]), cameraIndex);
        layer.setCameraRotation(gdjs.toDegrees(-euler[2]), cameraIndex);
      };

      export const getNearPlane = (
        runtimeScene: RuntimeScene,
        layerName: string,
        cameraIndex: integer
      ): float => {
        const layer = runtimeScene.getLayer(layerName);
        return layer.getCamera3DNearPlaneDistance();
      };

      export const setNearPlane = (
        runtimeScene: RuntimeScene,
        distance: float,
        layerName: string,
        cameraIndex: integer
      ) => {
        const layer = runtimeScene.getLayer(layerName);
        layer.setCamera3DNearPlaneDistance(distance);
      };

      export const getFarPlane = (
        runtimeScene: RuntimeScene,
        layerName: string,
        cameraIndex: integer
      ): float => {
        const layer = runtimeScene.getLayer(layerName);
        return layer.getCamera3DFarPlaneDistance();
      };

      export const setFarPlane = (
        runtimeScene: RuntimeScene,
        distance: float,
        layerName: string,
        cameraIndex: integer
      ) => {
        const layer = runtimeScene.getLayer(layerName);
        layer.setCamera3DFarPlaneDistance(distance);
      };

      export const getFov = (
        runtimeScene: RuntimeScene,
        layerName: string,
        cameraIndex: integer
      ): float => {
        const layer = runtimeScene.getLayer(layerName);
        return layer.getCamera3DFieldOfView();
      };

      export const setFov = (
        runtimeScene: RuntimeScene,
        angle: float,
        layerName: string,
        cameraIndex: integer
      ) => {
        const layer = runtimeScene.getLayer(layerName);
        layer.setCamera3DFieldOfView(angle);
      };
    }
  }
}

namespace gdjs.scene3d.director {
  type Pose = gdjs.SceneCamera3D;
  type Scene = gdjs.RuntimeScene;
  type Transition = {
    from: Pose;
    output: Pose;
    to: string;
    duration: number;
    elapsed: number;
    ease: string;
    startRotation: PIXI3D.Quaternion;
    rotation: PIXI3D.Quaternion;
  };
  type Rig = {
    object: gdjs.RuntimeObject;
    uid: number;
    local: boolean;
    x: number;
    y: number;
    z: number;
  };
  type Controls = { position?: Rig; rotation?: Rig };
  class Director {
    blend?: Transition;
    complete = '';
    readonly tracking = new Map<string, Controls>();
    missing = '';
  }
  const directors = new WeakMap<Scene, Director>();
  function director(s: Scene) {
    let d = directors.get(s);
    if (!d) {
      d = new Director();
      directors.set(s, d);
      s.onManualCameraEdit = (channel) => {
        const state = directors.get(s);
        if (!state) return;
        const id = s.getActiveSceneCameraId();
        const controls = state.tracking.get(id);
        if (controls && channel !== 'lens') delete controls[channel];
        if (state.blend) {
          // A legacy active-view setter takes over at the evaluated pose.
          const p = s.getSceneCameraState(id);
          if (p) Object.assign(p, s.camera3D, { tilt: { ...s.camera3D.tilt } });
          activate(s, id, state);
        }
      };
    }
    return d;
  }
  /** Literal IDs stay stable on rename. Dynamic names require the explicit name: prefix. */
  function resolve(s: Scene, key: string) {
    const data = s.getSceneCameras();
    if (data.has(key)) return key;
    if (key.startsWith('name:')) {
      const name = key.slice(5);
      for (const [id, camera] of data) if (camera.name === name) return id;
    }
    const d = director(s);
    if (d.missing !== key) {
      console.warn('Missing 3D camera in ' + s.getName() + ': ' + key);
      d.missing = key;
    }
    return '';
  }
  function publish(s: Scene, id: string) {
    const world = s.getRenderer().getSceneView3D();
    if (!world) return;
    world.invalidateCameraProjection(id);
    if (s.getActiveSceneCameraId() === id && !directors.get(s)?.blend)
      world.applyCamera(s.getSceneCameras().get(id)!);
  }
  function orientation(p: Pose, q = new PIXI3D.Quaternion()) {
    gdjs.Pixi3DTools.setQuaternionFromEulerZYX(
      q,
      p.tilt.x,
      p.tilt.y,
      -gdjs.toRad(p.rotation)
    );
    return q.normalize();
  }
  const angles: [number, number, number] = [0, 0, 0];
  function rotate(p: Pose, q: PIXI3D.Quaternion) {
    gdjs.Pixi3DTools.getEulerZYXFromQuaternion(q, angles);
    p.tilt.x = angles[0];
    p.tilt.y = angles[1];
    p.rotation = -gdjs.toDegrees(angles[2]);
  }
  function activate(s: Scene, id: string, d: Director) {
    d.blend = undefined;
    s.setActiveSceneCameraId(id);
    s.getRenderer().getSceneView3D()?.restoreGameCamera();
  }
  export function cut(s: Scene, key: string) {
    const id = resolve(s, key);
    if (!id) return;
    const d = director(s);
    if (!d.blend && s.getActiveSceneCameraId() === id) return;
    d.complete = '';
    activate(s, id, d);
  }
  /** A repeated request for the current destination does not restart the clock. */
  export function blend(s: Scene, key: string, seconds: number, ease: string) {
    const id = resolve(s, key);
    if (!id || !Number.isFinite(seconds) || !s.getRenderer().getSceneView3D())
      return;
    const d = director(s);
    if (!d.blend && s.getActiveSceneCameraId() === id) return;
    if (seconds <= 0) {
      activate(s, id, d);
      d.complete = id;
      return;
    }
    if (d.blend?.to === id) return;
    // A cut and a blend can share an event. Evaluate the outgoing rig first,
    // without replacing the sampled pose of an interrupted transition.
    const source = s.getActiveSceneCameraId();
    const rig = d.tracking.get(source);
    if (!d.blend && rig) updateRig(s, source, rig, d);
    const target = s.getSceneCameras().get(id)!;
    const from = Object.assign(new gdjs.SceneCamera3D(s, target), s.camera3D, {
      tilt: { ...s.camera3D.tilt },
    });
    d.complete = '';
    d.blend = {
      from,
      output: new gdjs.SceneCamera3D(s, target),
      to: id,
      duration: seconds,
      elapsed: 0,
      ease,
      startRotation: orientation(from),
      rotation: new PIXI3D.Quaternion(),
    };
  }
  const numeric = [
    'x',
    'y',
    'z',
    'zoom',
    'fieldOfView',
    'nearPlane',
    'farPlane',
  ] as const;
  /** Invoked after behaviors, once per simulation tick. Delta is scaled game time in seconds. */
  export function step(s: Scene, delta: number) {
    const d = directors.get(s);
    if (!d) return;
    d.complete = '';
    for (const [id, channels] of d.tracking) updateRig(s, id, channels, d);
    const b = d.blend;
    if (!b) return;
    const world = s.getRenderer().getSceneView3D();
    const target = s.getSceneCameraState(b.to);
    if (!world || !target) {
      d.blend = undefined;
      world?.restoreGameCamera();
      return;
    }
    b.elapsed += Math.max(0, delta);
    if (b.elapsed >= b.duration * (1 - 1e-12)) {
      activate(s, b.to, d);
      d.complete = b.to;
      return;
    }
    const u = b.elapsed / b.duration;
    const t = b.ease === 'smooth' ? u * u * (3 - 2 * u) : u;
    const p = b.output,
      a = b.from;
    for (const k of numeric) p[k] = a[k] + (target[k] - a[k]) * t;
    // Keep the outgoing projection until completion. Interpolate only compatible lenses.
    p.orthographic = a.orthographic;
    const height = s.getViewportHeight();
    p.extent = (a.extent || height) * (1 - t) + (target.extent || height) * t;
    if (a.orthographic !== target.orthographic) {
      p.fieldOfView = a.fieldOfView;
      p.extent = a.extent;
    }
    orientation(target, b.rotation);
    b.startRotation.slerp(b.rotation, t, b.rotation);
    rotate(p, b.rotation.normalize());
    world.invalidateCameraProjection(s.getActiveSceneCameraId());
    world.bindOutput(world.view.camera, p);
  }
  export const active = (s: Scene, key: string) =>
    !!s.getActiveSceneCameraId() &&
    s.getActiveSceneCameraId() === resolve(s, key);
  export const transitioning = (s: Scene, key: string) =>
    directors.get(s)?.blend?.to === resolve(s, key);
  export const finished = (s: Scene, key: string) =>
    !!directors.get(s)?.complete &&
    directors.get(s)?.complete === resolve(s, key);
  export const progress = (s: Scene) => {
    const b = directors.get(s)?.blend;
    return b ? b.elapsed / b.duration : 1;
  };
  export const activeId = (s: Scene) => s.getActiveSceneCameraId();
  export const activeName = (s: Scene) => s.getActiveSceneCamera()?.name || '';
  export const x = (s: Scene) => (activeId(s) ? s.camera3D.x : 0);
  export const y = (s: Scene) => (activeId(s) ? s.camera3D.y : 0);
  export const z = (s: Scene) => (activeId(s) ? s.camera3D.z : 0);
  export const rotationX = (s: Scene) =>
    activeId(s) ? gdjs.toDegrees(s.camera3D.tilt.x) : 0;
  export const rotationY = (s: Scene) =>
    activeId(s) ? gdjs.toDegrees(s.camera3D.tilt.y) : 0;
  export const rotationZ = (s: Scene) =>
    activeId(s) ? s.camera3D.rotation : 0;
  export const fieldOfView = (s: Scene) =>
    activeId(s) ? s.camera3D.fieldOfView : 0;

  function edit(
    s: Scene,
    key: string,
    channel: keyof Controls | 'lens' | 'all',
    change: (p: Pose) => void
  ) {
    const id = resolve(s, key),
      p = s.getSceneCameraState(id);
    if (!p) return;
    const controls = directors.get(s)?.tracking;
    const rig = controls?.get(id);
    if (rig && channel !== 'lens') {
      if (channel !== 'all') delete rig[channel];
      if (channel === 'all' || (!rig.position && !rig.rotation))
        controls?.delete(id);
    }
    change(p);
    publish(s, id);
  }
  export function position(
    s: Scene,
    key: string,
    x: number,
    y: number,
    z: number
  ) {
    if ([x, y, z].every(Number.isFinite))
      edit(s, key, 'position', (p) => {
        p.x = x;
        p.y = y;
        p.z = z;
        p.placed = true;
      });
  }
  export function rotation(
    s: Scene,
    key: string,
    x: number,
    y: number,
    z: number
  ) {
    if ([x, y, z].every(Number.isFinite))
      edit(s, key, 'rotation', (p) => {
        p.tilt.x = gdjs.toRad(x);
        p.tilt.y = gdjs.toRad(y);
        p.rotation = z;
      });
  }
  export function fov(s: Scene, key: string, value: number) {
    if (value > 0 && value < 180)
      edit(s, key, 'lens', (p) => (p.fieldOfView = value));
  }
  export function zoom(s: Scene, key: string, value: number) {
    if (value > 0 && Number.isFinite(value))
      edit(s, key, 'lens', (p) => (p.zoom = value));
  }
  export function projection(
    s: Scene,
    key: string,
    mode: string,
    extent: number
  ) {
    if (
      (mode === 'orthographic' || mode === 'perspective') &&
      extent >= 0 &&
      Number.isFinite(extent)
    )
      edit(s, key, 'lens', (p) => {
        p.orthographic = mode === 'orthographic';
        p.extent = extent;
      });
  }
  export function reset(s: Scene, key: string) {
    const id = resolve(s, key);
    if (id)
      edit(s, id, 'all', (p) =>
        Object.assign(
          p,
          new gdjs.SceneCamera3D(s, s.getSceneCameras().get(id)!)
        )
      );
  }
  gdjs.registerRuntimeScenePostEventsCallback((s) => {
    if (directors.has(s)) step(s, s.getElapsedTime() / 1000);
  });
  gdjs.registerRuntimeSceneUnloadedCallback((s) => {
    directors.delete(s);
    s.onManualCameraEdit = undefined;
  });

  function point(p: Pose, x: number, y: number, z: number) {
    const dx = x - p.x,
      dy = y - p.y,
      dz = z - p.z,
      h = Math.hypot(dx, dy);
    if (!h && !dz) return;
    // Preserve heading at the poles where yaw is indeterminate.
    if (h > 1e-8) p.rotation = gdjs.toDegrees(Math.atan2(dx, -dy));
    p.tilt.x = Math.atan2(h, -dz);
    p.tilt.y = 0;
  }
  export function aim(s: Scene, key: string, x: number, y: number, z: number) {
    if ([x, y, z].every(Number.isFinite))
      edit(s, key, 'rotation', (p) => point(p, x, y, z));
  }

  class TargetTransform {
    readonly world = new PIXI3D.Matrix4();
    readonly units = new PIXI3D.Matrix4();
    readonly center = new PIXI3D.Vector3();
    readonly scale = new PIXI3D.Vector3();
    readonly offset = new PIXI3D.Vector3();
    readonly rotation = new PIXI3D.Quaternion();
    read(s: Scene, o: gdjs.RuntimeObject) {
      const node = o.get3DRendererObject();
      if (!node) return false;
      const k = s.getRenderer3DWorldScale();
      node
        .getGlobalTransform(this.world)
        .premultiply(this.units.makeScale(k, -k, k))
        .decompose(this.center, this.rotation, this.scale);
      return Number.isFinite(this.center.x + this.center.y + this.center.z);
    }
  }
  let scratch: TargetTransform;
  function track(
    s: Scene,
    key: string,
    o: gdjs.RuntimeObject | null,
    channel: keyof Controls,
    local = false,
    x = 0,
    y = 0,
    z = 0
  ) {
    const id = resolve(s, key);
    if (
      !id ||
      !o ||
      !o.get3DRendererObject() ||
      ![x, y, z].every(Number.isFinite)
    )
      return;
    const d = director(s);
    let channels = d.tracking.get(id);
    if (!channels) d.tracking.set(id, (channels = {}));
    const prev = channels[channel];
    const uid = o.getUniqueId();
    if (
      prev?.object === o &&
      prev.uid === uid &&
      prev.local === local &&
      prev.x === x &&
      prev.y === y &&
      prev.z === z
    )
      return;
    channels[channel] = { object: o, uid, local, x, y, z };
  }
  function updateRig(s: Scene, id: string, channels: Controls, d: Director) {
    const p = s.getSceneCameraState(id);
    if (!p) {
      d.tracking.delete(id);
      return;
    }
    const t = (scratch ||= new TargetTransform());
    for (const channel of ['position', 'rotation'] as const) {
      const rig = channels[channel];
      if (!rig) continue;
      const o = rig.object;
      if (
        o.getUniqueId() !== rig.uid ||
        !o.getParent().getObjects(o.getName()).includes(o) ||
        !t.read(s, o)
      ) {
        delete channels[channel];
        continue;
      }
      const { x, y, z } = t.center;
      if (channel === 'rotation') point(p, x, y, z);
      else {
        t.offset.set(rig.x, rig.y, rig.z);
        if (rig.local) t.offset.applyQuaternion(t.rotation);
        p.x = x + t.offset.x;
        p.y = y + t.offset.y;
        p.z = z + t.offset.z;
        p.placed = true;
      }
    }
    if (!channels.position && !channels.rotation) d.tracking.delete(id);
    else publish(s, id);
  }
  export const follow = (
    s: Scene,
    key: string,
    o: gdjs.RuntimeObject | null,
    x: number,
    y: number,
    z: number
  ) => track(s, key, o, 'position', false, x, y, z);
  export const attach = (
    s: Scene,
    key: string,
    o: gdjs.RuntimeObject | null,
    x: number,
    y: number,
    z: number
  ) => track(s, key, o, 'position', true, x, y, z);
  export const aimAtObject = (
    s: Scene,
    key: string,
    o: gdjs.RuntimeObject | null
  ) => track(s, key, o, 'rotation');
  export function stop(s: Scene, key: string) {
    directors.get(s)?.tracking.delete(resolve(s, key));
  }
  export function detach(s: Scene, key: string) {
    const controls = directors.get(s)?.tracking.get(resolve(s, key));
    if (controls) delete controls.position;
  }

  /** Test the 3D renderer pivot as a point, including the six boundary planes. No occlusion query. */
  export function inside(s: Scene, key: string, o: gdjs.RuntimeObject | null) {
    const id = resolve(s, key);
    const p = id && id === activeId(s) ? s.camera3D : s.getSceneCameraState(id);
    if (!p || !o) return false;
    const t = (scratch ||= new TargetTransform());
    if (!t.read(s, o)) return false;
    const c = t.center;
    const local = t.offset
      .set(c.x - p.x, p.y - c.y, c.z - p.z)
      .applyQuaternion(orientation(p, t.rotation).conjugate());
    const depth = -local.z;
    if (depth < p.nearPlane || depth > p.farPlane) return false;
    const h = s.getViewportHeight();
    const half =
      (p.orthographic
        ? (p.extent || h) / 2
        : depth * Math.tan(gdjs.toRad(p.fieldOfView) / 2)) / p.zoom;
    return (
      Math.abs(local.y) <= half &&
      Math.abs(local.x) <= (half * s.getViewportWidth()) / h
    );
  }
}
