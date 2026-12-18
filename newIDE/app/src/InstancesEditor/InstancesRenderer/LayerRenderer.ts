import panable, { type PanMoveEvent } from '../../Utils/PixiSimpleGesture/pan';
import ObjectsRenderingService from '../../ObjectsRendering/ObjectsRenderingService';
import RenderedInstance from '../../ObjectsRendering/Renderers/RenderedInstance';
import getObjectByName from '../../Utils/GetObjectByName';
import ViewPosition from '../ViewPosition';

import * as PIXI from 'pixi.js';
import * as PIXI3D from '@pixi/3d';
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
export type EditorWorld3D = { view: PIXI3D.View3D; root: PIXI3D.Container3D };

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

  private _world: EditorWorld3D | null;
  _container3D: PIXI3D.Container3D | null = null;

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
    world,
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
    world: EditorWorld3D | null;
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

    this._world = world;
    if (world) {
      this._container3D = new PIXI3D.Container3D();
      world.root.addChild(this._container3D);
    }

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
        const isVisible = this.spatialView
          ? !!this._container3D
          : this._isInstanceVisible(instance);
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
  }

  getLayerContainer(): PIXI.Container {
    return this.layerContainer;
  }

  getPixiContainer(): PIXI.Container {
    return this.pixiContainer;
  }

  getView3D(): PIXI3D.View3D | null {
    return this._world?.view ?? null;
  }

  getCamera3D(): PIXI3D.Camera3D | null {
    return this._world?.view.camera ?? null;
  }

  getContainer3D(): PIXI3D.Container3D | null {
    return this._container3D;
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

  private spatialView = false;

  render(spatialView = false) {
    this.spatialView = spatialView;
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
  }

  getBasicProfilingCounters(): BasicProfilingCounters {
    return this._basicProfilingCounters;
  }

  _updateVisibility() {
    const isVisible = this.layer.getVisibility();
    this.layerContainer.visible = isVisible && !this.spatialView;
    this.pixiContainer.visible = isVisible;
    if (this._container3D) {
      this._container3D.visible = isVisible;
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

    this._container3D?.destroy({ children: true });
    this._container3D = null;
    this._world = null;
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
