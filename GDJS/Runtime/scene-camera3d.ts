namespace gdjs {
  const poseFields = [
    'x',
    'y',
    'z',
    'rotationX',
    'rotationY',
    'rotationZ',
  ] as const;

  /** Validate the whole list before publishing any changes to a live scene. */
  export function indexSceneCameras(
    data: LayoutData
  ): ReadonlyMap<string, SceneCamera3DData> {
    const cameras = new Map<string, SceneCamera3DData>();
    const names = new Set<string>();
    for (const camera of data.sceneCameras || []) {
      const name = typeof camera.name === 'string' ? camera.name.trim() : '';
      if (!name || names.has(name))
        throw new Error('Invalid or duplicate scene camera name: ' + name);
      names.add(name);
      const id = camera.persistentUuid;
      if (typeof id !== 'string' || !id.trim() || cameras.has(id))
        throw new Error('Invalid or duplicate scene camera ID: ' + id);
      if (
        (poseFields.some((key) => camera[key] !== undefined) &&
          !poseFields.every((key) => Number.isFinite(camera[key]))) ||
        typeof camera.orthographic !== 'boolean' ||
        !Number.isFinite(camera.fieldOfView) ||
        camera.fieldOfView <= 0 ||
        camera.fieldOfView >= 180 ||
        !Number.isFinite(camera.nearPlane) ||
        camera.nearPlane <= 0 ||
        !Number.isFinite(camera.farPlane) ||
        camera.farPlane <= camera.nearPlane ||
        (camera.zoom !== undefined &&
          (!Number.isFinite(camera.zoom) || camera.zoom <= 0)) ||
        (camera.orthographicExtent !== undefined &&
          (!Number.isFinite(camera.orthographicExtent) ||
            camera.orthographicExtent <= 0))
      ) {
        throw new Error('Invalid scene camera pose or lens: ' + id);
      }
      // Keep stable defaults even if the editor edits its project data in place.
      cameras.set(id, { ...camera });
    }
    if (data.activeSceneCameraId && !cameras.has(data.activeSceneCameraId))
      throw new Error('Unknown start camera: ' + data.activeSceneCameraId);
    return cameras;
  }

  /** Scene coordinates in game units. In-plane rotation is clockwise in degrees. */
  export class LayerCameraPose {
    rotation = 0;
    zoom = 1;
    x = 0;
    y = 0;
    z = 0;
  }

  /** Per-instance state. Only the renderer converts distances to Pixi units. */
  export class SceneCamera3D extends LayerCameraPose {
    readonly tilt = { x: 0, y: 0 }; // radians in ZYX order
    placed = false;
    orthographic = false;
    fieldOfView = 45;
    nearPlane = 0.1;
    farPlane = 2000;
    /** Full vertical span in game units at zoom 1. Zero fits the viewport. */
    extent = 0;

    constructor(scene: RuntimeScene, data: SceneCamera3DData) {
      super();
      this.setProjection(data);
      this._setPose(scene, data);
      this.zoom = data.zoom ?? 1;
      this.extent = data.orthographicExtent ?? 0;
    }

    private _setPose(scene: RuntimeScene, data: SceneCamera3DData) {
      this.placed = data.x !== undefined;
      this.x = data.x ?? scene.getViewportOriginX();
      this.y = data.y ?? scene.getViewportOriginY();
      this.tilt.x = gdjs.toRad(data.rotationX ?? 0);
      this.tilt.y = gdjs.toRad(data.rotationY ?? 0);
      this.rotation = data.rotationZ ?? 0;
      if (data.z === undefined) this.fitToGameArea(scene.getViewportHeight());
      else this.z = data.z;
    }

    /** Merge only edited channels. Gameplay can override the others independently. */
    updateAuthoredData(
      scene: RuntimeScene,
      before: SceneCamera3DData,
      data: SceneCamera3DData
    ): boolean {
      let changed = false;
      if (
        before.fieldOfView !== data.fieldOfView ||
        before.nearPlane !== data.nearPlane ||
        before.farPlane !== data.farPlane ||
        before.orthographic !== data.orthographic
      ) {
        this.setProjection(data);
        changed = true;
      }
      if (poseFields.some((key) => before[key] !== data[key])) {
        if (before.x === undefined || data.x === undefined) {
          // Entering or leaving automatic framing replaces the complete pose.
          const zoom = this.zoom;
          this._setPose(scene, data);
          this.zoom = zoom;
        } else {
          // The list validator requires all six fields for an explicit pose.
          if (before.x !== data.x) this.x = data.x;
          if (before.y !== data.y) this.y = data.y!;
          if (before.z !== data.z) this.z = data.z!;
          if (before.rotationX !== data.rotationX)
            this.tilt.x = gdjs.toRad(data.rotationX!);
          if (before.rotationY !== data.rotationY)
            this.tilt.y = gdjs.toRad(data.rotationY!);
          if (before.rotationZ !== data.rotationZ)
            this.rotation = data.rotationZ!;
        }
        changed = true;
      }
      if (before.zoom !== data.zoom) {
        this.zoom = data.zoom ?? 1;
        changed = true;
      }
      if (before.orthographicExtent !== data.orthographicExtent) {
        this.extent = data.orthographicExtent ?? 0;
        changed = true;
      }
      return changed;
    }

    private setProjection(data: SceneCamera3DData) {
      this.fieldOfView = data.fieldOfView;
      this.nearPlane = data.nearPlane;
      this.farPlane = data.farPlane;
      if (!this.placed && !this.orthographic && data.orthographic)
        this.z = (data.nearPlane + data.farPlane) / 2;
      this.orthographic = data.orthographic;
    }

    fitToGameArea(height: number) {
      this.z = this.orthographic
        ? (this.nearPlane + this.farPlane) / 2
        : height / (2 * Math.tan(gdjs.toRad(this.fieldOfView) / 2));
      this.zoom = 1;
    }

    applyTo(
      camera: PIXI3D.Camera3D,
      scale: number,
      width: number,
      height: number
    ) {
      camera.mode = this.orthographic ? 'orthographic' : 'perspective';
      camera.fov = this.fieldOfView;
      camera.zoom = this.zoom;
      camera.near = Math.max(1e-6, this.nearPlane * scale);
      camera.far = Math.max(camera.near + 1e-6, this.farPlane * scale);
      camera.orthographicSize =
        ((this.extent || height) * (width / height) * scale) / 2;
      camera.position.set(this.x * scale, -this.y * scale, this.z * scale);
      gdjs.Pixi3DTools.setNodeRotationZYX(
        camera,
        this.tilt.x,
        this.tilt.y,
        -gdjs.toRad(this.rotation)
      );
    }
  }
}
