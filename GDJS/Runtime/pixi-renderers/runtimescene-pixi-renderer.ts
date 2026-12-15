namespace gdjs {
  type PostProcessingPass = {
    pass: PIXI3D.Pass3D;
    // Unnamed overlays follow all ordered environment effects.
    effectName: string | null;
  };

  /**
   * Pixi freezes auto-fit above 256 casters. Compare visible mesh membership
   * and transforms once per world, leaving the actual bounds to Pixi.
   */
  class ShadowCasterTracker {
    private static readonly _autoFitLimit = 256;
    private readonly _transform = new PIXI3D.Matrix4();
    private readonly _casters = new WeakMap<
      PIXI3D.Mesh3D,
      { geometry: PIXI3D.Geometry3D; frame: number }
    >();
    private readonly _lights = new WeakMap<PIXI3D.DirectionalLight, number>();
    private _frame = 0;
    private _count = 0;
    private _changed = false;

    private _visit(node: PIXI3D.Container3D, track: boolean) {
      if (!node.visible) return;
      if (
        node instanceof PIXI3D.Mesh3D &&
        (node.renderPassMask & PIXI3D.RenderPassBit.SHADOW) !== 0
      ) {
        this._count++;
        if (track) this._trackMesh(node);
      }
      for (const child of node.children) {
        if (!track && this._count > ShadowCasterTracker._autoFitLimit) return;
        this._visit(child, track);
      }
    }

    private _trackMesh(node: PIXI3D.Mesh3D) {
      const previous = this._casters.get(node);
      if (!previous) {
        this._casters.set(node, { geometry: node.geometry, frame: this._frame });
        this._changed = true;
        return;
      }
      // worldTransform still reflects the last draw. getGlobalTransform
      // includes pending changes to the mesh and any of its ancestors.
      this._changed ||=
        previous.frame !== this._frame - 1 ||
        previous.geometry !== node.geometry ||
        !node.getGlobalTransform(this._transform).equals(node.worldTransform);
      previous.frame = this._frame;
      previous.geometry = node.geometry;
    }

    private _checkCasters(root: PIXI3D.Container3D) {
      const previousCount = this._count;
      if (previousCount <= ShadowCasterTracker._autoFitLimit) {
        // Below the cap Pixi refits itself. Don't snapshot meshes or
        // calculate any transforms until the cap is crossed.
        this._count = 0;
        this._visit(root, false);
        if (this._count <= ShadowCasterTracker._autoFitLimit) return;
      }
      this._count = 0;
      this._changed = false;
      this._visit(root, true);
      this._changed ||= previousCount !== this._count;
    }

    update(view: PIXI3D.View3D) {
      this._frame++;
      let visited = false;
      for (const light of view.lights) {
        if (
          !(light instanceof PIXI3D.DirectionalLight) ||
          !light.castShadow ||
          light.shadow.cascades !== undefined ||
          light.shadow.bounds !== undefined
        ) continue;
        if (!visited) {
          this._checkCasters(view.root);
          if (this._count <= ShadowCasterTracker._autoFitLimit) return;
          visited = true;
        }
        if (this._changed || this._lights.get(light) !== this._frame - 1) {
          light.fitShadowBounds();
        }
        this._lights.set(light, this._frame);
      }
    }
  }

  /** One output for all spatial groups. The view owns the shared depth buffer. */
  export class SceneView3D implements gdjs.EffectsTarget {
    private readonly _scene: gdjs.RuntimeScene;
    private readonly _shadowCasters = new ShadowCasterTracker();
    private readonly _effects: Record<string, gdjs.PixiFiltersTools.Filter> = Object.create(null);
    private _batch = false;
    private _postProcessingPasses: PostProcessingPass[] = [];
    private readonly _initialViewSettings: gdjs.PixiFiltersTools.ViewSettings =
      {};
    readonly view: PIXI3D.View3D;
    readonly root = new PIXI3D.Container3D();
    readonly basis = new gdjs.CameraBasis3D();
    readonly groups = new Set<PIXI3D.Container3D>();
    readonly cameras = new Map<string, PIXI3D.Camera3D>();
    private _projectionRevision = 0;
    private readonly _appliedRevision = new WeakMap<PIXI3D.Camera3D, number>();
    private _gameCamera: PIXI3D.Camera3D;
    private _gameState: gdjs.SceneCamera3D;

    constructor(
      scene: gdjs.RuntimeScene,
      layer: gdjs.RuntimeLayer,
      width: number,
      height: number
    ) {
      this._scene = scene;
      const scale = scene.getRenderer3DInverseWorldScale();
      this.root.scale.set(scale, -scale, scale);
      const id = scene.getActiveSceneCameraId();
      const camera = this._gameCamera = new PIXI3D.Camera3D();
      this.cameras.set(id, camera);
      this._gameState = new gdjs.SceneCamera3D(scene, scene.getActiveSceneCamera() || {
        persistentUuid: id, name: '',
        orthographic: layer.getCameraType() === gdjs.RuntimeLayerCameraType.ORTHOGRAPHIC,
        fieldOfView: layer.getInitialCamera3DFieldOfView(),
        nearPlane: layer.getInitialCamera3DNearPlaneDistance(),
        farPlane: layer.getInitialCamera3DFarPlaneDistance(),
      });
      scene.cameraStates.set(id, this._gameState);
      scene.bindCamera3D(this._gameState);
      this._gameState.applyTo(camera, scale, width, height);
      this._appliedRevision.set(camera, this._projectionRevision);
      this.view = new PIXI3D.View3D({
        width, height, camera, autoResize: false, toneMapping: 'none', exposure: 1,
      });
      this.view.root.addChild(this.root);
    }

    pruneCameras(data: ReadonlyMap<string, SceneCamera3DData>) {
      for (const id of this._scene.cameraStates.keys()) {
        if (!data.has(id)) this._scene.cameraStates.delete(id);
      }
      this.cameras.forEach((camera, id) => {
        if (camera !== this._gameCamera && !data.has(id)) {
          this.cameras.delete(id);
          camera.destroy();
        }
      });
    }

    applyCamera(data: SceneCamera3DData): void {
      const id = data.persistentUuid;
      let camera = this.cameras.get(id);
      let state = this._scene.cameraStates.get(id);
      if (!camera) {
        camera = new PIXI3D.Camera3D();
        this.cameras.set(id, camera);
      }
      if (!state) {
        state = new gdjs.SceneCamera3D(this._scene, data);
        this._scene.cameraStates.set(id, state);
      }
      const wasPlaying = this.view.camera === this._gameCamera;
      this._gameCamera = camera;
      this._gameState = state;
      // Inactive cameras retain their native matrices and lens. Only reapply
      // game-unit conversions after a lens, viewport or world scale change.
      if (this._appliedRevision.get(camera) !== this._projectionRevision) {
        this._applyState(camera, state);
        this._appliedRevision.set(camera, this._projectionRevision);
      }
      if (wasPlaying) this._selectOutput(camera, state);
    }

    invalidateCameraProjection(id: string) {
      const camera = this.cameras.get(id);
      if (camera) this._appliedRevision.delete(camera);
    }

    invalidateCameraProjections() {
      ++this._projectionRevision;
    }

    private _applyState(camera: PIXI3D.Camera3D, state: gdjs.SceneCamera3D) {
      state.applyTo(camera, this._scene.getRenderer3DInverseWorldScale(),
        Math.max(1, this.getWidth()), Math.max(1, this.getHeight()));
    }

    private _selectOutput(camera: PIXI3D.Camera3D, state: gdjs.SceneCamera3D) {
      this.view.camera = camera;
      this._scene.bindCamera3D(state);
      this.basis.isDirty = true;
    }

    /** Temporarily render and pick through an independent navigation camera. */
    bindOutput(camera: PIXI3D.Camera3D, state: gdjs.SceneCamera3D): void {
      this._applyState(camera, state);
      this._selectOutput(camera, state);
    }

    restoreGameCamera() {
      this.bindOutput(this._gameCamera, this._gameState);
    }

    getRuntimeScene() { return this._scene; }
    getElapsedTime() { return this._scene.getElapsedTime(); }
    getName() { return this._scene.getName(); }
    getWidth() { return this._scene.getViewportWidth(); }
    getHeight() { return this._scene.getViewportHeight(); }
    getRendererObject() { return null; }
    get3DRendererObject() { return this.root; }
    getRendererEffects() { return this._effects; }

    initializeEnvironment(data: readonly EffectData[]) {
      this._batch = true;
      try {
        for (const entry of data) {
          if (this._effects[entry.name] || !this.addEffect(entry))
            throw new Error('Cannot initialize scene effect "' + entry.name + '" in "' + this.getName() + '".');
        }
      } finally {
        this._batch = false;
      }
      this.resolveViewSettings();
      this.updatePostProcessingPassesOrder();
    }

    addEffect(data: EffectData): boolean {
      const manager = this._scene.getGame().getEffectsManager();
      if (!manager.addEffect(data, this._effects, this)) return false;
      if (data.disabled) manager.enableEffect(this._effects, this, data.name, false);
      return true;
    }

    removeEffect(name: string) {
      return this._scene.getGame().getEffectsManager().removeEffect(this._effects, this, name);
    }

    setEffectsOrder(names: string[]) {
      const ordered = new Map<string, gdjs.PixiFiltersTools.Filter>();
      for (const name of names) if (this._effects[name]) ordered.set(name, this._effects[name]);
      for (const name in this._effects) {
        ordered.set(name, this._effects[name]);
        delete this._effects[name];
      }
      ordered.forEach((filter, name) => this._effects[name] = filter);
      this.resolveViewSettings();
      this.updatePostProcessingPassesOrder();
    }

    setEffectDoubleParameter(name: string, parameter: string, value: number) {
      this._scene.getGame().getEffectsManager().setEffectDoubleParameter(this._effects, name, parameter, value);
    }
    setEffectBooleanParameter(name: string, parameter: string, value: boolean) {
      this._scene.getGame().getEffectsManager().setEffectBooleanParameter(this._effects, name, parameter, value);
    }
    setEffectStringParameter(name: string, parameter: string, value: string) {
      this._scene.getGame().getEffectsManager().setEffectStringParameter(this._effects, name, parameter, value);
    }
    enableEffect(name: string, enabled: boolean) {
      this._scene.getGame().getEffectsManager().enableEffect(this._effects, this, name, enabled);
    }
    isEffectEnabled(name: string) { return !!this._effects[name]?.isEnabled(this); }
    hasEffect(name: string) { return !!this._effects[name]; }

    private _shadowsEnabled = true;
    get shadowsEnabled(): boolean { return this._shadowsEnabled; }

    updateEnvironment() {
      this._scene.getGame().getEffectsManager().updatePreRender(this._effects, this);
      this._shadowCasters.update(this.view);
    }

    /** Resolve only changed settings. Restore the view's own value after the last owner leaves. */
    resolveViewSettings(): void {
      if (this._batch) return;
      const view = this.view;
      const settings: gdjs.PixiFiltersTools.ViewSettings = {};
      const filters = this.getRendererEffects();
      for (const name in filters) {
        const filter = filters[name];
        if (filter.getViewSettings && (filter.isViewSettingsAttached?.(this) ?? filter.isEnabled(this))) {
          Object.assign(settings, filter.getViewSettings());
        }
      }
      this._shadowsEnabled = settings.shadowsEnabled ?? true;
      settings.exposure ??= settings.toneExposure;
      if (settings.environment === undefined)
        settings.environment = settings.skyEnvironment;

      const initial = this._initialViewSettings;
      const output: gdjs.PixiFiltersTools.ViewSettings = view;
      function resolve<K extends keyof typeof settings & keyof PIXI3D.View3D>(
        key: K
      ) {
        let value = settings[key];
        if (value === undefined) {
          if (initial[key] === undefined) return;
          value = initial[key];
          delete initial[key];
        } else if (initial[key] === undefined) {
          initial[key] = output[key];
        }
        if (output[key] !== value && value !== undefined) output[key] = value;
      }
      resolve('toneMapping');
      resolve('exposure');
      resolve('environment');
      resolve('background');
      resolve('fog');
      resolve('shadowQuality');
      resolve('shadowFilter');
    }

    /**
     * Add a post-processing pass applied after the 3D scene renders.
     * Passes are ordered according to the environment's effect order.
     */
    addPostProcessingPass(pass: PIXI3D.Pass3D, effectName: string | null) {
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

    replacePostProcessingPass(
      previous: PIXI3D.Pass3D,
      next: PIXI3D.Pass3D
    ): void {
      const slot = this._postProcessingPasses.find(
        (entry) => entry.pass === previous
      );
      if (!slot) throw new Error('Missing 3D effect slot.');
      slot.pass = next;
      try {
        this.updatePostProcessingPassesOrder();
      } catch (error) {
        slot.pass = previous;
        this.updatePostProcessingPassesOrder();
        throw error;
      }
    }

    removePostProcessingPass(pass: PIXI3D.Pass3D) {
      this._postProcessingPasses = this._postProcessingPasses.filter(
        (postProcessingPass) => postProcessingPass.pass !== pass
      );
      this.updatePostProcessingPassesOrder();
    }

    /**
     * Sort and sync post-processing passes with the environment's effect order.
     */
    updatePostProcessingPassesOrder() {
      if (this._batch) return;
      const effectNames = Object.keys(this.getRendererEffects());
      const order = (entry: PostProcessingPass) => entry.effectName === null
        ? effectNames.length : effectNames.indexOf(entry.effectName);
      this._postProcessingPasses.sort((a, b) => order(a) - order(b));
      // Assigning a fresh array triggers View3D's render-graph rebuild.
      const current = this.view.passes;
      if (
        current.length === this._postProcessingPasses.length &&
        this._postProcessingPasses.every(({ pass }, i) => current[i] === pass)
      )
        return;
      this.view.passes = this._postProcessingPasses.map(({ pass }) => pass);
    }

    hasPostProcessingPass(): boolean {
      return this._postProcessingPasses.some(({ pass }) => pass.enabled);
    }
    addGroup(): PIXI3D.Container3D {
      const group = new PIXI3D.Container3D();
      this.groups.add(group);
      this.root.addChild(group);
      return group;
    }

    removeGroup(group: PIXI3D.Container3D): void {
      if (!this.groups.delete(group)) return;
      this.root.removeChild(group);
      group.destroy({ children: false });
    }

    destroy(): void {
      this._batch = true;
      const manager = this._scene.getGame().getEffectsManager();
      for (const name in this._effects)
        manager.removeEffect(this._effects, this, name);
      this.view.removeFromParent();
      this.view.destroy({ children: true });
      this.cameras.forEach(camera => {
        if (!camera.destroyed) camera.destroy();
      });
      this._scene.cameraStates.clear();
      this._scene.bindCamera3D(null);
      this.cameras.clear();
    }
  }

  /**
   * The renderer for a gdjs.RuntimeScene using Pixi.js.
   * @category Renderers > Scene
   */
  export class RuntimeScenePixiRenderer
    implements gdjs.RuntimeInstanceContainerPixiRenderer
  {
    private _runtimeGameRenderer: gdjs.RuntimeGamePixiRenderer | null;
    private _runtimeScene: gdjs.RuntimeScene;
    private _world: SceneView3D | null = null;

    getSceneView3D(): SceneView3D | null {
      return this._world;
    }

    acquireWorld(layer: gdjs.RuntimeLayer): SceneView3D {
      if (!this._world) {
        this._world = new SceneView3D(
          this._runtimeScene, layer,
          Math.max(1, layer.getWidth()), Math.max(1, layer.getHeight())
        );
        try {
          this._world.initializeEnvironment(this._runtimeScene.getEnvironmentEffects());
        } catch (error) {
          this._world.destroy();
          this._world = null;
          throw error;
        }
        this._pixiContainer.addChild(this._world.view);
      }
      return this._world;
    }

    releaseWorldGroup(group: PIXI3D.Container3D): void {
      const world = this._world;
      if (!world) return;
      world.removeGroup(group);
      if (!world.groups.size) {
        world.destroy();
        this._world = null;
      }
    }
    private _pixiContainer: PIXI.Container;
    private _profilerText: PIXI.Text | null = null;
    private _showCursorAtNextRender: boolean = false;
    private _layerRenderingMetrics: {
      rendered2DLayersCount: number;
      rendered3DLayersCount: number;
    } = {
      rendered2DLayersCount: 0,
      rendered3DLayersCount: 0,
    };

    constructor(
      runtimeScene: gdjs.RuntimeScene,
      runtimeGameRenderer: gdjs.RuntimeGamePixiRenderer | null
    ) {
      this._runtimeGameRenderer = runtimeGameRenderer;
      this._runtimeScene = runtimeScene;
      this._pixiContainer = new PIXI.Container();

      // Contains the layers of the scene (and, optionally, debug PIXI objects).
      this._pixiContainer.sortableChildren = true;
    }

    onGameResolutionResized() {
      this._world?.invalidateCameraProjections();
      const pixiRenderer = this._runtimeGameRenderer
        ? this._runtimeGameRenderer.getPIXIRenderer()
        : null;
      if (!pixiRenderer) {
        return;
      }
      const runtimeGame = this._runtimeScene.getGame();

      // TODO (3D): should this be done for each individual layer?
      // Especially if we remove _pixiContainer entirely.
      this._pixiContainer.scale.x =
        pixiRenderer.width / runtimeGame.getGameResolutionWidth();
      this._pixiContainer.scale.y =
        pixiRenderer.height / runtimeGame.getGameResolutionHeight();

      for (const runtimeLayer of this._runtimeScene._orderedLayers) {
        runtimeLayer.getRenderer().onGameResolutionResized();
      }
    }

    onSceneUnloaded() {
      for (const runtimeLayer of this._runtimeScene._orderedLayers) {
        runtimeLayer.getRenderer().onSceneUnloaded();
      }
    }

    /**
     * Draw the scene.
     * @param options See `gdjs.RuntimeScene.render`.
     */
    render(options?: gdjs.RuntimeSceneRenderOptions) {
      const runtimeGameRenderer = this._runtimeGameRenderer;
      if (!runtimeGameRenderer) return;

      const pixiRenderer = runtimeGameRenderer.getPIXIRenderer();
      if (!pixiRenderer) return;

      const isBackgroundColorForced =
        !!options && options.backgroundColor !== undefined;
      const backgroundColor =
        options && options.backgroundColor !== undefined
          ? options.backgroundColor
          : this._runtimeScene.getBackgroundColor();
      const shouldClearCanvas =
        isBackgroundColorForced || this._runtimeScene.getClearCanvas();

      this._layerRenderingMetrics.rendered2DLayersCount = 0;
      this._layerRenderingMetrics.rendered3DLayersCount = 0;

      let worldVisible = false;
      for (const runtimeLayer of this._runtimeScene._orderedLayers) {
        const layerRenderer = runtimeLayer.getRenderer();
        if (runtimeLayer.getRenderingType() === gdjs.RuntimeLayerRenderingType.TWO_D) {
          // A lighting layer presents its texture via a separate multiply sprite.
          const lightingSprite = layerRenderer.getLightingSprite();
          const output = lightingSprite || layerRenderer.getRendererObject();
          output.renderable = !options?.spatialOnly;
          if (lightingSprite && output.renderable && runtimeLayer.isVisible()) {
            layerRenderer.renderOnPixiRenderTexture(pixiRenderer);
          }
          continue;
        }
        if (runtimeLayer.isVisible() && layerRenderer.hasActive3DRendering()) {
          worldVisible = true;
        }
      }

      if (this._world) this._world.view.visible = worldVisible;
      this._layerRenderingMetrics.rendered3DLayersCount = worldVisible ? 1 : 0;

      // this._renderProfileText(); //Uncomment to display profiling times

      pixiRenderer.background.color = backgroundColor;
      pixiRenderer.render({
        container: this._pixiContainer,
        clear: shouldClearCanvas,
      });
      this._layerRenderingMetrics.rendered2DLayersCount++;

      // synchronize showing the cursor with rendering (useful to reduce
      // blinking while switching from in-game cursor)
      if (this._showCursorAtNextRender) {
        const canvas = runtimeGameRenderer.getCanvas();
        if (canvas) canvas.style.cursor = '';
        this._showCursorAtNextRender = false;
      }

      // Uncomment to check the number of 2D&3D rendering done
      // console.log(this._layerRenderingMetrics);
    }

    renderForVR() {
      throw new Error('Cannot render a scene with no 3D elements in VR!');
    }

    _renderProfileText() {
      const profiler = this._runtimeScene.getProfiler();
      if (!profiler) {
        return;
      }
      if (!this._profilerText) {
        this._profilerText = new PIXI.Text({
          text: ' ',
          style: {
            align: 'left',
            stroke: {
              color: '#FFF',
              width: 1,
            },
          },
        });

        // Add on top of all layers:
        this._pixiContainer.addChild(this._profilerText);
      }
      const average = profiler.getFramesAverageMeasures();
      const outputs: string[] = [];
      gdjs.Profiler.getProfilerSectionTexts('All', average, outputs);
      this._profilerText.text = outputs.join('\n');
    }

    hideCursor(): void {
      this._showCursorAtNextRender = false;

      const canvas = this._runtimeGameRenderer
        ? this._runtimeGameRenderer.getCanvas()
        : null;
      if (canvas) canvas.style.cursor = 'none';
    }

    showCursor(): void {
      this._showCursorAtNextRender = true;
    }

    getPIXIContainer() {
      return this._pixiContainer;
    }

    getRendererObject() {
      return this._pixiContainer;
    }

    get3DRendererObject() {
      // There is no notion of a container for all 3D objects. Each 3D object is
      // added to their layer container.
      return null;
    }

    /** @deprecated use `runtimeGame.getRenderer().getPIXIRenderer()` instead */
    getPIXIRenderer() {
      return this._runtimeGameRenderer
        ? this._runtimeGameRenderer.getPIXIRenderer()
        : null;
    }

    setLayerIndex(_layer: gdjs.RuntimeLayer, _index: float): void {
      let outputIndex = 0;
      let placedWorld = false;
      for (const layer of this._runtimeScene._orderedLayers) {
        const renderer = layer.getRenderer();
        const view = renderer.getView3D();
        if (view && placedWorld) continue;
        if (view) placedWorld = true;
        const output = view || (layer.isLightingLayer()
          ? renderer.getLightingSprite()
          : renderer.getRendererObject());
        if (!output || output.parent !== this._pixiContainer) continue;
        if (this._pixiContainer.children[outputIndex] !== output)
          this._pixiContainer.setChildIndex(output, outputIndex);
        outputIndex++;
      }
    }
  }

  // Register the class to let the engine use it.
  /** @category Renderers > Scene */
  export type RuntimeSceneRenderer = gdjs.RuntimeScenePixiRenderer;
  /** @category Renderers > Scene */
  export const RuntimeSceneRenderer = gdjs.RuntimeScenePixiRenderer;
}
