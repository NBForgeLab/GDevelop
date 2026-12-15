/*
 * GDevelop JS Platform
 * Copyright 2013-present Florian Rival (Florian.Rival@gmail.com). All rights reserved.
 * This project is released under the MIT License.
 */
namespace gdjs {
  const logger = new gdjs.Logger('LayerPixiRenderer');

  const MIN_CAMERA_NEAR_DISTANCE = 1e-6;

  type PlaneProjectionScratch = {
    camWorld: PIXI3D.Matrix4;
    view: PIXI3D.Matrix4;
    proj: PIXI3D.Matrix4;
    invViewProj: PIXI3D.Matrix4;
    rayDir: PIXI3D.Vector3;
    projPoint: PIXI3D.Vector3;
  };

  let planeProjectionScratch: PlaneProjectionScratch | null = null;

  const getPlaneProjectionScratch = (): PlaneProjectionScratch => {
    if (!planeProjectionScratch) {
      planeProjectionScratch = {
        camWorld: new PIXI3D.Matrix4(),
        view: new PIXI3D.Matrix4(),
        proj: new PIXI3D.Matrix4(),
        invViewProj: new PIXI3D.Matrix4(),
        rayDir: new PIXI3D.Vector3(),
        projPoint: new PIXI3D.Vector3(),
      };
    }
    return planeProjectionScratch;
  };

  const computeCameraMatrices = (
    camera: PIXI3D.Camera3D,
    aspect: number,
    camWorldOut: PIXI3D.Matrix4,
    invViewProjOut: PIXI3D.Matrix4,
    scratch: PlaneProjectionScratch
  ) => {
    camera.getGlobalTransform(camWorldOut);
    scratch.view.getInverse(camWorldOut);
    camera.computeProjection(aspect, scratch.proj);
    invViewProjOut.multiplyMatrices(scratch.proj, scratch.view);
    invViewProjOut.getInverse(invViewProjOut);
  };

  const projectNDCToZ0 = (
    camera: PIXI3D.Camera3D,
    aspect: number,
    nx: number,
    ny: number,
    out: PIXI3D.Vector3
  ): PIXI3D.Vector3 | null => {
    const scratch = getPlaneProjectionScratch();
    computeCameraMatrices(
      camera,
      aspect,
      scratch.camWorld,
      scratch.invViewProj,
      scratch
    );

    if (camera.mode === 'orthographic') {
      // Camera3D.computeProjection maps near -> nz = -1 and far -> nz = +1.
      out.set(nx, ny, -1).applyMatrix4(scratch.invViewProj);
      scratch.rayDir.set(0, 0, -1).transformDirection(scratch.camWorld);
      const dz = scratch.rayDir.z;
      if (Math.abs(dz) < 1e-8) return null;
      const t = -out.z / dz;
      const maxDist = Math.max(0, camera.far - camera.near);
      if (t < -1e-6 || t > maxDist + 1e-6) return null;
      const clampedT = Math.max(0, Math.min(maxDist, t));
      out.addScaledVector(scratch.rayDir, clampedT);
      out.z = 0;
      return out;
    }

    scratch.camWorld.extractPosition(out);
    const projZ = Number.isFinite(camera.far) ? 1 : 0.5;
    scratch.projPoint.set(nx, ny, projZ).applyMatrix4(scratch.invViewProj);
    scratch.rayDir.copyFrom(scratch.projPoint).subtract(out).normalize();
    const dz = scratch.rayDir.z;
    if (Math.abs(dz) < 1e-8) return null;
    const t = -out.z / dz;
    if (t <= 0) return null;
    out.addScaledVector(scratch.rayDir, t);
    out.z = 0;
    return out;
  };

  /**
   * The renderer for a gdjs.Layer using Pixi.js v8 and `@pixi/3d`.
   * @category Renderers > Layers
   */
  export class LayerPixiRenderer {
    /**
     * For non-lighting scene layers, wraps the screen-space content in an
     * untransformed container so `filterArea` stays in screen coordinates when
     * the 2D camera moves, zooms, or rotates. For lighting / custom-object
     * layers, aliases `_pixiContainer`.
     */
    private _layerContainer: PIXI.Container;
    private _pixiContainer: PIXI.Container;

    private _layer: gdjs.RuntimeLayer;
    private _runtimeGameRenderer: gdjs.RuntimeGameRenderer;

    /**
     * True for a layer of a scene, false for a layer inside a custom object
     * (only the former covers the whole screen).
     */
    private _isSceneLayer: boolean;

    /** For a lighting layer, the sprite used to display the render texture. */
    private _lightingSprite: PIXI.Sprite | null = null;
    private _isLightingLayer: boolean;
    private _clearColor: Array<integer>;

    /** The render texture used when rendering a lighting layer. */
    private _renderTexture: PIXI.RenderTexture | null = null;

    // Width, height and resolution are tracked when a render texture is used.
    private _oldWidth: float | null = null;
    private _oldHeight: float | null = null;
    private _oldResolution: float | null = null;

    // Spatial group references owned by the scene view:
    private _view3D: PIXI3D.View3D | null = null;
    private _scene3DContainer: PIXI3D.Container3D | null = null;
    private _world3DContainer: PIXI3D.Container3D | null = null;
    private get _rotation() {
      return this._layer.getRuntimeScene().camera3D.tilt;
    }
    private _basis: CameraBasis3D | null = null;
    private static matrix4: PIXI3D.Matrix4 | null = null;
    private static rayOrigin: PIXI3D.Vector3 | null = null;
    private static rayDirection: PIXI3D.Vector3 | null = null;

    /** @internal */
    static projectNDCToZ0(
      camera: PIXI3D.Camera3D,
      aspect: number,
      nx: number,
      ny: number,
      out: PIXI3D.Vector3 = new PIXI3D.Vector3()
    ): PIXI3D.Vector3 | null {
      return projectNDCToZ0(camera, aspect, nx, ny, out);
    }

    /**
     * @param layer The layer
     * @param runtimeInstanceContainerRenderer The scene renderer
     */
    constructor(
      layer: gdjs.RuntimeLayer,
      runtimeInstanceContainerRenderer: gdjs.RuntimeInstanceContainerRenderer,
      runtimeGameRenderer: gdjs.RuntimeGameRenderer
    ) {
      this._pixiContainer = new PIXI.Container();
      this._pixiContainer.sortableChildren = true;
      this._layer = layer;
      this._runtimeGameRenderer = runtimeGameRenderer;
      const instanceContainer = layer.getInstanceContainer();
      this._isSceneLayer = instanceContainer === instanceContainer.getScene();
      this._isLightingLayer = layer.isLightingLayer();

      const has3D =
        typeof PIXI3D !== 'undefined' &&
        this._isSceneLayer &&
        !this._isLightingLayer &&
        layer.getRenderingType() === gdjs.RuntimeLayerRenderingType.THREE_D;
      if (this._isSceneLayer && !this._isLightingLayer) {
        this._layerContainer = new PIXI.Container();
        if (!has3D) this._layerContainer.addChild(this._pixiContainer);
      } else {
        this._layerContainer = this._pixiContainer;
      }

      const parentRendererObject =
        runtimeInstanceContainerRenderer.getRendererObject();
      if (parentRendererObject && !has3D) {
        parentRendererObject.addChild(this._layerContainer);
      }
      this._layerContainer.filters = [];
      this._updateFilterArea();

      // Setup rendering for lighting or 3D rendering:
      const pixiRenderer = runtimeGameRenderer.getPIXIRenderer();
      if (this._isLightingLayer) {
        this._clearColor = layer.getClearColor();
        this._setupLightingRendering(
          pixiRenderer,
          runtimeInstanceContainerRenderer
        );
      } else {
        // Clear color is used as background color of transparent sprites.
        this._clearColor = [
          ...gdjs.hexNumberToRGBArray(
            this._layer.getRuntimeScene().getBackgroundColor()
          ),
          0,
        ];
        if (has3D) {
          this._setup3DRendering();
        } else if (!this._isSceneLayer && layer.getRenderingType() === gdjs.RuntimeLayerRenderingType.THREE_D) {
          this._setupCustomObjectLayer3D(runtimeInstanceContainerRenderer);
        }
      }
    }

    onCreated() {
      // The layer is now fully initialized. Adapt the 3D camera position
      // (which we could not do before in `_setup3DRendering`).
      this._update3DCameraAspectAndPosition();
    }

    onGameResolutionResized() {
      if (this._view3D) {
        this._view3D.setSize(
          Math.max(1, this._layer.getWidth()),
          Math.max(1, this._layer.getHeight())
        );
      }
      // Ensure the 3D camera aspect is updated:
      this._update3DCameraAspectAndPosition();

      this._updateFilterArea();
    }

    onSceneUnloaded() {
      this._layerContainer.removeFromParent();
      this._lightingSprite?.removeFromParent();
      if (this._view3D && this._world3DContainer) {
        this._layer.getRuntimeScene().getRenderer().releaseWorldGroup(this._world3DContainer);
        this._view3D = null;
        this._scene3DContainer = null;
        this._world3DContainer = null;
      }
      if (this._renderTexture) {
        this._renderTexture.destroy(true);
        this._renderTexture = null;
      }
    }

    destroy() {
      this.onSceneUnloaded();
    }

    /**
     * Tell PixiJS the area on which the effects (filters) of a scene layer must
     * be applied: the whole screen.
     */
    private _updateFilterArea() {
      if (!this._isSceneLayer) {
        // A layer of a custom object only covers the object: let PixiJS compute
        // the area from its content.
        return;
      }
      const pixiRenderer = this._runtimeGameRenderer.getPIXIRenderer();
      if (!pixiRenderer) {
        return;
      }
      const filterArea = this._layerContainer.filterArea;
      if (filterArea) {
        filterArea.x = 0;
        filterArea.y = 0;
        filterArea.width = pixiRenderer.screen.width;
        filterArea.height = pixiRenderer.screen.height;
      } else {
        this._layerContainer.filterArea = new PIXI.Rectangle(
          0,
          0,
          pixiRenderer.screen.width,
          pixiRenderer.screen.height
        );
      }
    }

    private _update3DCameraAspectAndPosition() {
      const camera = this.getCamera3D();
      if (!camera) {
        return;
      }
      this.updatePosition();
    }

    getRendererObject(): PIXI.Container {
      return this._layerContainer;
    }

    getView3D(): PIXI3D.View3D | null {
      return this._view3D;
    }

    getCamera3D(): PIXI3D.Camera3D | null {
      return this._view3D ? this._view3D.camera : null;
    }

    get3DRendererObject(): PIXI3D.Container3D | null {
      return this._world3DContainer;
    }


    /**
     * The sprite displaying the lighting render texture for a lighting layer.
     */
    getLightingSprite(): PIXI.Sprite | null {
      return this._lightingSprite;
    }

    private _setupCustomObjectLayer3D(
      runtimeInstanceContainerRenderer: gdjs.RuntimeInstanceContainerRenderer
    ): void {
      if (typeof PIXI3D === 'undefined') {
        return;
      }
      const parent3D = runtimeInstanceContainerRenderer.get3DRendererObject();
      if (!parent3D) {
        return;
      }
      if (!this._world3DContainer) {
        this._world3DContainer = new PIXI3D.Container3D();
        parent3D.addChild(this._world3DContainer);
      }
    }

    /**
     * Create `@pixi/3d` `View3D` and 3D world container for a scene layer.
     */
    private _setup3DRendering(): void {
      const world = this._layer.getRuntimeScene().getRenderer().acquireWorld(this._layer);
      this._view3D = world.view;
      this._basis = world.basis;
      this._scene3DContainer = world.root;
      this._world3DContainer = world.addGroup();
    }

    setCamera3DNearPlaneDistance(distance: number) {
      const camera = this.getCamera3D();
      if (!camera || !Number.isFinite(distance)) return;

      const inverseWorldScale = this._layer
        .getRuntimeScene()
        .getRenderer3DInverseWorldScale();
      const maxNear = Math.max(
        MIN_CAMERA_NEAR_DISTANCE,
        camera.far - MIN_CAMERA_NEAR_DISTANCE
      );
      camera.near = Math.min(
        Math.max(distance * inverseWorldScale, MIN_CAMERA_NEAR_DISTANCE),
        maxNear
      );
      if (camera.far < camera.near + MIN_CAMERA_NEAR_DISTANCE) {
        camera.far = camera.near + MIN_CAMERA_NEAR_DISTANCE;
      }
      const state = this._layer.getRuntimeScene().camera3D;
      state.nearPlane = camera.near / inverseWorldScale;
      state.farPlane = camera.far / inverseWorldScale;
      this.updatePosition();
    }

    getCamera3DNearPlaneDistance(): float {
      const camera = this.getCamera3D();
      if (!camera) return 0;
      const worldScale = this._layer
        .getRuntimeScene()
        .getRenderer3DWorldScale();
      return camera.near * worldScale;
    }

    setCamera3DFarPlaneDistance(distance: number) {
      const camera = this.getCamera3D();
      if (!camera || !Number.isFinite(distance)) return;
      const inverseWorldScale = this._layer
        .getRuntimeScene()
        .getRenderer3DInverseWorldScale();
      camera.near = Math.max(camera.near, MIN_CAMERA_NEAR_DISTANCE);
      camera.far = Math.max(
        distance * inverseWorldScale,
        camera.near + MIN_CAMERA_NEAR_DISTANCE
      );
      this._layer.getRuntimeScene().camera3D.farPlane = camera.far / inverseWorldScale;
      this.updatePosition();
    }

    getCamera3DFarPlaneDistance(): float {
      const camera = this.getCamera3D();
      if (!camera) return 0;
      const worldScale = this._layer
        .getRuntimeScene()
        .getRenderer3DWorldScale();
      return camera.far * worldScale;
    }

    setCamera3DFieldOfView(angle: number) {
      const camera = this.getCamera3D();
      if (!camera || camera.mode === 'orthographic' || !Number.isFinite(angle)) return;

      this._layer.getRuntimeScene().camera3D.fieldOfView = Math.min(Math.max(angle, 0.01), 179.99);
      this.updatePosition();
    }

    getCamera3DFieldOfView(): float {
      const camera = this.getCamera3D();
      if (!camera) return 0;
      return camera.mode === 'orthographic' ? 0 : camera.fov;
    }

    private _applyWorldScale(): void {
      if (!this._scene3DContainer || !this._view3D) {
        return;
      }
      const inverseWorldScale = this._layer
        .getRuntimeScene()
        .getRenderer3DInverseWorldScale();
      // Mirror on Y to match Pixi's top-down 2D Y axis.
      this._scene3DContainer.scale.set(
        inverseWorldScale,
        -inverseWorldScale,
        inverseWorldScale
      );
    }

    updateWorldScale(): void {
      if (!this._scene3DContainer || !this._view3D) {
        return;
      }
      this._applyWorldScale();
      this.updatePosition();
    }

    updatePosition(): void {
      const instanceContainer = this._layer.getInstanceContainer();
      const runtimeGame = instanceContainer.getGame();
      const inverseWorldScale = this._layer
        .getRuntimeScene()
        .getRenderer3DInverseWorldScale();
      const angle = -gdjs.toRad(this._layer.getCameraRotation());
      const angleCosValue = Math.cos(angle);
      const angleSinValue = Math.sin(angle);

      const camera = this.getCamera3D();
      if (camera) {
        this._layer.getRuntimeScene().camera3D.applyTo(
          camera, inverseWorldScale,
          Math.max(1, this._layer.getWidth()), Math.max(1, this._layer.getHeight())
        );
        return;
      }
      const effectivePixiZoom = this._layer.getCameraZoom();
      this._pixiContainer.rotation = angle;
      this._pixiContainer.scale.x = effectivePixiZoom;
      this._pixiContainer.scale.y = effectivePixiZoom;
      const centerX =
        this._layer.getCameraX() * effectivePixiZoom * angleCosValue -
        this._layer.getCameraY() * effectivePixiZoom * angleSinValue;
      const centerY =
        this._layer.getCameraX() * effectivePixiZoom * angleSinValue +
        this._layer.getCameraY() * effectivePixiZoom * angleCosValue;
      this._pixiContainer.position.x =
        instanceContainer.getViewportOriginX() - centerX;
      this._pixiContainer.position.y =
        instanceContainer.getViewportOriginY() - centerY;

      if (
        runtimeGame.getPixelsRounding() &&
        (angleCosValue === 0 || angleSinValue === 0) &&
        Number.isInteger(effectivePixiZoom)
      ) {
        this._pixiContainer.position.x = Math.round(
          this._pixiContainer.position.x
        );
        this._pixiContainer.position.y = Math.round(
          this._pixiContainer.position.y
        );
      }
    }

    updateResolution() {
      if (this._view3D) {
        this._view3D.setSize(
          Math.max(1, this._layer.getWidth()),
          Math.max(1, this._layer.getHeight())
        );
      }
      this._update3DCameraAspectAndPosition();
    }

    isCameraRotatedIn3D() {
      return (
        !!this._view3D &&
        (this._rotation.x !== 0 || this._rotation.y !== 0)
      );
    }

    getCameraRotationY(): number {
      return this._view3D ? gdjs.toDegrees(this._rotation.y) : 0;
    }

    setCameraRotationY(rotationY: float): void {
      if (!this._view3D) {
        return;
      }
      this._rotation.y = gdjs.toRad(rotationY);
      this.invalidateRotation();
      this.updatePosition();
    }

    getCameraRotationX(): number {
      return this._view3D ? gdjs.toDegrees(this._rotation.x) : 0;
    }

    setCameraRotationX(rotationX: float): void {
      if (!this._view3D) {
        return;
      }
      this._rotation.x = gdjs.toRad(rotationX);
      this.invalidateRotation();
      this.updatePosition();
    }

    invalidateRotation(): void {
      if (this._basis) {
        this._basis.isDirty = true;
      }
    }

    getCameraForwardX(): number {
      return this.getBasis().forwardX;
    }

    getCameraForwardY(): number {
      return this.getBasis().forwardY;
    }

    getCameraForwardZ(): number {
      return this.getBasis().forwardZ;
    }

    getCameraUpX(): number {
      return this.getBasis().upX;
    }

    getCameraUpY(): number {
      return this.getBasis().upY;
    }

    getCameraUpZ(): number {
      return this.getBasis().upZ;
    }

    getCameraRightX(): number {
      return this.getBasis().rightX;
    }

    getCameraRightY(): number {
      return this.getBasis().rightY;
    }

    getCameraRightZ(): number {
      return this.getBasis().rightZ;
    }

    private getBasis(): CameraBasis3D {
      if (!this._basis) {
        this._basis = new CameraBasis3D();
      }
      if (!this._basis.isDirty || !this._view3D) {
        return this._basis;
      }

      if (!gdjs.LayerPixiRenderer.matrix4) {
        gdjs.LayerPixiRenderer.matrix4 = new PIXI3D.Matrix4();
      }
      const matrix4 = gdjs.LayerPixiRenderer.matrix4;
      const rotationMatrix = gdjs.Pixi3DTools.makeRotationMatrixFromEulerZYX(
        this._rotation.x,
        this._rotation.y,
        -gdjs.toRad(this._layer.getCameraRotation()),
        matrix4
      );
      const elements = rotationMatrix.elements;

      this._basis.forwardX = -elements[8];
      this._basis.forwardY = elements[9];
      this._basis.forwardZ = -elements[10];

      this._basis.rightX = elements[0];
      this._basis.rightY = -elements[1];
      this._basis.rightZ = elements[2];

      this._basis.upX = elements[4];
      this._basis.upY = -elements[5];
      this._basis.upZ = elements[6];

      this._basis.isDirty = false;
      return this._basis;
    }

    projectScenePoint(x: number, y: number, z: number, result: FloatPoint): FloatPoint {
      const camera = this.getCamera3D();
      if (!camera) throw new Error('Projection requires a spatial camera.');
      const width = Math.max(1, this._layer.getWidth());
      const height = Math.max(1, this._layer.getHeight());
      const scale = this._layer.getRuntimeScene().getRenderer3DInverseWorldScale();
      const { view, camWorld, proj, projPoint } = getPlaneProjectionScratch();
      view.getInverse(camera.getGlobalTransform(camWorld));
      camera.computeProjection(width / height, proj);
      projPoint.set(x * scale, -y * scale, z * scale).applyMatrix4(view).applyMatrix4(proj);
      result[0] = (projPoint.x + 1) * width / 2;
      result[1] = (1 - projPoint.y) * height / 2;
      return result;
    }

    transformTo3DWorld(
      screenX: float,
      screenY: float,
      worldZ: float,
      _cameraId: integer,
      result: FloatPoint
    ): FloatPoint {
      const camera = this.getCamera3D();
      if (!camera) {
        result[0] = 0;
        result[1] = 0;
        return result;
      }
      const width = this._layer.getWidth();
      const height = this._layer.getHeight();
      if (width <= 0 || height <= 0) {
        result[0] = 0;
        result[1] = 0;
        return result;
      }

      const normalizedX = (screenX / width) * 2 - 1;
      const normalizedY = -(screenY / height) * 2 + 1;
      const aspect = width / height;

      if (!gdjs.LayerPixiRenderer.matrix4) {
        gdjs.LayerPixiRenderer.matrix4 = new PIXI3D.Matrix4();
      }
      if (!gdjs.LayerPixiRenderer.rayOrigin) {
        gdjs.LayerPixiRenderer.rayOrigin = new PIXI3D.Vector3();
      }
      if (!gdjs.LayerPixiRenderer.rayDirection) {
        gdjs.LayerPixiRenderer.rayDirection = new PIXI3D.Vector3();
      }

      const matrix4 = gdjs.LayerPixiRenderer.matrix4;
      const origin = gdjs.LayerPixiRenderer.rayOrigin;
      const direction = gdjs.LayerPixiRenderer.rayDirection;

      const rotMatrix = gdjs.Pixi3DTools.makeRotationMatrixFromEulerZYX(
        this._rotation.x,
        this._rotation.y,
        -gdjs.toRad(this._layer.getCameraRotation()),
        matrix4
      );
      const elements = rotMatrix.elements;

      if (camera.mode === 'orthographic') {
        const halfWidth = camera.orthographicSize / (camera.zoom || 1);
        const halfHeight = halfWidth / aspect;
        const lx = normalizedX * halfWidth;
        const ly = normalizedY * halfHeight;
        origin.set(
          camera.position.x + elements[0] * lx + elements[4] * ly,
          camera.position.y + elements[1] * lx + elements[5] * ly,
          camera.position.z + elements[2] * lx + elements[6] * ly
        );
        direction.set(-elements[8], -elements[9], -elements[10]);
      } else {
        const tanHalfY =
          Math.tan(gdjs.toRad(camera.fov) * 0.5) / (camera.zoom || 1);
        const tanHalfX = tanHalfY * aspect;
        const lx = normalizedX * tanHalfX;
        const ly = normalizedY * tanHalfY;
        const lz = -1;
        direction
          .set(
            elements[0] * lx + elements[4] * ly + elements[8] * lz,
            elements[1] * lx + elements[5] * ly + elements[9] * lz,
            elements[2] * lx + elements[6] * ly + elements[10] * lz
          )
          .normalize();
        origin.copyFrom(camera.position);
      }

      const runtimeScene = this._layer.getRuntimeScene();
      const worldZIn3D = worldZ * runtimeScene.getRenderer3DInverseWorldScale();
      const distance = (worldZIn3D - origin.z) / direction.z;
      const hitX = origin.x + distance * direction.x;
      const hitY = origin.y + distance * direction.y;

      if (!Number.isFinite(hitX) || !Number.isFinite(hitY)) {
        result[0] = 0;
        result[1] = 0;
        return result;
      }

      const worldScale = runtimeScene.getRenderer3DWorldScale();
      result[0] = hitX * worldScale;
      result[1] = -hitY * worldScale;
      return result;
    }

    updateVisibility(visible: boolean): void {
      this._layerContainer.visible = !!visible;
      if (this._lightingSprite) this._lightingSprite.visible = !!visible;
      if (this._world3DContainer) {
        this._world3DContainer.visible = !!visible;
      }
    }

    hasActive3DRendering(): boolean {
      if (!this._view3D) {
        return false;
      }
      const isInGameEdition = this._layer
        .getInstanceContainer()
        .getGame()
        .isInGameEdition();
      return (
        isInGameEdition ||
        this.has3DObjects() ||
        this._view3D.background !== null
      );
    }

    /**
     * Add a child to the pixi container associated to the layer.
     */
    addRendererObject(pixiChild: RendererObjectInterface, zOrder: float): void {
      const child = pixiChild as PIXI.Container;
      child.zIndex = zOrder;
      this._pixiContainer.addChild(child);
    }

    changeRendererObjectZOrder(
      pixiChild: RendererObjectInterface,
      newZOrder: float
    ): void {
      const child = pixiChild as PIXI.Container;
      child.zIndex = newZOrder;
    }

    removeRendererObject(child: RendererObjectInterface): void {
      this._pixiContainer.removeChild(child as PIXI.Container);
    }

    has3DObjects(): boolean {
      return (
        !!this._world3DContainer && this._world3DContainer.children.length > 0
      );
    }

    has2DObjects(): boolean {
      return this._pixiContainer.children.length > 0;
    }

    add3DRendererObject(object: PIXI3D.Container3D): void {
      if (!this._world3DContainer) return;

      this._world3DContainer.addChild(object);
    }

    remove3DRendererObject(object: PIXI3D.Container3D): void {
      if (!this._world3DContainer) return;

      this._world3DContainer.removeChild(object);
    }

    updateClearColor(): void {
      this._clearColor = this._layer.getClearColor();
    }

    /** Allocate the screen-sized light buffer once. */
    private _createPixiRenderTexture(pixiRenderer: PIXI.Renderer | null): void {
      if (!pixiRenderer || pixiRenderer.type !== PIXI.RendererType.WEBGL) {
        return;
      }
      if (this._renderTexture) {
        logger.error(
          'Tried to create a PixiJS RenderTexture for a layer that already has one.'
        );
        return;
      }

      const width = Math.max(1, pixiRenderer.screen.width);
      const height = Math.max(1, pixiRenderer.screen.height);
      this._oldWidth = width;
      this._oldHeight = height;
      const resolution = pixiRenderer.resolution;
      this._oldResolution = resolution;
      this._renderTexture = PIXI.RenderTexture.create({
        width,
        height,
        resolution,
        scaleMode: 'linear',
        dynamic: true,
      });
      logger.info(`RenderTexture created for layer ${this._layer.getName()}.`);
    }

    /** Render 2D lights before compositing their multiply sprite. */
    renderOnPixiRenderTexture(pixiRenderer: PIXI.Renderer) {
      if (!this._renderTexture) {
        return;
      }
      const targetWidth = pixiRenderer.screen.width || 100;
      const targetHeight = pixiRenderer.screen.height || 100;
      const resolution = pixiRenderer.resolution;
      if (
        this._oldWidth !== targetWidth ||
        this._oldHeight !== targetHeight ||
        this._oldResolution !== resolution
      ) {
        this._renderTexture.resize(targetWidth, targetHeight, resolution);
        this._oldWidth = targetWidth;
        this._oldHeight = targetHeight;
        this._oldResolution = resolution;
      }

      this._clearColor[3] = 1;
      pixiRenderer.render({
        container: this._pixiContainer,
        target: this._renderTexture,
        clear: true,
        clearColor: this._clearColor,
      });
    }

    /**
     * Enable the use of a PIXI.RenderTexture to render a lighting layer with
     * MULTIPLY blend mode.
     */
    private _setupLightingRendering(
      pixiRenderer: PIXI.Renderer | null,
      runtimeInstanceContainerRenderer: gdjs.RuntimeInstanceContainerRenderer
    ): void {
      this._createPixiRenderTexture(pixiRenderer);
      if (!this._renderTexture) {
        return;
      }

      this._lightingSprite = new PIXI.Sprite(this._renderTexture);
      this._lightingSprite.blendMode = 'multiply';
      const parentPixiContainer =
        runtimeInstanceContainerRenderer.getRendererObject();
      if (parentPixiContainer) {
        const index = parentPixiContainer.getChildIndex(this._pixiContainer);
        parentPixiContainer.addChildAt(this._lightingSprite, index);
        parentPixiContainer.removeChild(this._pixiContainer);
      }
    }
  }

  export class CameraBasis3D {
    isDirty = true;
    forwardX: float = 0;
    forwardY: float = 0;
    forwardZ: float = 0;
    upX: float = 0;
    upY: float = 0;
    upZ: float = 0;
    rightX: float = 0;
    rightY: float = 0;
    rightZ: float = 0;
  }

  //Register the class to let the engine use it.
  /**
   * @category Renderers > Layers
   */
  export type LayerRenderer = gdjs.LayerPixiRenderer;
  /**
   * @category Renderers > Layers
   */
  export const LayerRenderer = gdjs.LayerPixiRenderer;
}
