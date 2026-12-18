import type { SpatialCamera } from '../Spatial/Camera';
import RenderedInstance from '../../ObjectsRendering/Renderers/RenderedInstance';
import Rendered3DInstance from '../../ObjectsRendering/Renderers/Rendered3DInstance';
import { SceneLighting } from '../Spatial/Lighting';
import * as PIXI3D from '@pixi/3d';
import LayerRenderer, { type EditorWorld3D } from './LayerRenderer';
import ViewPosition from '../ViewPosition';
import * as PIXI from 'pixi.js';
import { rgbToHexNumber } from '../../Utils/ColorTransformer';
import Rectangle from '../../Utils/Rectangle';
import {
  type BasicProfilingCounters,
  makeBasicProfilingCounters,
  mergeBasicProfilingCounters,
  resetBasicProfilingCounters,
  increasePixiUiRenderingTime,
} from './BasicProfilingCounters';

export type InstanceMeasurer = {
  getInstanceAABB: (
    initialInstance: gdInitialInstance,
    rectangle: Rectangle
  ) => Rectangle;
  getUnrotatedInstanceAABB: (
    initialInstance: gdInitialInstance,
    rectangle: Rectangle
  ) => Rectangle;
  getUnrotatedInstanceSize: (
    initialInstance: gdInitialInstance
  ) => [number, number, number];
};

export default class InstancesRenderer {
  project: gdProject;
  instances: gdInitialInstancesContainer;
  layout: gdLayout | null;
  layersContainer: gdLayersContainer;
  globalObjectsContainer: gdObjectsContainer | null;
  objectsContainer: gdObjectsContainer | null;
  viewPosition: ViewPosition;
  onInstanceClicked: (initialInstance: gdInitialInstance) => void;
  onInstanceRightClicked: (arg0: {
    offsetX: number;
    offsetY: number;
    x: number;
    y: number;
  }) => void;
  _showObjectInstancesIn3D: boolean;
  private _world: EditorWorld3D | null = null;

  private _createWorld(renderer: PIXI.Renderer): EditorWorld3D {
    const view = new PIXI3D.View3D({
      width: renderer.screen.width || 1,
      height: renderer.screen.height || 1,
      camera: new PIXI3D.Camera3D({ fov: 45, near: 3, far: 2000 }),
    });
    this.lighting = new SceneLighting(view, this.project);
    view.eventMode = 'none';
    const root = new PIXI3D.Container3D();
    root.scale.y = -1;
    view.root.addChild(root);
    this.pixiContainer.addChild(view);
    return { view, root };
  }

  lighting: SceneLighting | null = null;

  private _releaseWorld() {
    this.lighting?.clear();
    this.lighting = null;
    this._world?.view.destroy({ children: true });
    this._world = null;
  }
  onInstanceDoubleClicked: (initialInstance: gdInitialInstance) => void;
  onOverInstance: (initialInstance: gdInitialInstance) => void;
  onOutInstance: (initialInstance: gdInitialInstance) => void;
  onMoveInstance: (
    initialInstance: gdInitialInstance,
    arg1: number,
    arg2: number
  ) => void;
  onMoveInstanceEnd: () => void;
  onDownInstance: (
    initialInstance: gdInitialInstance,
    arg1: number,
    arg2: number
  ) => void;
  onUpInstance: (
    initialInstance: gdInitialInstance,
    arg1: number,
    arg2: number
  ) => void;

  layersRenderers: {
    [key: string]: LayerRenderer;
  };

  /**
   * This container holds all layer containers (`layerContainer`) in scene z-order.
   */
  pixiContainer: PIXI.Container;

  temporaryRectangle: Rectangle;
  instanceMeasurer: InstanceMeasurer;

  _basicProfilingCounters: BasicProfilingCounters =
    makeBasicProfilingCounters();
  _isDeleted: boolean = false;

  constructor({
    project,
    layersContainer,
    globalObjectsContainer,
    objectsContainer,
    layout,
    instances,
    viewPosition,
    onInstanceClicked,
    onInstanceRightClicked,
    onInstanceDoubleClicked,
    onOverInstance,
    onOutInstance,
    onMoveInstance,
    onMoveInstanceEnd,
    onDownInstance,
    onUpInstance,
    showObjectInstancesIn3D,
  }: {
    project: gdProject;
    instances: gdInitialInstancesContainer;
    layersContainer: gdLayersContainer;
    globalObjectsContainer: gdObjectsContainer | null;
    objectsContainer: gdObjectsContainer;
    layout: gdLayout | null;
    viewPosition: ViewPosition;
    onInstanceClicked: (initialInstance: gdInitialInstance) => void;
    onInstanceRightClicked: (arg0: {
      offsetX: number;
      offsetY: number;
      x: number;
      y: number;
    }) => void;
    onInstanceDoubleClicked: (initialInstance: gdInitialInstance) => void;
    onOverInstance: (initialInstance: gdInitialInstance) => void;
    onOutInstance: (initialInstance: gdInitialInstance) => void;
    onMoveInstance: (
      initialInstance: gdInitialInstance,
      arg1: number,
      arg2: number
    ) => void;
    onMoveInstanceEnd: () => void;
    onDownInstance: (
      initialInstance: gdInitialInstance,
      arg1: number,
      arg2: number
    ) => void;
    onUpInstance: (
      initialInstance: gdInitialInstance,
      arg1: number,
      arg2: number
    ) => void;
    showObjectInstancesIn3D: boolean;
  }) {
    this.project = project;
    this.globalObjectsContainer = globalObjectsContainer;
    this.instances = instances;
    this.layout = layout;
    this.layersContainer = layersContainer;
    this.objectsContainer = objectsContainer;
    this.viewPosition = viewPosition;
    this.onInstanceClicked = onInstanceClicked;
    this.onInstanceRightClicked = onInstanceRightClicked;
    this.onInstanceDoubleClicked = onInstanceDoubleClicked;
    this.onOverInstance = onOverInstance;
    this.onOutInstance = onOutInstance;
    this.onMoveInstance = onMoveInstance;
    this.onMoveInstanceEnd = onMoveInstanceEnd;
    this.onDownInstance = onDownInstance;
    this.onUpInstance = onUpInstance;

    this._showObjectInstancesIn3D = showObjectInstancesIn3D;
    this.layersRenderers = {};

    this.pixiContainer = new PIXI.Container();
    this.pixiContainer.sortableChildren = true;

    this.temporaryRectangle = new Rectangle();
    // TODO extract this to a class to have type checking (maybe rethink it)
    this.instanceMeasurer = {
      getInstanceAABB: (instance, bounds) => {
        const layerName = instance.getLayer();
        const layerRenderer = this.layersRenderers[layerName];
        if (!layerRenderer) {
          bounds.left = instance.getX();
          bounds.top = instance.getY();
          bounds.right = instance.getX();
          bounds.bottom = instance.getY();
          bounds.zMin = 0;
          bounds.zMax = 0;

          return bounds;
        }

        return layerRenderer.getInstanceAABB(instance, bounds);
      },
      getUnrotatedInstanceAABB: (instance, bounds) => {
        const layerName = instance.getLayer();
        const layerRenderer = this.layersRenderers[layerName];
        if (!layerRenderer) {
          bounds.left = instance.getX();
          bounds.top = instance.getY();
          bounds.right = instance.getX();
          bounds.bottom = instance.getY();
          bounds.zMin = 0;
          bounds.zMax = 0;

          return bounds;
        }

        return layerRenderer.getUnrotatedInstanceAABB(instance, bounds);
      },
      getUnrotatedInstanceSize: (instance) => {
        const layerName = instance.getLayer();
        const layerRenderer = this.layersRenderers[layerName];
        if (!layerRenderer) {
          return [0, 0, 0];
        }

        return layerRenderer.getUnrotatedInstanceSize(instance);
      },
    };
  }

  getPixiContainer(): PIXI.Container {
    return this.pixiContainer;
  }

  getInstanceMeasurer(): InstanceMeasurer {
    return this.instanceMeasurer;
  }

  getBasicProfilingCounters(): BasicProfilingCounters {
    return this._basicProfilingCounters;
  }

  render(
    pixiRenderer: PIXI.Renderer,
    viewPosition: ViewPosition,
    stagePixiContainer: PIXI.Container,
    camera?: SpatialCamera
  ) {
    if (this._isDeleted) return;
    resetBasicProfilingCounters(this._basicProfilingCounters);

    const { layout } = this;

    const backgroundColor = layout
      ? rgbToHexNumber(
          layout.getBackgroundColorRed(),
          layout.getBackgroundColorGreen(),
          layout.getBackgroundColorBlue()
        )
      : 0x888888;

    let hasWorld = false;
    for (let i = 0; i < this.layersContainer.getLayersCount(); i++) {
      const layer = this.layersContainer.getLayerAt(i);
      const layerName = layer.getName();
      const spatial =
        (camera || this._showObjectInstancesIn3D) &&
        layer.getRenderingType() === '3d';
      if (spatial && !hasWorld) {
        this._world ??= this._createWorld(pixiRenderer);
        this._world.view.zIndex = i;
        hasWorld = true;
      }

      let layerRenderer: LayerRenderer | undefined =
        this.layersRenderers[layerName];
      if (layerRenderer && !!layerRenderer.getView3D() !== spatial) {
        layerRenderer.delete();
        layerRenderer = undefined;
      }
      if (!layerRenderer) {
        this.layersRenderers[layerName] = layerRenderer = new LayerRenderer({
          project: this.project,
          globalObjectsContainer: this.globalObjectsContainer,
          objectsContainer: this.objectsContainer,
          instances: this.instances,
          viewPosition: this.viewPosition,
          layer: layer,
          onInstanceClicked: this.onInstanceClicked,
          onInstanceRightClicked: this.onInstanceRightClicked,
          onInstanceDoubleClicked: this.onInstanceDoubleClicked,
          onOverInstance: this.onOverInstance,
          onOutInstance: this.onOutInstance,
          onMoveInstance: this.onMoveInstance,
          onMoveInstanceEnd: this.onMoveInstanceEnd,
          onDownInstance: this.onDownInstance,
          onUpInstance: this.onUpInstance,
          world: spatial ? this._world : null,
        });
        this.pixiContainer.addChild(layerRenderer.getLayerContainer());
      }

      // /!\ Objects representing layers can be deleted at any moment and replaced
      // by new one, for example when two layers are swapped.
      // We update the layer object of the renderer so that the renderer always has
      // a valid layer object that can be used.
      layerRenderer.layer = layer;
      layerRenderer.wasUsed = true;
      layerRenderer.getLayerContainer().zIndex = i;
      layerRenderer.render(!!camera);
      mergeBasicProfilingCounters(
        this._basicProfilingCounters,
        layerRenderer.getBasicProfilingCounters()
      );

      const layerPixiContainer = layerRenderer.getPixiContainer();
      viewPosition.applyTransformationToPixi(layerPixiContainer);
    }
    this._cleanUnusedLayerRenderers();
    if (hasWorld && this._world) {
      const { view } = this._world;
      if (camera) camera.apply(view);
      else {
        view.camera.mode = 'perspective';
        view.camera.zoom = 1;
        view.camera.quaternion.identity();
        viewPosition.applyTransformationTo3D(view, view.camera, 45);
      }
      this.lighting?.update(
        layout,
        !!camera && !this.project.areEffectsHiddenInEditor()
      );
    } else this._releaseWorld();

    pixiRenderer.background.color = backgroundColor;
    pixiRenderer.background.alpha = 1;
    const startRenderTime = performance.now();
    pixiRenderer.render({
      container: stagePixiContainer,
      clear: true,
      clearColor: backgroundColor,
    });
    increasePixiUiRenderingTime(
      this._basicProfilingCounters,
      performance.now() - startRenderTime
    );
  }

  /**
   * Delete instance renderers of the specified objects, which will then be recreated during
   * the next render.
   * @param {string} objectName The name of the object for which instance must be re-rendered.
   */
  resetInstanceRenderersFor(objectName: string) {
    for (let i in this.layersRenderers) {
      if (this.layersRenderers.hasOwnProperty(i)) {
        const layerRenderer = this.layersRenderers[i];
        layerRenderer.resetInstanceRenderersFor(objectName);
      }
    }
  }

  getRendererOfInstance(
    layerName: string,
    instance: gdInitialInstance
  ): RenderedInstance | Rendered3DInstance | null {
    if (!this.layersRenderers.hasOwnProperty(layerName)) {
      return null;
    }
    const layerRenderer = this.layersRenderers[layerName];
    return layerRenderer.getRendererOfInstance(instance);
  }

  /**
   * Clean up rendered layers that are not existing anymore
   */
  _cleanUnusedLayerRenderers() {
    for (let i in this.layersRenderers) {
      if (this.layersRenderers.hasOwnProperty(i)) {
        const layerRenderer = this.layersRenderers[i];
        if (!layerRenderer.wasUsed) {
          layerRenderer.delete();
          delete this.layersRenderers[i];
        } else layerRenderer.wasUsed = false;
      }
    }
  }

  delete() {
    if (this._isDeleted) return;
    this._isDeleted = true;

    // Destroy the layers first.
    for (let i in this.layersRenderers) {
      if (this.layersRenderers.hasOwnProperty(i)) {
        this.layersRenderers[i].delete();
        delete this.layersRenderers[i];
      }
    }
    this.layersRenderers = {};
    this._releaseWorld();
    if (!this.pixiContainer.destroyed) {
      this.pixiContainer.destroy({
        children: true,
        context: true,
        texture: false,
      });
    }
  }
}
