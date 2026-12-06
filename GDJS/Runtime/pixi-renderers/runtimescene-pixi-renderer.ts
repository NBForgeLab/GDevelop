namespace gdjs {
  /**
   * The renderer for a gdjs.RuntimeScene using Pixi.js.
   * @category Renderers > Scene
   */
  export class RuntimeScenePixiRenderer
    implements gdjs.RuntimeInstanceContainerPixiRenderer
  {
    private _runtimeGameRenderer: gdjs.RuntimeGamePixiRenderer | null;
    private _runtimeScene: gdjs.RuntimeScene;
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

      for (const runtimeLayer of this._runtimeScene._orderedLayers) {
        const layerRenderer = runtimeLayer.getRenderer();
        layerRenderer.updatePreRender();
        if (runtimeLayer.isVisible() && layerRenderer.hasActive3DRendering()) {
          this._layerRenderingMetrics.rendered3DLayersCount++;
        }
      }

      // Render lighting layers and 2D-on-3D planes into their render textures first.
      for (const runtimeLayer of this._runtimeScene._orderedLayers) {
        const runtimeLayerRenderer = runtimeLayer.getRenderer();
        if (runtimeLayer.isLightingLayer()) {
          // Render the lights on the render texture used then by the lighting Sprite.
          runtimeLayerRenderer.renderOnPixiRenderTexture(pixiRenderer);
        } else if (
          runtimeLayer.isVisible() &&
          runtimeLayerRenderer.shouldRender2DOn3DPlane() &&
          runtimeLayerRenderer.has2DObjects()
        ) {
          runtimeLayerRenderer.renderOnPixiRenderTexture(pixiRenderer);
        }
      }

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

    /**
     * Do what `render` does that the game logic can depend on, without
     * drawing anything.
     */
    updateWithoutDrawing() {
      for (const runtimeLayer of this._runtimeScene._orderedLayers) {
        const layerRenderer = runtimeLayer.getRenderer();
        layerRenderer.updatePreRender();
      }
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

    setLayerIndex(layer: gdjs.RuntimeLayer, index: float): void {
      const layerPixiRenderer: gdjs.LayerPixiRenderer = layer.getRenderer();
      let layerPixiObject: PIXI.Container | PIXI.Sprite | null =
        layerPixiRenderer.getRendererObject();
      if (layer.isLightingLayer()) {
        // TODO (2d lights): refactor to remove the need for `getLightingSprite`.
        layerPixiObject = layerPixiRenderer.getLightingSprite();
      }
      if (!layerPixiObject) {
        return;
      }
      if (this._pixiContainer.children.indexOf(layerPixiObject) === index) {
        return;
      }
      this._pixiContainer.removeChild(layerPixiObject);
      this._pixiContainer.addChildAt(layerPixiObject, index);
    }
  }

  // Register the class to let the engine use it.
  /** @category Renderers > Scene */
  export type RuntimeSceneRenderer = gdjs.RuntimeScenePixiRenderer;
  /** @category Renderers > Scene */
  export const RuntimeSceneRenderer = gdjs.RuntimeScenePixiRenderer;
}
