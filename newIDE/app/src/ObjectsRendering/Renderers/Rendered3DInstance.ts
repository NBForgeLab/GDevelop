import * as PIXI from 'pixi.js';
import * as PIXI3D from '@pixi/3d';
import PixiResourcesLoader from '../PixiResourcesLoader';

/**
 * Rendered3DInstance is the base class used for creating 3D renderers of instances,
 * which display on the scene editor, using @pixi/3d, the instance of an object (see InstancesEditor).
 * It can also display 2D artifacts on Pixi 2D plane (3D object shadow projected on the plane for instance).
 */
export default class Rendered3DInstance<
  TPixiObject extends PIXI.Container = PIXI.Container,
  T3DObject extends PIXI3D.Container3D = PIXI3D.Container3D,
> {
  _project: gdProject;
  _instance: gdInitialInstance;
  _associatedObjectConfiguration: gdObjectConfiguration;
  _pixiContainer: PIXI.Container;
  _container3D: PIXI3D.Container3D | null;
  _pixiResourcesLoader: typeof PixiResourcesLoader;
  _pixiObject: TPixiObject | null;
  _object3D: T3DObject | null;
  wasUsed: boolean;
  _wasDestroyed: boolean;
  _getPropertyOverridings: (() => Map<string, string>) | null;

  constructor(
    project: gdProject,
    instance: gdInitialInstance,
    associatedObjectConfiguration: gdObjectConfiguration,
    pixiContainer: PIXI.Container,
    container3D: PIXI3D.Container3D | null,
    pixiResourcesLoader: typeof PixiResourcesLoader,
    getPropertyOverridings: (() => Map<string, string>) | null = null
  ) {
    this._pixiObject = null;
    this._object3D = null;
    this._instance = instance;
    this._associatedObjectConfiguration = associatedObjectConfiguration;
    this._pixiContainer = pixiContainer;
    this._container3D = container3D;
    this._project = project;
    this._pixiResourcesLoader = pixiResourcesLoader;
    this._getPropertyOverridings = getPropertyOverridings;
    this.wasUsed = true; //Used by InstancesRenderer to track rendered instance that are not used anymore.
    this._wasDestroyed = false;
  }

  isRenderedIn3D(): boolean {
    return true;
  }

  /**
   * Convert an angle from degrees to radians.
   */
  static toRad(angleInDegrees: number): number {
    return (angleInDegrees / 180) * Math.PI;
  }

  /**
   * Applies ratio to value without intermediary value to avoid precision issues.
   */
  static applyRatio({
    oldReferenceValue,
    newReferenceValue,
    valueToApplyTo,
  }: {
    oldReferenceValue: number;
    newReferenceValue: number;
    valueToApplyTo: number;
  }): number {
    return (newReferenceValue / oldReferenceValue) * valueToApplyTo;
  }

  /**
   * Called when the scene editor is rendered.
   */
  update() {
    //Nothing to do.
  }

  getPixiObject(): PIXI.Container | null {
    return this._pixiObject;
  }

  get3DObject(): PIXI3D.Container3D | null {
    return this._object3D;
  }

  getInstance(): gdInitialInstance {
    return this._instance;
  }

  /**
   * Called to notify the instance renderer that its associated instance was removed from
   * the scene. The PIXI object should probably be removed from the container: This is what
   * the default implementation of the method does.
   */
  onRemovedFromScene() {
    this._wasDestroyed = true;
    if (this._pixiObject !== null)
      this._pixiContainer.removeChild(this._pixiObject);
    if (this._object3D !== null && this._container3D !== null)
      this._container3D.removeChild(this._object3D);
  }

  /**
   * Tear down any child renderer for the given object name (typically because
   * its resources were reloaded). The default is a no-op; composite renderers
   * (e.g. for custom objects) override this to recurse into their children.
   */
  resetInstanceRenderersFor(objectName: string): void {}

  /** Resolves when geometry needed for scene queries is available. */
  async waitForGeometry(): Promise<void> {}

  getOriginX(): number {
    return 0;
  }

  getOriginY(): number {
    return 0;
  }

  getOriginZ(): number {
    return 0;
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

  getDefaultWidth(): number {
    return 32;
  }

  getDefaultHeight(): number {
    return 32;
  }

  getDefaultDepth(): number {
    return 32;
  }

  getCustomWidth(): number {
    return this._instance.getCustomWidth();
  }

  getCustomHeight(): number {
    return this._instance.getCustomHeight();
  }

  getCustomDepth(): number {
    return this._instance.getCustomDepth();
  }

  getWidth(): number {
    if (this._instance.hasCustomSize()) {
      return this.getCustomWidth();
    }
    return this.getDefaultWidth();
  }

  getHeight(): number {
    if (this._instance.hasCustomSize()) {
      return this.getCustomHeight();
    }
    return this.getDefaultHeight();
  }

  getDepth(): number {
    if (this._instance.hasCustomDepth()) {
      return this.getCustomDepth();
    }
    return this.getDefaultDepth();
  }

  getPropertyOverridings(): Map<string, string> | null {
    return this._getPropertyOverridings && this._getPropertyOverridings();
  }

  getLeft(): number {
    return this._instance.getX() - this.getOriginX();
  }

  getTop(): number {
    return this._instance.getY() - this.getOriginY();
  }

  getBottom(): number {
    return this.getTop() + this.getHeight();
  }

  getRight(): number {
    return this.getLeft() + this.getWidth();
  }
}
