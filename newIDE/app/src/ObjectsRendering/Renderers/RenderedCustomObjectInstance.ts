import RenderedInstance from './RenderedInstance';
import Rendered3DInstance from './Rendered3DInstance';
import RenderedUnknownInstance from './RenderedUnknownInstance';
import PixiResourcesLoader from '../PixiResourcesLoader';
import ResourcesLoader from '../../ResourcesLoader';
import ObjectsRenderingService from '../ObjectsRenderingService';
import {
  getLayoutedRenderedInstance,
  LayoutedInstance,
  type LayoutedParent,
} from './CustomObjectLayoutingModel';
import { mapVector } from '../../Utils/MapFor';
import * as PIXI from 'pixi.js';
import * as PIXI3D from '@pixi/3d';
import { setNodeRotationZYX } from '../Pixi3DMath';

const gd: libGDevelop = global.gd;

const getEventBasedObject = (
  project: gdProject,
  customObjectConfiguration: gdCustomObjectConfiguration
): gdEventsBasedObject | null => {
  const type = customObjectConfiguration.getType();
  return project.hasEventsBasedObject(type)
    ? project.getEventsBasedObject(type)
    : null;
};

const getVariant = (
  eventBasedObject: gdEventsBasedObject,
  customObjectConfiguration: gdCustomObjectConfiguration
): gdEventsBasedObjectVariant => {
  const variants = eventBasedObject.getVariants();
  const variantName = customObjectConfiguration.getVariantName();
  return variants.hasVariantNamed(variantName)
    ? variants.getVariant(variantName)
    : eventBasedObject.getDefaultVariant();
};

const getChildObjectConfiguration = (
  childObjectName: string,
  eventBasedObject: gdEventsBasedObject,
  customObjectConfiguration: gdCustomObjectConfiguration,
  variant: gdEventsBasedObjectVariant
): gdObjectConfiguration | null => {
  // Legacy events-based objects don't have any instance in their default
  // variant since there wasn't a graphical editor at the time.
  // In this case, the editor doesn't allow to choose a variant, but a
  // variant may have stayed after a user rolled back the extension.
  // This variant must be ignored to match what the editor shows.
  if (
    customObjectConfiguration.isForcedToOverrideEventsBasedObjectChildrenConfiguration() ||
    (variant === eventBasedObject.getDefaultVariant() &&
      customObjectConfiguration.isMarkedAsOverridingEventsBasedObjectChildrenConfiguration())
  ) {
    return customObjectConfiguration.getChildObjectConfiguration(
      childObjectName
    );
  }
  const childObjects = variant.getObjects();
  return childObjects.hasObjectNamed(childObjectName)
    ? childObjects.getObject(childObjectName).getConfiguration()
    : null;
};

type PropertyMappingRule = {
  targetChild: string;
  targetProperty: string;
  sourceProperty: string;
};

const getPropertyMappingRules = (
  eventBasedObject: gdEventsBasedObject
): Array<PropertyMappingRule> => {
  const properties = eventBasedObject.getPropertyDescriptors();
  if (!properties.has('_PropertyMapping')) {
    return [];
  }
  return mapVector(
    properties.get('_PropertyMapping').getChoices(),
    (choice) => {
      const mapping = choice.getValue().split('=');
      if (mapping.length < 2) {
        return null;
      }
      const targetPath = mapping[0].split('.');
      if (mapping.length < 2) {
        return null;
      }
      return {
        targetChild: targetPath[0],
        targetProperty: targetPath[1],
        sourceProperty: mapping[1],
      };
    }
  ).filter((rule): rule is PropertyMappingRule => Boolean(rule));
};

/**
 * Renderer for gd.CustomObject (the class is not exposed to newIDE)
 */
export default class RenderedCustomObjectInstance
  extends Rendered3DInstance<PIXI.Container, PIXI3D.Container3D>
  implements LayoutedParent<RenderedInstance | Rendered3DInstance>
{
  _isRenderedIn3D = false;

  /** Functor used to render an instance */
  instancesRenderer: gdInitialInstanceJSFunctor | null = null;

  layoutedInstances: Map<number, LayoutedInstance> = new Map();
  renderedInstances: Map<number, RenderedInstance | Rendered3DInstance> =
    new Map();
  _layerContainers: Map<string, PIXI.Container> = new Map();
  _currentLayerContainer: PIXI.Container | null = null;
  _propertyMappingRules: Array<PropertyMappingRule> = [];

  constructor(
    project: gdProject,
    instance: gdInitialInstance,
    associatedObjectConfiguration: gdObjectConfiguration,
    pixiContainer: PIXI.Container,
    container3D: PIXI3D.Container3D | null,
    pixiResourcesLoader: typeof PixiResourcesLoader,
    getPropertyOverridings: (() => Map<string, string>) | null = null
  ) {
    super(
      project,
      instance,
      associatedObjectConfiguration,
      pixiContainer,
      container3D,
      pixiResourcesLoader,
      getPropertyOverridings
    );

    // Setup the PIXI object:
    this._pixiObject = new PIXI.Container();
    this._pixiObject.sortableChildren = true;
    this._pixiContainer.addChild(this._pixiObject);

    if (this._container3D) {
      // No 3D container means the instance should only be rendered in 2D.
      const object3D = new PIXI3D.Container3D();
      this._container3D.addChild(object3D);
      this._object3D = object3D;
    }

    const customObjectConfiguration = gd.asCustomObjectConfiguration(
      associatedObjectConfiguration
    );
    const eventBasedObject = getEventBasedObject(
      project,
      customObjectConfiguration
    );
    if (!eventBasedObject) {
      return;
    }
    this._propertyMappingRules = getPropertyMappingRules(eventBasedObject);
    this._isRenderedIn3D = eventBasedObject.isRenderedIn3D();

    // Functor used to render an instance
    this.instancesRenderer = new gd.InitialInstanceJSFunctor();
    // invoke is not writable
    this.instancesRenderer.invoke = (instancePtr: number) => {
      // wrapPointer is not exposed
      const instance: gdInitialInstance = gd.wrapPointer(
        instancePtr,
        gd.InitialInstance
      );

      //Get the "RenderedInstance" object associated to the instance and tell it to update.
      const renderedInstance: RenderedInstance | Rendered3DInstance | null =
        eventBasedObject.isInnerAreaFollowingParentSize()
          ? getLayoutedRenderedInstance(this, instance)
          : this.getRendererOfInstance(instance);

      if (!renderedInstance) return;

      const pixiObject: PIXI.Container | null =
        renderedInstance.getPixiObject();
      if (pixiObject) {
        const targetLayerContainer =
          this._currentLayerContainer ||
          this._getOrCreateLayerContainer(instance.getLayer());
        if (pixiObject.parent !== targetLayerContainer) {
          targetLayerContainer.addChild(pixiObject);
        }
        renderedInstance._pixiContainer = targetLayerContainer;
        if (renderedInstance.isRenderedIn3D()) {
          pixiObject.zIndex = instance.getZ() + renderedInstance.getDepth();
        } else {
          pixiObject.zIndex = instance.getZOrder();
        }
      }

      try {
        // TODO: should we do culling here?
        // "Culling" improves rendering performance of large levels
        const isVisible = true; // this._isInstanceVisible(instance);
        if (pixiObject) {
          pixiObject.visible = isVisible;
          pixiObject.eventMode = 'passive';
        }
        if (isVisible) renderedInstance.update();

        if (renderedInstance instanceof Rendered3DInstance) {
          const object3D = renderedInstance.get3DObject();
          if (object3D) {
            object3D.visible = isVisible;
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

  _getChildObjectConfiguration = (
    childObjectName: string
  ): gdObjectConfiguration | null => {
    const customObjectConfiguration = gd.asCustomObjectConfiguration(
      this._associatedObjectConfiguration
    );
    const eventBasedObject = getEventBasedObject(
      this._project,
      customObjectConfiguration
    );
    if (!eventBasedObject) {
      return null;
    }
    const variant = getVariant(eventBasedObject, customObjectConfiguration);
    if (!variant) {
      return null;
    }
    return getChildObjectConfiguration(
      childObjectName,
      eventBasedObject,
      customObjectConfiguration,
      variant
    );
  };

  getRendererOfInstance = (
    instance: gdInitialInstance
  ): RenderedInstance | Rendered3DInstance => {
    let renderedInstance = this.renderedInstances.get(instance.ptr);
    if (!renderedInstance) {
      // No renderer associated yet, the instance must have been just created!...

      const customObjectConfiguration = gd.asCustomObjectConfiguration(
        this._associatedObjectConfiguration
      );
      // Apply property mapping rules on the child instance.
      const getChildPropertyOverridings = () => {
        const childPropertyOverridings = new Map<string, string>();

        const propertyOverridings = this.getPropertyOverridings();
        const customObjectProperties =
          customObjectConfiguration.getProperties();
        for (const propertyMappingRule of this._propertyMappingRules) {
          if (propertyMappingRule.targetChild !== instance.getObjectName()) {
            continue;
          }
          const sourceValue =
            propertyOverridings &&
            propertyOverridings.has(propertyMappingRule.sourceProperty)
              ? propertyOverridings.get(propertyMappingRule.sourceProperty)
              : customObjectProperties
                  .get(propertyMappingRule.sourceProperty)
                  .getValue();
          if (sourceValue !== undefined) {
            childPropertyOverridings.set(
              propertyMappingRule.targetProperty,
              sourceValue
            );
          }
        }
        return childPropertyOverridings;
      };
      //...so let's create a renderer.
      const childObjectConfiguration = this._getChildObjectConfiguration(
        instance.getObjectName()
      );
      const layerContainer =
        this._currentLayerContainer ||
        this._getOrCreateLayerContainer(instance.getLayer());
      renderedInstance = childObjectConfiguration
        ? ObjectsRenderingService.createNewInstanceRenderer(
            this._project,
            instance,
            childObjectConfiguration,
            layerContainer,
            this._object3D,
            getChildPropertyOverridings
          )
        : new RenderedUnknownInstance(
            this._project,
            instance,
            // It's not actually used.
            null,
            layerContainer,
            PixiResourcesLoader
          );
      this.renderedInstances.set(instance.ptr, renderedInstance);
    }
    return renderedInstance;
  };

  _getOrCreateLayerContainer = (
    layerName: string,
    layerIndex?: number
  ): PIXI.Container => {
    let layerContainer = this._layerContainers.get(layerName);
    if (!layerContainer) {
      layerContainer = new PIXI.Container();
      layerContainer.sortableChildren = true;
      if (layerIndex !== undefined) {
        layerContainer.zIndex = layerIndex;
      } else {
        const variant = this.getVariant();
        const layers = variant ? variant.getLayers() : null;
        layerContainer.zIndex =
          layers && layers.hasLayerNamed(layerName)
            ? layers.getLayerPosition(layerName)
            : 0;
      }
      this._layerContainers.set(layerName, layerContainer);
      if (this._pixiObject) {
        this._pixiObject.addChild(layerContainer);
      }
    } else if (layerIndex !== undefined) {
      layerContainer.zIndex = layerIndex;
    }
    return layerContainer;
  };

  _removeUnusedLayerContainers(visibleLayerNames: Set<string>): void {
    for (const [layerName, layerContainer] of Array.from(
      this._layerContainers
    )) {
      if (!visibleLayerNames.has(layerName)) {
        this._layerContainers.delete(layerName);
        if (!layerContainer.destroyed) {
          layerContainer.destroy({
            children: true,
            context: true,
            texture: false,
          });
        }
      }
    }
  }

  getLayoutedInstance = (instance: gdInitialInstance): LayoutedInstance => {
    let layoutedInstance = this.layoutedInstances.get(instance.ptr);
    if (!layoutedInstance) {
      layoutedInstance = new LayoutedInstance(instance);
      this.layoutedInstances.set(instance.ptr, layoutedInstance);
    }
    return layoutedInstance;
  };

  /**
   * Tear down child renderers for the given object name so they get recreated
   * with fresh resources on the next render. Recurse into nested custom
   * objects so descendants are reset too.
   */
  resetInstanceRenderersFor(objectName: string): void {
    // Iterate over a snapshot since we mutate the map.
    for (const [ptr, renderedInstance] of Array.from(this.renderedInstances)) {
      if (renderedInstance.getInstance().getObjectName() === objectName) {
        renderedInstance.onRemovedFromScene();
        this.renderedInstances.delete(ptr);
        this.layoutedInstances.delete(ptr);
      } else {
        renderedInstance.resetInstanceRenderersFor(objectName);
      }
    }
  }

  /**
   * Remove rendered instances that are not associated to any instance anymore
   * (this can happen after an instance has been deleted).
   */
  _destroyUnusedInstanceRenderers() {
    for (const [i, renderedInstance] of this.renderedInstances) {
      if (!renderedInstance.wasUsed) {
        renderedInstance.onRemovedFromScene();
        if (!renderedInstance._wasDestroyed)
          console.error(
            'Rendered instance was not marked as destroyed by onRemovedFromScene - verify the implementation.',
            renderedInstance
          );

        this.renderedInstances.delete(i);
        this.layoutedInstances.delete(i);
      }
      renderedInstance.wasUsed = false;
    }
  }

  isRenderedIn3D(): boolean {
    return this._isRenderedIn3D;
  }

  onRemovedFromScene(): void {
    if (this._wasDestroyed) return;
    super.onRemovedFromScene();

    // Destroy all instances
    for (const renderedInstance of this.renderedInstances.values()) {
      renderedInstance.onRemovedFromScene();
      if (!renderedInstance._wasDestroyed)
        console.error(
          'Rendered instance (of a custom object) was not marked as destroyed by onRemovedFromScene - verify the implementation.',
          renderedInstance
        );
    }
    this.renderedInstances.clear();
    this.layoutedInstances.clear();
    this._currentLayerContainer = null;
    this._layerContainers.clear();

    // Destroy the object iterating on instances
    if (this.instancesRenderer) {
      this.instancesRenderer.delete();
      this.instancesRenderer = null;
    }

    if (this._object3D) {
      this._object3D.destroy({
        children: true,
        geometry: false,
        material: false,
        texture: false,
      });
      this._object3D = null;
    }

    // Destroy the container and its per-layer containers/GraphicsContexts while keeping shared textures.
    if (this._pixiObject) {
      this._pixiObject.destroy({
        children: true,
        context: true,
        texture: false,
      });
      this._pixiObject = null;
    }
  }

  /**
   * Return a URL for thumbnail of the specified object.
   */
  static getThumbnail(
    project: gdProject,
    resourcesLoader: typeof ResourcesLoader,
    objectConfiguration: gdObjectConfiguration
  ): string {
    const customObjectConfiguration =
      gd.asCustomObjectConfiguration(objectConfiguration);
    const eventBasedObject = getEventBasedObject(
      project,
      customObjectConfiguration
    );
    if (!eventBasedObject) {
      return 'res/unknown32.png';
    }
    if (eventBasedObject.isAnimatable()) {
      const animations = customObjectConfiguration.getAnimations();

      if (
        animations.getAnimationsCount() > 0 &&
        animations.getAnimation(0).getDirectionsCount() > 0 &&
        animations.getAnimation(0).getDirection(0).getSpritesCount() > 0
      ) {
        const imageName = animations
          .getAnimation(0)
          .getDirection(0)
          .getSprite(0)
          .getImageName();
        return resourcesLoader.getResourceFullUrl(project, imageName, {});
      }
      return 'res/unknown32.png';
    }
    const variant = getVariant(eventBasedObject, customObjectConfiguration);
    const childObjects = variant.getObjects();
    for (let i = 0; i < childObjects.getObjectsCount(); i++) {
      const childObject = childObjects.getObjectAt(i);

      const childObjectConfiguration = getChildObjectConfiguration(
        childObject.getName(),
        eventBasedObject,
        customObjectConfiguration,
        variant
      );
      if (!childObjectConfiguration) {
        continue;
      }
      const childType = childObjectConfiguration.getType();
      if (
        childType === 'Sprite' ||
        childType === 'TiledSpriteObject::TiledSprite' ||
        childType === 'PanelSpriteObject::PanelSprite' ||
        childType === 'Scene3D::Cube3DObject'
      ) {
        const thumbnail = ObjectsRenderingService.getThumbnail(
          project,
          childObjectConfiguration
        );
        if (thumbnail) return thumbnail;
      }
    }
    return 'res/unknown32.png';
  }

  getVariant(): gdEventsBasedObjectVariant | null {
    const customObjectConfiguration = gd.asCustomObjectConfiguration(
      this._associatedObjectConfiguration
    );
    const eventBasedObject = getEventBasedObject(
      this._project,
      customObjectConfiguration
    );
    if (!eventBasedObject) {
      return null;
    }
    return getVariant(eventBasedObject, customObjectConfiguration);
  }

  getRenderedChildren() {
    return this.renderedInstances.values();
  }

  async waitForGeometry(): Promise<void> {
    await Promise.all(
      Array.from(this.getRenderedChildren(), (child) => child.waitForGeometry())
    );
  }

  update() {
    const customObjectConfiguration = gd.asCustomObjectConfiguration(
      this._associatedObjectConfiguration
    );
    const eventBasedObject = getEventBasedObject(
      this._project,
      customObjectConfiguration
    );
    if (!eventBasedObject) {
      return;
    }
    const variant = getVariant(eventBasedObject, customObjectConfiguration);
    if (!variant) {
      return;
    }

    if (!this.instancesRenderer || !this._pixiObject) return;
    const layers = variant.getLayers();
    const visibleLayerNames = new Set<string>();
    for (
      let layerIndex = 0;
      layerIndex < layers.getLayersCount();
      layerIndex++
    ) {
      const layer = layers.getLayerAt(layerIndex);
      if (layer.getVisibility()) {
        const layerName = layer.getName();
        visibleLayerNames.add(layerName);
        this._currentLayerContainer = this._getOrCreateLayerContainer(
          layerName,
          layerIndex
        );
        variant.getInitialInstances().iterateOverInstancesWithZOrdering(
          // gd.castObject is not supporting typings.
          this.instancesRenderer,
          layerName
        );
      }
    }
    this._currentLayerContainer = null;
    this._destroyUnusedInstanceRenderers();
    this._removeUnusedLayerContainers(visibleLayerNames);

    const is3D = this.isRenderedIn3D();

    if (!eventBasedObject.isInnerAreaFollowingParentSize()) {
      // The children are rendered for the default size and the render image is
      // stretched.
      const scaleX = this.getWidth() / this.getDefaultWidth();
      const scaleY = this.getHeight() / this.getDefaultHeight();
      const scaleZ = this.getDepth() / this.getDefaultDepth();

      const object3D = this._object3D;
      if (object3D && is3D) {
        const pivotX = this.getCenterX() - this.getOriginX();
        const pivotY = this.getCenterY() - this.getOriginY();
        const pivotZ = this.getCenterZ() - this.getOriginZ();

        setNodeRotationZYX(
          object3D,
          RenderedInstance.toRad(this._instance.getRotationX()),
          RenderedInstance.toRad(this._instance.getRotationY()),
          RenderedInstance.toRad(this._instance.getAngle())
        );

        const pos = new PIXI3D.Vector3(
          -pivotX,
          -pivotY,
          -pivotZ
        ).applyQuaternion(object3D.quaternion);
        pos.x += this._instance.getX() + pivotX;
        pos.y += this._instance.getY() + pivotY;
        pos.z += this._instance.getZ() + pivotZ;
        object3D.position.copyFrom(pos);

        object3D.scale.set(scaleX, scaleY, scaleZ);
      }

      const unscaledCenterX =
        this.getDefaultWidth() / 2 + variant.getAreaMinX();
      const unscaledCenterY =
        this.getDefaultHeight() / 2 + variant.getAreaMinY();

      if (this._pixiObject) {
        this._pixiObject.pivot.x = unscaledCenterX;
        this._pixiObject.pivot.y = unscaledCenterY;
        this._pixiObject.position.x =
          this._instance.getX() + unscaledCenterX * Math.abs(scaleX);
        this._pixiObject.position.y =
          this._instance.getY() + unscaledCenterY * Math.abs(scaleY);

        this._pixiObject.rotation = RenderedInstance.toRad(
          this._instance.getAngle()
        );
        this._pixiObject.scale.x = scaleX;
        this._pixiObject.scale.y = scaleY;
      }
    } else {
      // The children dimension and position are evaluated according to the
      // layout. The object pixels are not stretched. The object is rendered in
      // its current dimension. This is why the scale is always set to 1.
      const originX = this.getOriginX();
      const originY = this.getOriginY();
      const originZ = this.getOriginZ();
      const centerX = this.getCenterX();
      const centerY = this.getCenterY();
      const centerZ = this.getCenterZ();

      const object3D = this._object3D;
      if (object3D && is3D) {
        setNodeRotationZYX(
          object3D,
          RenderedInstance.toRad(this._instance.getRotationX()),
          RenderedInstance.toRad(this._instance.getRotationY()),
          RenderedInstance.toRad(this._instance.getAngle())
        );
        const pos = new PIXI3D.Vector3(
          -centerX,
          -centerY,
          -centerZ
        ).applyQuaternion(object3D.quaternion);
        pos.x += this._instance.getX() + centerX - originX;
        pos.y += this._instance.getY() + centerY - originY;
        pos.z += this._instance.getZ() + centerZ - originZ;
        object3D.position.copyFrom(pos);
      }
      if (this._pixiObject) {
        this._pixiObject.pivot.x = centerX - originX;
        this._pixiObject.pivot.y = centerY - originY;
        this._pixiObject.position.x = this._instance.getX() + centerX - originX;
        this._pixiObject.position.y = this._instance.getY() + centerY - originY;

        this._pixiObject.rotation = RenderedInstance.toRad(
          this._instance.getAngle()
        );
        this._pixiObject.scale.x = 1;
        this._pixiObject.scale.y = 1;
      }
    }

    // Opacity is not handled by 3D objects.
    // TODO Transform 3D objects according to their flipping.
    if (!is3D && this._pixiObject) {
      // Do not hide completely an object so it can still be manipulated
      const alphaForDisplay = Math.max(this._instance.getOpacity() / 255, 0.5);
      this._pixiObject.alpha = alphaForDisplay;

      this._pixiObject.scale.x =
        Math.abs(this._pixiObject.scale.x) *
        (this._instance.isFlippedX() ? -1 : 1);
      this._pixiObject.scale.y =
        Math.abs(this._pixiObject.scale.y) *
        (this._instance.isFlippedY() ? -1 : 1);
    }
  }

  getDefaultWidth(): number {
    const variant = this.getVariant();
    return variant ? variant.getAreaMaxX() - variant.getAreaMinX() : 48;
  }

  getDefaultHeight(): number {
    const variant = this.getVariant();
    return variant ? variant.getAreaMaxY() - variant.getAreaMinY() : 48;
  }

  getDefaultDepth(): number {
    const variant = this.getVariant();
    return variant ? variant.getAreaMaxZ() - variant.getAreaMinZ() : 48;
  }

  getOriginX(): number {
    const variant = this.getVariant();
    if (!variant) {
      return 0;
    }
    return (-variant.getAreaMinX() / this.getDefaultWidth()) * this.getWidth();
  }

  getOriginY(): number {
    const variant = this.getVariant();
    if (!variant) {
      return 0;
    }
    return (
      (-variant.getAreaMinY() / this.getDefaultHeight()) * this.getHeight()
    );
  }

  getOriginZ(): number {
    const variant = this.getVariant();
    if (!variant) {
      return 0;
    }
    return (-variant.getAreaMinZ() / this.getDefaultDepth()) * this.getDepth();
  }

  getCenterX(): number {
    return this.getWidth() / 2;
  }

  getCenterY(): number {
    return this.getHeight() / 2;
  }

  getCenterZ(): number {
    return this.getDepth() / 2;
  }
}
