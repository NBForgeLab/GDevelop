/*
 * GDevelop JS Platform
 * Copyright 2013-present Florian Rival (Florian.Rival@gmail.com). All rights reserved.
 * This project is released under the MIT License.
 */
namespace gdjs {
  const logger = new gdjs.Logger('LayerPixiRenderer');

  type PostProcessingPass = {
    pass: PIXI3D.Pass3D;
    effectName: string;
  };

  const FRUSTUM_EDGES: Array<[number, number]> = [
    // near plane edges
    [0, 1],
    [1, 2],
    [2, 3],
    [3, 0],
    // far plane edges
    [4, 5],
    [5, 6],
    [6, 7],
    [7, 4],
    // near<->far connections
    [0, 4],
    [1, 5],
    [2, 6],
    [3, 7],
  ];

  // Normalized Device Coordinates corners for near (-1) and far (+1) planes.
  const NDC_CORNERS: Array<[number, number, number]> = [
    // near
    [-1, -1, -1],
    [+1, -1, -1],
    [+1, +1, -1],
    [-1, +1, -1],
    // far
    [-1, -1, +1],
    [+1, -1, +1],
    [+1, +1, +1],
    [-1, +1, +1],
  ];

  const sortConvexPolygon = (points: PIXI3D.Vector3[]): PIXI3D.Vector3[] => {
    if (points.length <= 2) return points;
    const cx = points.reduce((s, p) => s + p.x, 0) / points.length;
    const cy = points.reduce((s, p) => s + p.y, 0) / points.length;
    return points
      .map((p) => ({ p, a: Math.atan2(p.y - cy, p.x - cx) }))
      .sort((u, v) => u.a - v.a)
      .map((u) => u.p);
  };

  const intersectSegmentWithZ0 = (
    a: PIXI3D.Vector3,
    b: PIXI3D.Vector3,
    eps = 1e-9
  ): PIXI3D.Vector3 | null => {
    const az = a.z;
    const bz = b.z;
    const dz = bz - az;
    if (Math.abs(dz) < eps) {
      return null;
    }
    const t = -az / dz;
    if (t < -eps || t > 1 + eps) {
      return null;
    }
    return new PIXI3D.Vector3(
      a.x + t * (b.x - a.x),
      a.y + t * (b.y - a.y),
      0
    );
  };

  const dedupPoints = (
    points: PIXI3D.Vector3[],
    eps = 1e-6
  ): PIXI3D.Vector3[] => {
    const out: PIXI3D.Vector3[] = [];
    for (const p of points) {
      const exists = out.some(
        (q) => Math.abs(p.x - q.x) < eps && Math.abs(p.y - q.y) < eps
      );
      if (!exists) out.push(p);
    }
    return out;
  };

  const computeCameraMatrices = (
    camera: PIXI3D.Camera3D,
    aspect: number,
    camWorldOut: PIXI3D.Matrix4,
    invViewProjOut: PIXI3D.Matrix4
  ) => {
    camera.getGlobalTransform(camWorldOut);
    const view = new PIXI3D.Matrix4().getInverse(camWorldOut);
    const proj = camera.computeProjection(aspect, new PIXI3D.Matrix4());
    invViewProjOut.multiplyMatrices(proj, view);
    invViewProjOut.getInverse(invViewProjOut);
  };

  const clipFrustumAgainstZ0 = (
    camera: PIXI3D.Camera3D,
    aspect: number
  ): PIXI3D.Vector3[] => {
    const camWorld = new PIXI3D.Matrix4();
    const invViewProj = new PIXI3D.Matrix4();
    computeCameraMatrices(camera, aspect, camWorld, invViewProj);

    const corners = NDC_CORNERS.map(([nx, ny, nz]) =>
      new PIXI3D.Vector3(nx, ny, nz).applyMatrix4(invViewProj)
    );
    const hits: PIXI3D.Vector3[] = [];
    for (const v of corners) {
      if (Math.abs(v.z) < 1e-9) {
        hits.push(new PIXI3D.Vector3(v.x, v.y, 0));
      }
    }
    for (const [i, j] of FRUSTUM_EDGES) {
      const p = intersectSegmentWithZ0(corners[i], corners[j]);
      if (p) hits.push(p);
    }
    const unique = dedupPoints(hits);
    if (unique.length < 3) return [];
    return sortConvexPolygon(unique);
  };

  const projectNDCToZ0 = (
    camera: PIXI3D.Camera3D,
    aspect: number,
    nx: number,
    ny: number
  ): PIXI3D.Vector3 | null => {
    const camWorld = new PIXI3D.Matrix4();
    const invViewProj = new PIXI3D.Matrix4();
    computeCameraMatrices(camera, aspect, camWorld, invViewProj);

    const origin = new PIXI3D.Vector3();
    const dir = new PIXI3D.Vector3();
    if (camera.mode === 'orthographic') {
      origin.set(nx, ny, 0).applyMatrix4(invViewProj);
      dir.set(0, 0, -1).transformDirection(camWorld);
    } else {
      camWorld.extractPosition(origin);
      const p = new PIXI3D.Vector3(nx, ny, 0.5).applyMatrix4(invViewProj);
      dir.copyFrom(p).subtract(origin).normalize();
    }

    const dz = dir.z;
    if (Math.abs(dz) < 1e-8) return null;
    const t = -origin.z / dz;
    if (t <= 0) return null;

    origin.addScaledVector(dir, t).z = 0;
    return origin;
  };

  /**
   * The renderer for a gdjs.Layer using Pixi.js v8 and `@pixi/3d`.
   * @category Renderers > Layers
   */
  export class LayerPixiRenderer {
    /**
     * For non-lighting scene layers, wraps `[_view3D?, _pixiContainer]` in an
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

    // For a 3D (or 2D+3D) layer:
    private _view3D: PIXI3D.View3D | null = null;
    private _scene3DContainer: PIXI3D.Container3D | null = null;
    private _world3DContainer: PIXI3D.Container3D | null = null;
    private _planeGeometry3D: PIXI3D.PlaneGeometry | null = null;
    private _planeMaterial3D: PIXI3D.FlatMaterial | null = null;
    private _planeMesh3D: PIXI3D.Mesh3D | null = null;
    private _is2DRenderingPlaneShown: boolean = true;
    private _is2DPlaneInView: boolean = true;
    private _isUsing2DPlane: boolean = false;
    private _postProcessingPasses: PostProcessingPass[] = [];
    private _cameraRotationX: float = 0;
    private _cameraRotationY: float = 0;
    private _2DPlaneMaxDrawingDistance: float = 5000;
    private _2DPlaneClampFreeTiltDeg: float = 0.1;
    private _2DPlaneClampHardTiltDeg: float = 6;
    private _2DPlaneClampRampPower: float = 1.5;
    private _basis: Basis | null = null;
    private static matrix4: PIXI3D.Matrix4 | null = null;
    private static rayOrigin: PIXI3D.Vector3 | null = null;
    private static rayDirection: PIXI3D.Vector3 | null = null;

    /**
     * Pixi doesn't sort children with zIndex == 0.
     */
    private static readonly zeroZOrderForPixi = Math.pow(2, -24);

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
        (layer.getRenderingType() === gdjs.RuntimeLayerRenderingType.THREE_D ||
          layer.getRenderingType() ===
            gdjs.RuntimeLayerRenderingType.TWO_D_PLUS_THREE_D);

      if (this._isSceneLayer && !this._isLightingLayer) {
        this._layerContainer = new PIXI.Container();
        this._layerContainer.addChild(this._pixiContainer);
      } else {
        this._layerContainer = this._pixiContainer;
      }

      const parentRendererObject =
        runtimeInstanceContainerRenderer.getRendererObject();
      if (parentRendererObject) {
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
          this._setup3DRendering(runtimeInstanceContainerRenderer);
        } else if (!this._isSceneLayer) {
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
      if (this._renderTexture) {
        this._renderTexture.destroy(true);
        this._renderTexture = null;
      }
      if (this._planeMesh3D) {
        this._planeMesh3D.destroy({
          geometry: true,
          material: true,
          texture: false,
        });
        this._planeMesh3D = null;
        this._planeGeometry3D = null;
        this._planeMaterial3D = null;
      } else {
        if (this._planeGeometry3D) {
          this._planeGeometry3D.destroy(true);
          this._planeGeometry3D = null;
        }
        if (this._planeMaterial3D) {
          this._planeMaterial3D.destroy();
          this._planeMaterial3D = null;
        }
      }
      if (this._view3D) {
        this._view3D.destroy({ children: true });
        this._view3D = null;
        this._scene3DContainer = null;
        this._world3DContainer = null;
        this._postProcessingPasses = [];
      }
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
      if (camera.mode === 'orthographic') {
        const inverseWorldScale = this._layer
          .getRuntimeScene()
          .getScene()
          .getRenderer3DInverseWorldScale();
        const width = this._layer.getWidth() * inverseWorldScale;
        camera.orthographicSize = width / 2;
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
     * Add a post-processing pass applied after the 3D scene renders.
     * Passes are ordered according to the layer's effect order.
     */
    addPostProcessingPass(pass: PIXI3D.Pass3D, effectName: string) {
      if (!this._view3D) {
        return;
      }
      if (
        this._postProcessingPasses.some(
          (postProcessingPass) => postProcessingPass.pass === pass
        )
      ) {
        this.updatePostProcessingPassesOrder();
        return;
      }
      this._postProcessingPasses.push({ pass, effectName });
      this.updatePostProcessingPassesOrder();
    }

    removePostProcessingPass(pass: PIXI3D.Pass3D) {
      this._postProcessingPasses = this._postProcessingPasses.filter(
        (postProcessingPass) => postProcessingPass.pass !== pass
      );
      this.updatePostProcessingPassesOrder();
    }

    /**
     * Sort and sync post-processing passes with the layer's effect order.
     */
    updatePostProcessingPassesOrder() {
      if (!this._view3D) {
        return;
      }
      const effectNames = Object.keys(this._layer.getRendererEffects());
      this._postProcessingPasses.sort(
        (a, b) =>
          effectNames.indexOf(a.effectName) - effectNames.indexOf(b.effectName)
      );
      // Assigning a fresh array triggers View3D's render-graph rebuild.
      this._view3D.passes = this._postProcessingPasses.map(({ pass }) => pass);
    }

    hasPostProcessingPass(): boolean {
      return this._postProcessingPasses.some(({ pass }) => pass.enabled);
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
    private _setup3DRendering(
      runtimeInstanceContainerRenderer: gdjs.RuntimeInstanceContainerRenderer
    ): void {
      if (typeof PIXI3D === 'undefined' || !(this._layer instanceof gdjs.Layer)) {
        return;
      }
      if (this._view3D || this._world3DContainer) {
        throw new Error(
          'Tried to setup 3D rendering for a layer that is already set up.'
        );
      }

      const layerWidth = Math.max(1, this._layer.getWidth());
      const layerHeight = Math.max(1, this._layer.getHeight());
      const isOrtho =
        this._layer.getCameraType() ===
        gdjs.RuntimeLayerCameraType.ORTHOGRAPHIC;

      const camera = new PIXI3D.Camera3D({
        mode: isOrtho ? 'orthographic' : 'perspective',
        fov: this._layer.getInitialCamera3DFieldOfView(),
        orthographicSize:
          (layerWidth *
            this._layer
              .getRuntimeScene()
              .getScene()
              .getRenderer3DInverseWorldScale()) /
          2,
      });

      this._view3D = new PIXI3D.View3D({
        width: layerWidth,
        height: layerHeight,
        camera,
        autoResize: false,
        toneMapping: 'none',
        exposure: 1,
      });

      this._scene3DContainer = new PIXI3D.Container3D();
      this._world3DContainer = new PIXI3D.Container3D();
      this._scene3DContainer.addChild(this._world3DContainer);
      this._view3D.root.addChild(this._scene3DContainer);

      // Layer order: 3D view behind 2D Pixi content on this layer.
      this._layerContainer.addChildAt(this._view3D, 0);

      if (
        this._layer.getRenderingType() ===
        gdjs.RuntimeLayerRenderingType.TWO_D_PLUS_THREE_D
      ) {
        this.set2DPlaneMaxDrawingDistance(
          this._layer.getInitialCamera2DPlaneMaxDrawingDistance()
        );

        const pixiRenderer = this._runtimeGameRenderer.getPIXIRenderer();
        this._createPixiRenderTexture(pixiRenderer);

        this._planeGeometry3D = new PIXI3D.PlaneGeometry({
          width: 1,
          height: 1,
          flipV: false,
        });
        this._planeMaterial3D = new PIXI3D.FlatMaterial({
          baseColorTexture: this._renderTexture || PIXI.Texture.EMPTY,
          alphaMode: 'blend',
          fog: false,
          doubleSided: true,
        });
        (
          this._planeMaterial3D as { _skipsToneCurve?: boolean }
        )._skipsToneCurve = true;
        this._planeMesh3D = new PIXI3D.Mesh3D({
          geometry: this._planeGeometry3D,
          material: this._planeMaterial3D,
          castShadow: false,
          receiveShadow: false,
        });
        this._planeMesh3D.visible = false;
        this._scene3DContainer.addChild(this._planeMesh3D);
      }

      this.updateWorldScale();
    }

    setCamera3DNearPlaneDistance(distance: number) {
      const camera = this.getCamera3D();
      if (!camera) return;

      const inverseWorldScale = this._layer
        .getRuntimeScene()
        .getRenderer3DInverseWorldScale();
      camera.near = Math.min(
        Math.max(distance * inverseWorldScale, 0.000001),
        camera.far
      );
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
      if (!camera) return;
      const inverseWorldScale = this._layer
        .getRuntimeScene()
        .getRenderer3DInverseWorldScale();
      camera.far = Math.max(distance * inverseWorldScale, camera.near);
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
      if (!camera || camera.mode === 'orthographic') return;

      camera.fov = Math.min(Math.max(angle, 0.01), 179.99);
      this.updatePosition();
    }

    getCamera3DFieldOfView(): float {
      const camera = this.getCamera3D();
      if (!camera) return 0;
      return camera.mode === 'orthographic' ? 0 : camera.fov;
    }

    get2DPlaneMesh3D(): PIXI3D.Mesh3D | null {
      return this._planeMesh3D;
    }

    shouldRender2DOn3DPlane(): boolean {
      return !!(this._planeMesh3D && this.hasActive3DRendering());
    }

    show2DRenderingPlane(enable: boolean) {
      this._is2DRenderingPlaneShown = !!enable;
      if (!this._planeMesh3D) return;
      this._planeMesh3D.visible =
        this.shouldRender2DOn3DPlane() &&
        this._is2DPlaneInView &&
        this._is2DRenderingPlaneShown &&
        this.has2DObjects();
    }

    set2DPlaneMaxDrawingDistance(h: float) {
      this._2DPlaneMaxDrawingDistance = Math.max(0, h);
      this.updatePosition();
    }

    get2DPlaneMaxDrawingDistance(): float {
      return this._2DPlaneMaxDrawingDistance;
    }

    set2DPlaneClampFreeTiltDegrees(d: number) {
      this._2DPlaneClampFreeTiltDeg = Math.max(0, d);
      this.updatePosition();
    }

    set2DPlaneClampHardTiltDegrees(d: number) {
      this._2DPlaneClampHardTiltDeg = Math.max(0, d);
      this.updatePosition();
    }

    set2DPlaneClampRampPower(p: number) {
      this._2DPlaneClampRampPower = Math.max(0.1, p);
      this.updatePosition();
    }

    private _get2DPlaneSize(): [number, number] {
      const camera = this.getCamera3D();
      if (!camera) return [0, 0];
      const layerHeight = Math.max(1, this._layer.getHeight());
      const layerWidth = Math.max(1, this._layer.getWidth());
      const targetAspect = layerWidth / layerHeight;

      const poly = clipFrustumAgainstZ0(camera, targetAspect);
      if (poly.length === 0) {
        return [0, 0];
      }

      let minX = Infinity;
      let maxX = -Infinity;
      let minY = Infinity;
      let maxY = -Infinity;
      for (const p of poly) {
        if (p.x < minX) minX = p.x;
        if (p.x > maxX) maxX = p.x;
        if (p.y < minY) minY = p.y;
        if (p.y > maxY) maxY = p.y;
      }
      let boxW = Math.max(1e-8, maxX - minX);
      let boxH = Math.max(1e-8, maxY - minY);

      const boxAspect = boxW / boxH;
      if (boxAspect < targetAspect) {
        boxW = targetAspect * boxH;
      } else {
        boxH = boxW / targetAspect;
      }

      const camWorld = camera.getGlobalTransform(new PIXI3D.Matrix4());
      const forward = new PIXI3D.Vector3(0, 0, -1).transformDirection(camWorld);

      const freeCos = Math.cos(gdjs.toRad(this._2DPlaneClampFreeTiltDeg));
      const hardCos = Math.cos(gdjs.toRad(this._2DPlaneClampHardTiltDeg));
      const tiltCos = Math.abs(forward.z);

      let w = 0;
      if (tiltCos <= hardCos) w = 1;
      else if (tiltCos >= freeCos) w = 0;
      else w = (freeCos - tiltCos) / (freeCos - hardCos);

      w = Math.pow(w, this._2DPlaneClampRampPower);

      const BIG = 1e12;
      const denom = Math.max(w, 1e-6);
      const maxDrawingDistance =
        this._2DPlaneMaxDrawingDistance *
        this._layer.getRuntimeScene().getRenderer3DInverseWorldScale();
      const effectiveMaxH = Math.min(BIG, maxDrawingDistance / denom);

      if (effectiveMaxH < BIG) {
        const clampedH = Math.max(1e-8, Math.min(boxH, effectiveMaxH));
        if (clampedH !== boxH) {
          boxH = clampedH;
          boxW = targetAspect * boxH;
        }
      }

      return [boxW, boxH];
    }

    private _get2DPlanePosition(boxH: number): [number, number] {
      const camera = this.getCamera3D();
      if (!camera) return [0, 0];
      const aspect =
        Math.max(1, this._layer.getWidth()) /
        Math.max(1, this._layer.getHeight());

      const bottomLeft = projectNDCToZ0(camera, aspect, -1, -1);
      const bottomRight = projectNDCToZ0(camera, aspect, +1, -1);

      let cx: number;
      let cy: number;

      if (bottomLeft && bottomRight) {
        const mx = 0.5 * (bottomLeft.x + bottomRight.x);
        const my = 0.5 * (bottomLeft.y + bottomRight.y);

        let dx = bottomRight.x - bottomLeft.x;
        let dy = bottomRight.y - bottomLeft.y;
        const len = Math.hypot(dx, dy) || 1;
        dx /= len;
        dy /= len;

        let nx = -dy;
        let ny = dx;

        const midIn = projectNDCToZ0(camera, aspect, 0, -0.5);
        if (midIn) {
          const vx = midIn.x - mx;
          const vy = midIn.y - my;
          if (vx * nx + vy * ny < 0) {
            nx = -nx;
            ny = -ny;
          }
        }

        cx = mx + nx * (boxH * 0.5);
        cy = my + ny * (boxH * 0.5);
      } else {
        const centerRay = projectNDCToZ0(camera, aspect, 0, 0);
        if (centerRay) {
          cx = centerRay.x;
          cy = centerRay.y;
        } else {
          cx = camera.position.x;
          cy = camera.position.y;
        }
      }
      return [cx, cy];
    }

    updateWorldScale(): void {
      if (!this._scene3DContainer || !this._view3D) {
        return;
      }
      const camera = this._view3D.camera;
      const inverseWorldScale = this._layer
        .getRuntimeScene()
        .getRenderer3DInverseWorldScale();
      // Mirror on Y to match Pixi's top-down 2D Y axis.
      this._scene3DContainer.scale.set(
        inverseWorldScale,
        -inverseWorldScale,
        inverseWorldScale
      );
      if (camera.mode === 'orthographic') {
        const width = this._layer.getWidth() * inverseWorldScale;
        camera.orthographicSize = width / 2;
      }
      camera.near =
        this._layer.getInitialCamera3DNearPlaneDistance() * inverseWorldScale;
      camera.far =
        this._layer.getInitialCamera3DFarPlaneDistance() * inverseWorldScale;
      this.updatePosition();
    }

    private _applyCameraRotation(): void {
      const camera = this.getCamera3D();
      if (!camera) {
        return;
      }
      const angle = -gdjs.toRad(this._layer.getCameraRotation());
      gdjs.Pixi3DTools.setNodeRotationZYX(
        camera,
        this._cameraRotationX,
        this._cameraRotationY,
        angle
      );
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
        camera.position.x = this._layer.getCameraX() * inverseWorldScale;
        camera.position.y = -this._layer.getCameraY() * inverseWorldScale;
        this._applyCameraRotation();

        if (camera.mode === 'orthographic') {
          camera.zoom = this._layer.getCameraZoom();
          camera.position.z =
            this._layer.getCameraZ(null) * inverseWorldScale;
        } else {
          camera.position.z =
            this._layer.getCameraZ(camera.fov) * inverseWorldScale;
        }
      }

      let effectivePixiZoom = 1;
      const shouldRenderLayerIn3D = this.shouldRender2DOn3DPlane();
      this._isUsing2DPlane = shouldRenderLayerIn3D;

      if (camera && this._planeMesh3D) {
        const [boxW, boxH] = this._get2DPlaneSize();
        if (boxW === 0 || boxH === 0) {
          this._is2DPlaneInView = false;
          this._planeMesh3D.visible = false;
        } else {
          this._is2DPlaneInView = true;
          const [cx, cy] = this._get2DPlanePosition(boxH);
          const worldScale = this._layer
            .getRuntimeScene()
            .getRenderer3DWorldScale();
          const planeWidth = boxW * worldScale;
          const planeHeight = boxH * worldScale;
          const planeX = cx * worldScale;
          const planeY = -cy * worldScale;

          this._planeMesh3D.scale.set(planeWidth, planeHeight, 1);
          this._planeMesh3D.position.set(planeX, planeY, 0);
          this._planeMesh3D.rotation.set(0, 0, -angle);

          if (shouldRenderLayerIn3D) {
            effectivePixiZoom = this._layer.getWidth() / planeWidth;
            this._pixiContainer.scale.set(effectivePixiZoom, effectivePixiZoom);
            this._pixiContainer.rotation = angle;

            const centerX2d =
              planeX * effectivePixiZoom * angleCosValue -
              planeY * effectivePixiZoom * angleSinValue;
            const centerY2d =
              planeX * effectivePixiZoom * angleSinValue +
              planeY * effectivePixiZoom * angleCosValue;
            this._pixiContainer.position.x =
              this._layer.getWidth() / 2 - centerX2d;
            this._pixiContainer.position.y =
              this._layer.getHeight() / 2 - centerY2d;
          }
        }
      }

      if (!shouldRenderLayerIn3D) {
        effectivePixiZoom = this._layer.getCameraZoom();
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
      }

      if (
        runtimeGame.getPixelsRounding() &&
        (angleCosValue === 0 || angleSinValue === 0) &&
        Number.isInteger(effectivePixiZoom)
      ) {
        if (
          this._layer
            .getRuntimeScene()
            .getGame()
            .getRenderer()
            .getPIXIRenderer() instanceof PIXI.AbstractRenderer
        ) {
          this._pixiContainer.position.x = Math.round(
            this._pixiContainer.position.x
          );
          this._pixiContainer.position.y = Math.round(
            this._pixiContainer.position.y
          );
        } else {
          this._pixiContainer.position.x = Math.ceil(
            this._pixiContainer.position.x
          );
          this._pixiContainer.position.y = Math.ceil(
            this._pixiContainer.position.y
          );
        }
      }
    }

    updateResolution() {
      if (this._view3D) {
        this._view3D.setSize(
          Math.max(1, this._layer.getWidth()),
          Math.max(1, this._layer.getHeight())
        );
      }
    }

    isCameraRotatedIn3D() {
      return (
        !!this._view3D &&
        (this._cameraRotationX !== 0 || this._cameraRotationY !== 0)
      );
    }

    getCameraRotationY(): number {
      return this._view3D ? gdjs.toDegrees(this._cameraRotationY) : 0;
    }

    setCameraRotationY(rotationY: float): void {
      if (!this._view3D) {
        return;
      }
      this._cameraRotationY = gdjs.toRad(rotationY);
      this._applyCameraRotation();
      this.invalidateRotation();
      this.updatePosition();
    }

    getCameraRotationX(): number {
      return this._view3D ? gdjs.toDegrees(this._cameraRotationX) : 0;
    }

    setCameraRotationX(rotationX: float): void {
      if (!this._view3D) {
        return;
      }
      this._cameraRotationX = gdjs.toRad(rotationX);
      this._applyCameraRotation();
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

    private getBasis(): Basis {
      if (!this._basis) {
        this._basis = new Basis();
      }
      if (!this._basis.isDirty || !this._view3D) {
        return this._basis;
      }

      if (!gdjs.LayerPixiRenderer.matrix4) {
        gdjs.LayerPixiRenderer.matrix4 = new PIXI3D.Matrix4();
      }
      const matrix4 = gdjs.LayerPixiRenderer.matrix4;
      const rotationMatrix = gdjs.Pixi3DTools.makeRotationMatrixFromEulerZYX(
        this._cameraRotationX,
        this._cameraRotationY,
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
        this._cameraRotationX,
        this._cameraRotationY,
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
      const threeWorldZ =
        worldZ * runtimeScene.getRenderer3DInverseWorldScale();
      const distance = (threeWorldZ - origin.z) / direction.z;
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
      if (this._world3DContainer && !this._isSceneLayer) {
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

    updatePreRender(): void {
      this._layer
        .getRuntimeScene()
        .getGame()
        .getEffectsManager()
        .updatePreRender(this._layer.getRendererEffects(), this._layer);
      if (this._view3D) {
        const shouldUsePlane = this.shouldRender2DOn3DPlane();
        if (shouldUsePlane !== this._isUsing2DPlane) {
          this.updatePosition();
        }
        this._view3D.visible = this.hasActive3DRendering();
        if (this._planeMesh3D) {
          this._pixiContainer.visible = !shouldUsePlane;
          this._planeMesh3D.visible =
            shouldUsePlane &&
            this._is2DPlaneInView &&
            this._is2DRenderingPlaneShown &&
            this.has2DObjects();
        }
      }
    }

    /**
     * Add a child to the pixi container associated to the layer.
     */
    addRendererObject(pixiChild: RendererObjectInterface, zOrder: float): void {
      const child = pixiChild as PIXI.Container;
      child.zIndex = zOrder || LayerPixiRenderer.zeroZOrderForPixi;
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

    /**
     * Create the PixiJS RenderTexture used to display a lighting layer or the 2D
     * plane inside a 2D+3D layer.
     */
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

      const width = this._isLightingLayer
        ? pixiRenderer.screen.width
        : Math.max(1, Math.round(this._layer.getWidth()));
      const height = this._isLightingLayer
        ? pixiRenderer.screen.height
        : Math.max(1, Math.round(this._layer.getHeight()));
      this._oldWidth = width;
      this._oldHeight = height;
      const resolution = pixiRenderer.resolution;
      this._oldResolution = resolution;
      const scaleMode = this._isLightingLayer
        ? 'linear'
        : this._layer.getRuntimeScene().getGame().getScaleMode() === 'nearest'
          ? 'nearest'
          : 'linear';
      this._renderTexture = PIXI.RenderTexture.create({
        width: width || 100,
        height: height || 100,
        resolution,
        scaleMode,
        dynamic: true,
      });
      logger.info(`RenderTexture created for layer ${this._layer.getName()}.`);
    }

    /**
     * Render the layer on its PixiJS RenderTexture (for lighting layers or the
     * 2D plane inside a 2D+3D layer).
     */
    renderOnPixiRenderTexture(pixiRenderer: PIXI.Renderer) {
      if (this._isLightingLayer) {
        if (!this._renderTexture) {
          return;
        }
        if (
          this._oldWidth !== pixiRenderer.screen.width ||
          this._oldHeight !== pixiRenderer.screen.height
        ) {
          this._renderTexture.resize(
            pixiRenderer.screen.width || 100,
            pixiRenderer.screen.height || 100
          );
          this._oldWidth = pixiRenderer.screen.width;
          this._oldHeight = pixiRenderer.screen.height;
        }

        this._clearColor[3] = 1;
        pixiRenderer.render({
          container: this._pixiContainer,
          target: this._renderTexture,
          clear: true,
          clearColor: this._clearColor,
        });
        return;
      }

      if (!this._renderTexture) {
        this._createPixiRenderTexture(pixiRenderer);
        if (this._planeMaterial3D && this._renderTexture) {
          this._planeMaterial3D.textures.baseColor = this._renderTexture;
        }
      }
      if (!this._renderTexture) {
        return;
      }
      const targetWidth = Math.max(1, Math.round(this._layer.getWidth()));
      const targetHeight = Math.max(1, Math.round(this._layer.getHeight()));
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

      const wasVisible = this._pixiContainer.visible;
      this._pixiContainer.visible = true;
      pixiRenderer.render({
        container: this._pixiContainer,
        target: this._renderTexture,
        clear: true,
        clearColor: [0, 0, 0, 0],
      });
      this._pixiContainer.visible = wasVisible;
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

  class Basis {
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
