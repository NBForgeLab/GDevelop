import panable, { type PanMoveEvent } from '../../Utils/PixiSimpleGesture/pan';
import ObjectsRenderingService from '../../ObjectsRendering/ObjectsRenderingService';
import { setupDefault3DPreviewLighting } from '../../ObjectsRendering/Default3DPreviewLighting';
import { default3DLighting } from '../../ProjectCreation/Default3DLighting';
import RenderedInstance from '../../ObjectsRendering/Renderers/RenderedInstance';
import getObjectByName from '../../Utils/GetObjectByName';
import ViewPosition from '../ViewPosition';

import * as PIXI from 'pixi.js';
import * as PIXI3D from '@pixi/3d';
import {
  createPlane2DBlendMaterial,
  createPlane2DOpaqueMaterial,
} from '../../../../../GDJS/Runtime/Pixi3D/Plane2DMaterials';
import { shouldBeHandledByPinch } from '../PinchHandler';
import { makeDoubleClickable } from './PixiDoubleClickEvent';
import Rectangle from '../../Utils/Rectangle';
import {
  flipPolygon,
  rotatePolygon,
  type Polygon,
} from '../../Utils/PolygonHelper';
import Rendered3DInstance from '../../ObjectsRendering/Renderers/Rendered3DInstance';
import {
  type BasicProfilingCounters,
  increaseInstanceUpdate,
  makeBasicProfilingCounters,
  resetBasicProfilingCounters,
} from './BasicProfilingCounters';
const gd: libGDevelop = global.gd;

export default class LayerRenderer {
  project: gdProject;
  instances: gdInitialInstancesContainer;
  globalObjectsContainer: gdObjectsContainer | null;
  objectsContainer: gdObjectsContainer | null;
  /** `layer` can be changed at any moment (see InstancesRenderer).
   * /!\ Don't store any other reference.
   */
  layer: gdLayer;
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
  /** Used for instances culling on rendering. */
  viewTopLeft: [number, number];
  /** Used for instances culling on rendering. */
  viewBottomRight: [number, number];

  renderedInstances: {
    [key: number]: RenderedInstance | Rendered3DInstance;
  } = {};
  layerContainer: PIXI.Container;
  pixiContainer: PIXI.Container;

  /** Functor used to render an instance */
  instancesRenderer: gdInitialInstanceJSFunctor | null;
  _isDeleted: boolean = false;

  wasUsed: boolean = false;

  _temporaryRectangle: Rectangle = new Rectangle();
  _temporaryRectanglePath: Polygon = [
    [0, 0],
    [0, 0],
    [0, 0],
    [0, 0],
  ];

  /**
   * The render texture where the whole 2D layer is rendered.
   * The render texture is then used for lighting (if it's a light layer)
   * or to be rendered in a 3D scene (for a 2D+3D layer).
   */
  _renderTexture: PIXI.RenderTexture | null = null;

  // Width, height and resolution are tracked when a render texture is used.
  _oldWidth: number | null = null;
  _oldHeight: number | null = null;
  _oldResolution: number | null = null;

  // For a 3D (or 2D+3D) layer:
  _view3D: PIXI3D.View3D | null = null;
  _camera3D: PIXI3D.Camera3D | null = null;
  _scene3DContainer: PIXI3D.Container3D | null = null;
  _container3D: PIXI3D.Container3D | null = null;
  _planeGeometry3D: PIXI3D.PlaneGeometry | null = null;
  _planeMaterial3D: PIXI3D.BaseMaterial3D | null = null;
  _planeOpaqueMaterial3D: PIXI3D.BaseMaterial3D | null = null;
  _planeMesh3D: PIXI3D.Mesh3D | null = null;
  _planeOpaqueMesh3D: PIXI3D.Mesh3D | null = null;

  _showObjectInstancesIn3D: boolean;

  _basicProfilingCounters: BasicProfilingCounters =
    makeBasicProfilingCounters();

  constructor({
    project,
    globalObjectsContainer,
    objectsContainer,
    layer,
    viewPosition,
    instances,
    onInstanceClicked,
    onInstanceRightClicked,
    onInstanceDoubleClicked,
    onOverInstance,
    onOutInstance,
    onMoveInstance,
    onMoveInstanceEnd,
    onDownInstance,
    onUpInstance,
    pixiRenderer,
    showObjectInstancesIn3D,
  }: {
    project: gdProject;
    instances: gdInitialInstancesContainer;
    globalObjectsContainer: gdObjectsContainer | null;
    objectsContainer: gdObjectsContainer | null;
    layer: gdLayer;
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
    pixiRenderer: PIXI.Renderer;
    showObjectInstancesIn3D: boolean;
  }) {
    this.project = project;
    this.instances = instances;
    this.globalObjectsContainer = globalObjectsContainer;
    this.objectsContainer = objectsContainer;
    this.layer = layer; // /!\ Don't store any other reference.
    // `layer` can be changed at any moment (see InstancesRenderer).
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

    this.viewTopLeft = [0, 0];
    this.viewBottomRight = [0, 0];

    this.layerContainer = new PIXI.Container();
    this.pixiContainer = new PIXI.Container();
    this.pixiContainer.sortableChildren = true;
    this.layerContainer.addChild(this.pixiContainer);

    this._showObjectInstancesIn3D = showObjectInstancesIn3D;

    // Functor used to render an instance
    this.instancesRenderer = new gd.InitialInstanceJSFunctor();
    // invoke is not writable
    this.instancesRenderer.invoke = (instancePtr) => {
      // wrapPointer is not exposed
      const instance: gdInitialInstance = gd.wrapPointer(
        instancePtr,
        gd.InitialInstance
      );

      //Get the "RenderedInstance" object associated to the instance and tell it to update.
      var renderedInstance: RenderedInstance | Rendered3DInstance | null =
        this.getOrCreateRendererOfInstance(instance);
      if (!renderedInstance) return;

      const pixiObject: PIXI.Container | null =
        renderedInstance.getPixiObject();
      if (pixiObject) {
        if (renderedInstance.isRenderedIn3D()) {
          pixiObject.zIndex = instance.getZ() + renderedInstance.getDepth();
        } else {
          pixiObject.zIndex = instance.getZOrder();
        }
      }

      try {
        // "Culling" improves rendering performance of large levels
        const isVisible = this._isInstanceVisible(instance);
        if (pixiObject) {
          pixiObject.visible = isVisible;
          pixiObject.eventMode =
            this.layer.isLocked() ||
            (instance.isLocked() && instance.isSealed())
              ? 'auto'
              : 'static';
        }
        if (isVisible) {
          const objectName = instance.getObjectName();
          const time = performance.now();
          renderedInstance.update();
          const duration = performance.now() - time;

          increaseInstanceUpdate(
            this._basicProfilingCounters,
            objectName,
            duration
          );
        }

        if (renderedInstance instanceof Rendered3DInstance) {
          const object3D = renderedInstance.get3DObject();
          if (object3D) {
            object3D.visible = isVisible;
            if (this._container3D && object3D.parent !== this._container3D) {
              this._container3D.addChild(object3D);
            }
          }
        }
      } catch (error) {
        if (error instanceof TypeError) {
          // When reloading a texture when a resource changed externally, rendering
          // an instance could crash when trying to access a non-existent PIXI base texture.
          // The error is not propagated in order to avoid a crash at the SceneEditor level.
          // See https://github.com/4ian/GDevelop/issues/5802.
          console.error(
            `An error occurred when rendering instance for object ${instance.getObjectName()}:`,
            error
          );
          return;
        }
        throw error;
      } finally {
        renderedInstance.wasUsed = true;
      }
    };

    // TODO (3D) Should it handle preference changes without needing to reopen tabs?
    if (this._showObjectInstancesIn3D) {
      this._setup3dRendering(pixiRenderer);
    }
  }

  getLayerContainer(): PIXI.Container {
    return this.layerContainer;
  }

  getPixiContainer(): PIXI.Container {
    return this.pixiContainer;
  }

  getView3D(): PIXI3D.View3D | null {
    return this._view3D;
  }

  getCamera3D(): PIXI3D.Camera3D | null {
    return this._camera3D;
  }

  getContainer3D(): PIXI3D.Container3D | null {
    return this._container3D;
  }

  getPlaneMesh3D(): PIXI3D.Mesh3D | null {
    return this._planeMesh3D;
  }

  getPlaneOpaqueMesh3D(): PIXI3D.Mesh3D | null {
    return this._planeOpaqueMesh3D;
  }

  getRendererOfInstance(
    instance: gdInitialInstance
  ): RenderedInstance | Rendered3DInstance | null {
    if (!this.renderedInstances.hasOwnProperty(instance.ptr)) return null;
    return this.renderedInstances[instance.ptr];
  }

  getUnrotatedInstanceLeft = (instance: gdInitialInstance): number => {
    return (
      instance.getX() -
      (this.renderedInstances[instance.ptr]
        ? this.renderedInstances[instance.ptr].getOriginX()
        : 0)
    );
  };

  getUnrotatedInstanceTop = (instance: gdInitialInstance): number => {
    return (
      instance.getY() -
      (this.renderedInstances[instance.ptr]
        ? this.renderedInstances[instance.ptr].getOriginY()
        : 0)
    );
  };

  getUnrotatedInstanceZMin = (instance: gdInitialInstance): number => {
    return (
      instance.getZ() -
      // 3D objects Z position is always the "Z min":
      // (this.renderedInstances[instance.ptr]
      //   ? this.renderedInstances[instance.ptr].getOriginZ()
      //   : 0)
      0
    );
  };

  getUnrotatedInstanceSize = (
    instance: gdInitialInstance
  ): [number, number, number] => {
    const renderedInstance = this.getOrCreateRendererOfInstance(instance);
    const hasCustomSize = instance.hasCustomSize();
    const hasCustomDepth = instance.hasCustomDepth();
    const width = hasCustomSize
      ? instance.getCustomWidth()
      : renderedInstance
        ? renderedInstance.getDefaultWidth()
        : 0;
    const height = hasCustomSize
      ? instance.getCustomHeight()
      : renderedInstance
        ? renderedInstance.getDefaultHeight()
        : 0;
    const depth = hasCustomDepth
      ? instance.getCustomDepth()
      : renderedInstance
        ? renderedInstance.getDefaultDepth()
        : 0;

    return [width, height, depth];
  };

  getUnrotatedInstanceAABB(
    instance: gdInitialInstance,
    bounds: Rectangle
  ): Rectangle {
    const size = this.getUnrotatedInstanceSize(instance);
    const left = this.getUnrotatedInstanceLeft(instance);
    const top = this.getUnrotatedInstanceTop(instance);
    const zMin = this.getUnrotatedInstanceZMin(instance);
    const right = left + size[0];
    const bottom = top + size[1];
    const zMax = zMin + size[2];

    bounds.set({ left, top, right, bottom, zMin, zMax });
    return bounds;
  }

  getInstanceAABB(instance: gdInitialInstance, bounds: Rectangle): Rectangle {
    const angle = (instance.getAngle() * Math.PI) / 180;
    const isFlippedX = instance.isFlippedX();
    const isFlippedY = instance.isFlippedY();
    if (angle === 0 && !isFlippedX && !isFlippedY) {
      return this.getUnrotatedInstanceAABB(instance, bounds);
    }

    const size = this.getUnrotatedInstanceSize(instance);

    // Compute the rotated rectangle of the instance, so we can then
    // compute the new, unrotated AABB out of it.
    const rotatedRectangle = this._temporaryRectanglePath;
    {
      const unrotatedLeft = this.getUnrotatedInstanceLeft(instance);
      const unrotatedTop = this.getUnrotatedInstanceTop(instance);
      const unrotatedRight = unrotatedLeft + size[0];
      const unrotatedBottom = unrotatedTop + size[1];

      rotatedRectangle[0][0] = unrotatedLeft;
      rotatedRectangle[0][1] = unrotatedTop;

      rotatedRectangle[1][0] = unrotatedLeft;
      rotatedRectangle[1][1] = unrotatedBottom;

      rotatedRectangle[2][0] = unrotatedRight;
      rotatedRectangle[2][1] = unrotatedBottom;

      rotatedRectangle[3][0] = unrotatedRight;
      rotatedRectangle[3][1] = unrotatedTop;

      let centerX = undefined;
      let centerY = undefined;

      if (this.renderedInstances[instance.ptr]) {
        centerX =
          unrotatedLeft + this.renderedInstances[instance.ptr].getCenterX();
        centerY =
          unrotatedTop + this.renderedInstances[instance.ptr].getCenterY();
      }

      if (centerX === undefined || centerY === undefined) {
        centerX = (rotatedRectangle[0][0] + rotatedRectangle[2][0]) / 2;
        centerY = (rotatedRectangle[0][1] + rotatedRectangle[2][1]) / 2;
      }

      flipPolygon(rotatedRectangle, centerX, centerY, isFlippedX, isFlippedY);
      rotatePolygon(rotatedRectangle, centerX, centerY, angle);
    }

    // Compute the new, unrotated AABB from the rotated rectangle of the instance.
    let left = Number.MAX_VALUE;
    let right = -Number.MAX_VALUE;
    let top = Number.MAX_VALUE;
    let bottom = -Number.MAX_VALUE;
    for (let i = 0, len = rotatedRectangle.length; i < len; ++i) {
      left = Math.min(left, rotatedRectangle[i][0]);
      right = Math.max(right, rotatedRectangle[i][0]);
      top = Math.min(top, rotatedRectangle[i][1]);
      bottom = Math.max(bottom, rotatedRectangle[i][1]);
    }

    // Add the 3D coordinates, for which rotation is not considered
    // (but could be if we have a full 3D editor one day).
    const zMin = this.getUnrotatedInstanceZMin(instance);
    const zMax = zMin + size[2];

    bounds.set({ left, top, right, bottom, zMin, zMax });
    return bounds;
  }

  getOrCreateRendererOfInstance = (
    instance: gdInitialInstance
  ): RenderedInstance | Rendered3DInstance => {
    var renderedInstance = this.renderedInstances[instance.ptr];
    if (renderedInstance === undefined) {
      //No renderer associated yet, the instance must have been just created!...
      const associatedObjectName = instance.getObjectName();
      const associatedObject = getObjectByName(
        this.globalObjectsContainer,
        this.objectsContainer,
        associatedObjectName
      );
      //...so let's create a renderer.
      if (associatedObject) {
        renderedInstance = this.renderedInstances[instance.ptr] =
          ObjectsRenderingService.createNewInstanceRenderer(
            this.project,
            instance,
            associatedObject.getConfiguration(),
            this.pixiContainer,
            this._container3D
          );
      } else {
        renderedInstance = this.renderedInstances[instance.ptr] =
          ObjectsRenderingService.createNewUnknownInstanceRenderer(
            this.project,
            instance,
            this.pixiContainer
          );
      }

      const pixiObject = renderedInstance._pixiObject;
      if (pixiObject) {
        pixiObject.eventMode = 'static';
        panable(pixiObject);
        makeDoubleClickable(pixiObject);
        pixiObject.addEventListener('click', (event) => {
          const originalEvent =
            event.originalEvent as unknown as PIXI.FederatedPointerEvent;
          if (originalEvent.button === 0) this.onInstanceClicked(instance);
        });
        pixiObject.addEventListener('doubleclick', () => {
          this.onInstanceDoubleClicked(instance);
        });
        pixiObject.addEventListener('mouseover', () => {
          this.onOverInstance(instance);
        });
        pixiObject.addEventListener(
          'mousedown',
          (event: PIXI.FederatedPointerEvent) => {
            const originalEvent =
              event.originalEvent as unknown as PIXI.FederatedPointerEvent;
            if (originalEvent.button === 0) {
              const viewPoint = event.global;
              const scenePoint = this.viewPosition.toSceneCoordinates(
                viewPoint.x,
                viewPoint.y
              );
              this.onDownInstance(instance, scenePoint[0], scenePoint[1]);
            }
          }
        );
        pixiObject.addEventListener(
          'mouseup',
          (event: PIXI.FederatedPointerEvent) => {
            const originalEvent =
              event.originalEvent as unknown as PIXI.FederatedPointerEvent;
            if (originalEvent.button === 0) {
              const viewPoint = event.global;
              const scenePoint = this.viewPosition.toSceneCoordinates(
                viewPoint.x,
                viewPoint.y
              );
              this.onUpInstance(instance, scenePoint[0], scenePoint[1]);
            }
          }
        );
        pixiObject.addEventListener('rightclick', (interactionEvent) => {
          const viewPoint = interactionEvent.global;
          const event =
            interactionEvent.originalEvent as unknown as PIXI.FederatedPointerEvent;

          // First select the instance
          const scenePoint = this.viewPosition.toSceneCoordinates(
            viewPoint.x,
            viewPoint.y
          );
          this.onDownInstance(instance, scenePoint[0], scenePoint[1]);

          // Then call right click callback
          if (this.onInstanceRightClicked) {
            this.onInstanceRightClicked({
              offsetX: event.offsetX,
              offsetY: event.offsetY,
              x: event.clientX,
              y: event.clientY,
            });
          }

          return false;
        });
        pixiObject.addEventListener('touchstart', (event) => {
          if (
            shouldBeHandledByPinch(event.originalEvent as unknown as TouchEvent)
          ) {
            return;
          }

          const viewPoint = event.global;
          const scenePoint = this.viewPosition.toSceneCoordinates(
            viewPoint.x,
            viewPoint.y
          );
          this.onDownInstance(instance, scenePoint[0], scenePoint[1]);
        });
        pixiObject.addEventListener('touchend', (event) => {
          if (
            shouldBeHandledByPinch(event.originalEvent as unknown as TouchEvent)
          ) {
            return;
          }

          const viewPoint = event.global;
          const scenePoint = this.viewPosition.toSceneCoordinates(
            viewPoint.x,
            viewPoint.y
          );
          this.onUpInstance(instance, scenePoint[0], scenePoint[1]);
        });
        pixiObject.addEventListener('mouseout', () => {
          this.onOutInstance(instance);
        });
        pixiObject.on('panmove', (event: PanMoveEvent) => {
          if (
            shouldBeHandledByPinch(
              event.data && (event.data.originalEvent as unknown as TouchEvent)
            )
          ) {
            return;
          }

          this.onMoveInstance(instance, event.deltaX, event.deltaY);
        });
        pixiObject.addEventListener('panend', (event) => {
          this.onMoveInstanceEnd();
        });
      }
    }

    return renderedInstance;
  };

  /**
   * This returns true if an instance is visible according to the viewPosition.
   * The approach is a naive bounding box testing but save rendering time on large
   * levels (though this could be improved with spatial partitioning).
   */
  _isInstanceVisible(instance: gdInitialInstance): boolean {
    const aabb = this.getInstanceAABB(instance, this._temporaryRectangle);
    if (
      aabb.left + aabb.width() < this.viewTopLeft[0] ||
      aabb.top + aabb.height() < this.viewTopLeft[1] ||
      aabb.left > this.viewBottomRight[0] ||
      aabb.top > this.viewBottomRight[1]
    )
      return false;

    return true;
  }

  _computeViewBounds() {
    /**
     * Add a margin around the view. Culling will hide PIXI and 3D objects,
     * and hidden objects won't respond to events.
     * Hence, this margin allows for two things:
     * - it allows the cursor to go slightly out of the canvas when moving an
     *   instance, and still have the instance to follow the cursor.
     * - 3D objects, depending on their shape and orientation, should appear
     *   on the screen even though their coordinates are off the view. This margin
     *   should cover most of the cases.
     */
    const margin = 1000;
    this.viewTopLeft = this.viewPosition.toSceneCoordinates(-margin, -margin);
    this.viewBottomRight = this.viewPosition.toSceneCoordinates(
      this.viewPosition.getWidth() + margin,
      this.viewPosition.getHeight() + margin
    );
  }

  render() {
    if (this._isDeleted || !this.instancesRenderer) return;
    resetBasicProfilingCounters(this._basicProfilingCounters);

    this._computeViewBounds();
    this.instances.iterateOverInstancesWithZOrdering(
      // gd.castObject is not supporting typings.
      this.instancesRenderer,
      this.layer.getName()
    );
    this._updateVisibility();
    this._destroyUnusedInstanceRenderers();
    // Even a 2D-only HUD is projected onto a plane in the editor. Keep its
    // colors unchanged unless this layer also contains 3D instances.
    if (this._view3D && this._container3D) {
      const toneMapping =
        this._container3D.children.length &&
        this.layer.getRenderingType() !== '2d'
          ? default3DLighting.toneMapping
          : 'none';
      if (this._view3D.toneMapping !== toneMapping) {
        this._view3D.toneMapping = toneMapping;
      }
    }
  }

  getBasicProfilingCounters(): BasicProfilingCounters {
    return this._basicProfilingCounters;
  }

  /**
   * Create @pixi/3d objects for 3D rendering of this layer.
   */
  _setup3dRendering(pixiRenderer: PIXI.Renderer): void {
    if (this._view3D || this._container3D || this._camera3D) {
      throw new Error(
        'Tried to setup 3D rendering for a layer that is already set up.'
      );
    }

    const camera3D = new PIXI3D.Camera3D({
      fov: 45,
      near: 3,
      far: 2000,
    });
    this._camera3D = camera3D;

    const view3D = new PIXI3D.View3D({
      width: pixiRenderer.screen.width || 100,
      height: pixiRenderer.screen.height || 100,
      camera: camera3D,
    });
    setupDefault3DPreviewLighting(view3D, 'Z+');
    // Keep 2D instance picking working over the full-screen View3D.
    view3D.eventMode = 'none';
    this._view3D = view3D;
    this.layerContainer.addChildAt(view3D, 0);

    // Mirror Y axis to match 2D PixiJS coordinates (Y down). Keep `_container3D`
    // at unit scale under `_scene3DContainer` alongside the 2D-in-3D plane mesh.
    const scene3DContainer = new PIXI3D.Container3D();
    scene3DContainer.scale.y = -1;
    view3D.root.addChild(scene3DContainer);
    this._scene3DContainer = scene3DContainer;

    const container3D = new PIXI3D.Container3D();
    scene3DContainer.addChild(container3D);
    this._container3D = container3D;

    this._createPixiRenderTexture(pixiRenderer);

    const baseColorTexture = this._renderTexture || PIXI.Texture.EMPTY;
    const planeGeometry3D = new PIXI3D.PlaneGeometry({
      width: 1,
      height: 1,
      flipV: false,
    });
    const planeMaterial3D = createPlane2DBlendMaterial(PIXI3D, {
      baseColorTexture,
    });
    const planeOpaqueMaterial3D = createPlane2DOpaqueMaterial(PIXI3D, {
      baseColorTexture,
    });
    const planeMesh3D = new PIXI3D.Mesh3D({
      geometry: planeGeometry3D,
      material: planeMaterial3D,
      castShadow: false,
      receiveShadow: false,
    });
    const planeOpaqueMesh3D = new PIXI3D.Mesh3D({
      geometry: planeGeometry3D,
      material: planeOpaqueMaterial3D,
      castShadow: false,
      receiveShadow: false,
    });
    planeMesh3D.addChild(planeOpaqueMesh3D);
    scene3DContainer.addChild(planeMesh3D);
    this._planeGeometry3D = planeGeometry3D;
    this._planeMaterial3D = planeMaterial3D;
    this._planeOpaqueMaterial3D = planeOpaqueMaterial3D;
    this._planeMesh3D = planeMesh3D;
    this._planeOpaqueMesh3D = planeOpaqueMesh3D;
  }

  /**
   * Create the PixiJS RenderTexture used to render the 2D layer into 3D.
   */
  _createPixiRenderTexture(pixiRenderer: PIXI.Renderer | null): void {
    if (!pixiRenderer || pixiRenderer.type !== PIXI.RendererType.WEBGL) {
      return;
    }
    if (this._renderTexture) {
      console.error(
        'Tried to create a PixiJS RenderTexture for a layer that already has one.'
      );
      return;
    }

    this._oldWidth = pixiRenderer.screen.width;
    this._oldHeight = pixiRenderer.screen.height;
    const width = this._oldWidth;
    const height = this._oldHeight;
    const resolution = pixiRenderer.resolution;
    this._oldResolution = resolution;
    this._renderTexture = PIXI.RenderTexture.create({
      // A size of 0 is forbidden by Pixi.
      width: width || 100,
      height: height || 100,
      resolution,
      scaleMode:
        this.project.getScaleMode() === 'nearest' ? 'nearest' : 'linear',
      dynamic: true,
    });
  }

  /**
   * Render the layer on the PixiJS RenderTexture.
   */
  renderOnPixiRenderTexture(pixiRenderer: PIXI.Renderer) {
    if (pixiRenderer.type !== PIXI.RendererType.WEBGL) {
      return;
    }
    if (!this._renderTexture) {
      this._createPixiRenderTexture(pixiRenderer);
      if (this._renderTexture) {
        if (this._planeMaterial3D) {
          this._planeMaterial3D.textures.baseColor = this._renderTexture;
        }
        if (this._planeOpaqueMaterial3D) {
          this._planeOpaqueMaterial3D.textures.baseColor = this._renderTexture;
        }
      }
    }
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
      // A size of 0 is forbidden by Pixi.
      this._renderTexture.resize(targetWidth, targetHeight, resolution);
      this._oldWidth = targetWidth;
      this._oldHeight = targetHeight;
      this._oldResolution = resolution;
    }

    const wasVisible = this.pixiContainer.visible;
    const prevAlpha = this.pixiContainer.alpha;
    this.pixiContainer.visible = true;
    this.pixiContainer.alpha = 1;
    pixiRenderer.render({
      container: this.pixiContainer,
      target: this._renderTexture,
      clear: true,
      clearColor: [0, 0, 0, 0],
    });
    this.pixiContainer.alpha = prevAlpha;
    this.pixiContainer.visible = wasVisible;
  }

  _updateVisibility() {
    const isVisible = this.layer.getVisibility();
    this.layerContainer.visible = isVisible;
    this.pixiContainer.visible = isVisible;
    if (this._view3D) {
      this._view3D.visible = isVisible;
    }
  }

  /**
   * Delete instance renderers of the specified objects, which will then be recreated during
   * the next render.
   * @param {string} objectName The name of the object for which instance must be re-rendered.
   */
  resetInstanceRenderersFor(objectName: string) {
    for (let s in this.renderedInstances) {
      let i = Number(s);
      if (this.renderedInstances.hasOwnProperty(i)) {
        const renderedInstance = this.renderedInstances[i];
        if (renderedInstance.getInstance().getObjectName() === objectName) {
          renderedInstance.onRemovedFromScene();
          if (!renderedInstance._wasDestroyed)
            console.error(
              'Rendered instance was not marked as destroyed by onRemovedFromScene - verify the implementation.',
              renderedInstance
            );
          delete this.renderedInstances[i];
        } else {
          // The renderer might be a custom object that contains a child of
          // the changed object: recurse so its descendants are reset too.
          renderedInstance.resetInstanceRenderersFor(objectName);
        }
      }
    }
  }

  /**
   * Remove rendered instances that are not associated to any instance anymore
   * (this can happen after an instance has been deleted).
   */
  _destroyUnusedInstanceRenderers() {
    for (let s in this.renderedInstances) {
      let i = Number(s);
      if (this.renderedInstances.hasOwnProperty(i)) {
        const renderedInstance = this.renderedInstances[i];
        if (!renderedInstance.wasUsed) {
          renderedInstance.onRemovedFromScene();
          if (!renderedInstance._wasDestroyed)
            console.error(
              'Rendered instance was not marked as destroyed by onRemovedFromScene - verify the implementation.',
              renderedInstance
            );
          delete this.renderedInstances[i];
        } else renderedInstance.wasUsed = false;
      }
    }
  }

  delete() {
    if (this._isDeleted) return;
    this._isDeleted = true;

    // Destroy all instances
    for (let s in this.renderedInstances) {
      let i = Number(s);
      if (this.renderedInstances.hasOwnProperty(i)) {
        const renderedInstance = this.renderedInstances[i];
        renderedInstance.onRemovedFromScene(); // TODO: pass argument to tell it's even worth removing from container?
        delete this.renderedInstances[i];
      }
    }
    this.renderedInstances = {};

    // Destroy 3D planes and view before destroying `_renderTexture` so
    // `_planeMaterial3D`, `_planeOpaqueMaterial3D` and `_view3D` never
    // reference a destroyed texture.
    if (this._planeOpaqueMesh3D) {
      this._planeOpaqueMesh3D.destroy({
        geometry: false,
        material: true,
        texture: false,
      });
      this._planeOpaqueMesh3D = null;
      this._planeOpaqueMaterial3D = null;
    } else if (this._planeOpaqueMaterial3D) {
      this._planeOpaqueMaterial3D.destroy();
      this._planeOpaqueMaterial3D = null;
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
      this._container3D = null;
    }
    this._camera3D = null;
    if (this._renderTexture) {
      this._renderTexture.destroy(true);
      this._renderTexture = null;
    }

    // Destroy 2D containers and any leftover Graphics contexts without
    // destroying shared object textures.
    if (!this.pixiContainer.destroyed) {
      this.pixiContainer.destroy({
        children: true,
        context: true,
        texture: false,
      });
    }
    if (!this.layerContainer.destroyed) {
      this.layerContainer.removeFromParent();
      this.layerContainer.destroy({
        children: true,
        context: true,
        texture: false,
      });
    }

    // Destroy the object iterating on instances
    if (this.instancesRenderer) {
      this.instancesRenderer.delete();
      this.instancesRenderer = null;
    }
  }
}
