type GDNamespace = typeof import('../GDevelop.js/types');

// This is necessary for typescript to interpret the identifier PIXI as a namespace
// in this file and merge it with the other namespace declarations.
declare namespace PIXI {}

declare interface PixiResourcesLoader {
  burstCache(): Promise<void>;
  reloadResource(project: gd.Project, resourceName: string): Promise<void>;
  loadTextures(project: gd.Project, resourceNames: string[]): Promise<void>;
  getPIXITexture(project: gd.Project, resourceName: string): PIXI.Texture;
  get3DTexture(
    project: gd.Project,
    resourceName: string
  ): Promise<PIXI.Texture>;
  get3DMaterial(
    project: gd.Project,
    resourceName: string,
    options: {
      useTransparentTexture: boolean;
      forceBasicMaterial: boolean;
    }
  ): Promise<PIXI3D.BaseMaterial3D>;
  get3DModel(
    project: gd.Project,
    resourceName: string
  ): Promise<PIXI3D.Scene3DSource>;
  createSpine(
    project: gd.Project,
    resourceName: string
  ): Promise<spine.Spine | null>;
  getPIXIVideoTexture(project: gd.Project, resourceName: string): PIXI.Texture;
  loadFontFamily(
    project: gd.Project,
    fontResourceName: string
  ): Promise<string>;
  getFontFamily(project: gd.Project, resourceName: string): string;
  getBitmapFontData(
    project: gd.Project,
    resourceName: string
  ): Promise<unknown>;
  getInvalidPIXITexture(): PIXI.Texture;
  getLoadingPIXITexture(): PIXI.Texture;
  getResourceJsonData(
    project: gd.Project,
    resourceName: string
  ): Promise<unknown>;
}

/**
 * RenderedInstance is the base class used for creating 2D renderers of instances,
 * which display on the scene editor, using Pixi.js, the instance of an object (see InstancesEditor).
 */
declare class RenderedInstance<
  TPixiObject extends PIXI.DisplayObject = PIXI.DisplayObject,
> {
  _project: gd.Project;
  _instance: gd.InitialInstance;
  _associatedObjectConfiguration: gd.ObjectConfiguration;
  _pixiContainer: PIXI.Container;
  _pixiResourcesLoader: PixiResourcesLoader;
  _pixiObject: TPixiObject | null;
  _getPropertyOverridings: (() => Map<string, string>) | null;
  wasUsed: boolean;

  /** Set to true when onRemovedFromScene is called. Allows to cancel promises/asynchronous operations (notably: waiting for a resource load). */
  _wasDestroyed: boolean;

  constructor(
    project: gd.Project,
    instance: gd.InitialInstance,
    associatedObjectConfiguration: gd.ObjectConfiguration,
    pixiContainer: PIXI.Container,
    pixiResourcesLoader: PixiResourcesLoader,
    getPropertyOverridings?: (() => Map<string, string>) | null
  );

  isRenderedIn3D(): boolean;

  /**
   * Convert an angle from degrees to radians.
   */
  static toRad(angleInDegrees: number): number;

  /**
   * Called when the scene editor is rendered.
   */
  update(): void;

  getPixiObject(): PIXI.DisplayObject | null;

  getInstance(): gd.InitialInstance;

  /**
   * Called to notify the instance renderer that its associated instance was removed from
   * the scene. The PIXI object should probably be removed from the container: This is what
   * the default implementation of the method does.
   */
  onRemovedFromScene(): void;

  resetInstanceRenderersFor(objectName: string): void;

  getOriginX(): number;

  getOriginY(): number;

  getOriginZ(): number;

  getCenterX(): number;

  getCenterY(): number;

  getCustomWidth(): number;

  getCustomHeight(): number;

  getWidth(): number;

  getHeight(): number;

  getDepth(): number;

  /**
   * Return the width of the instance when the instance doesn't have a custom size.
   */
  getDefaultWidth(): number;

  /**
   * Return the height of the instance when the instance doesn't have a custom size.
   */
  getDefaultHeight(): number;

  getDefaultDepth(): number;

  getPropertyOverridings(): Map<string, string> | null;
}

/**
 * Rendered3DInstance is the base class used for creating 3D renderers of instances,
 * which display on the scene editor, using @pixi/3d, the instance of an object (see InstancesEditor).
 * It can also display 2D artifacts on Pixi 2D plane (3D object shadow projected on the plane for instance).
 */
declare class Rendered3DInstance<
  TPixiObject extends PIXI.Container = PIXI.Container,
  T3DObject extends PIXI3D.Container3D = PIXI3D.Container3D,
> {
  _project: gd.Project;
  _instance: gd.InitialInstance;
  _associatedObjectConfiguration: gd.ObjectConfiguration;
  _pixiContainer: PIXI.Container;
  _container3D: PIXI3D.Container3D | null;
  _pixiResourcesLoader: PixiResourcesLoader;
  _pixiObject: TPixiObject | null;
  _object3D: T3DObject | null;
  _getPropertyOverridings: (() => Map<string, string>) | null;
  wasUsed: boolean;

  /** Set to true when onRemovedFromScene is called. Allows to cancel promises/asynchronous operations (notably: waiting for a resource load). */
  _wasDestroyed: boolean;

  constructor(
    project: gd.Project,
    instance: gd.InitialInstance,
    associatedObjectConfiguration: gd.ObjectConfiguration,
    pixiContainer: PIXI.Container,
    container3D: PIXI3D.Container3D | null,
    pixiResourcesLoader: PixiResourcesLoader,
    getPropertyOverridings?: (() => Map<string, string>) | null
  );

  isRenderedIn3D(): boolean;

  /**
   * Convert an angle from degrees to radians.
   */
  static toRad(angleInDegrees: number): number;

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
  }): number;

  /**
   * Called when the scene editor is rendered.
   */
  update(): void;

  getPixiObject(): PIXI.Container | null;

  get3DObject(): PIXI3D.Container3D | null;

  getInstance(): gd.InitialInstance;

  /**
   * Called to notify the instance renderer that its associated instance was removed from
   * the scene. The PIXI object should probably be removed from the container: This is what
   * the default implementation of the method does.
   */
  onRemovedFromScene(): void;

  resetInstanceRenderersFor(objectName: string): void;

  getOriginX(): number;

  getOriginY(): number;

  getOriginZ(): number;

  getCenterX(): number;

  getCenterY(): number;

  getCenterZ(): number;

  getCustomWidth(): number;

  getCustomHeight(): number;

  getCustomDepth(): number;

  getWidth(): number;

  getHeight(): number;

  getDepth(): number;

  /**
   * Return the width of the instance when the instance doesn't have a custom size.
   */
  getDefaultWidth(): number;

  /**
   * Return the height of the instance when the instance doesn't have a custom size.
   */
  getDefaultHeight(): number;

  /**
   * Return the depth of the instance when the instance doesn't have a custom size.
   */
  getDefaultDepth(): number;

  getPropertyOverridings(): Map<string, string> | null;
}

declare type ObjectEditorConfiguration<
  TObjectConfiguration extends gd.ObjectConfiguration = gd.ObjectConfiguration,
> = {
  component: unknown;
  createNewObject: (
    objectConfiguration: gd.ObjectConfiguration
  ) => gd.ObjectConfiguration;
  castToObjectType: (
    objectConfiguration: gd.ObjectConfiguration
  ) => TObjectConfiguration;
  helpPagePath: string;
};

declare interface ResourcesLoader {
  getResourceFullUrl(
    project: gd.Project,
    resourceName: string,
    options: { isResourceForPixi?: boolean; disableCacheBurst?: boolean }
  ): string;
  getModel3DPreviewUrl?: (
    project: gd.Project,
    resourceName: string
  ) => string | null | undefined;
}

declare type InstanceRendererConstructor<
  TPixiObject extends PIXI.Container = PIXI.Container,
> = (new (
  project: gd.Project,
  instance: gd.InitialInstance,
  associatedObjectConfiguration: gd.ObjectConfiguration,
  pixiContainer: PIXI.Container,
  pixiResourcesLoader: PixiResourcesLoader,
  getPropertyOverridings?: (() => Map<string, string>) | null
) => RenderedInstance<TPixiObject>) & {
  getThumbnail: (
    project: gd.Project,
    resourcesLoader: ResourcesLoader,
    objectConfiguration: gd.ObjectConfiguration
  ) => string;
};

declare type Instance3DRendererConstructor<
  TPixiObject extends PIXI.Container = PIXI.Container,
  T3DObject extends PIXI3D.Container3D = PIXI3D.Container3D,
> = new (
  project: gd.Project,
  instance: gd.InitialInstance,
  associatedObjectConfiguration: gd.ObjectConfiguration,
  pixiContainer: PIXI.Container,
  container3D: PIXI3D.Container3D | null,
  pixiResourcesLoader: PixiResourcesLoader,
  getPropertyOverridings?: (() => Map<string, string>) | null
) => Rendered3DInstance<TPixiObject, T3DObject>;

declare type ObjectsRenderingService = {
  gd: GDNamespace;
  PIXI: typeof PIXI;
  PIXI3D: typeof PIXI3D;
  Model3DWinding: new (
    pixi3D: typeof PIXI3D,
    options: { shadowFrontFaceClockwise: boolean }
  ) => {
    update(model: PIXI3D.Container3D): void;
    destroy(): void;
  };
  prepareSkinnedModelSource?: (
    source: PIXI3D.Scene3DSource,
    deps?: {
      Buffer?: typeof PIXI.Buffer;
      Geometry3D?: typeof PIXI3D.Geometry3D;
    }
  ) => PIXI3D.Scene3DSource;
  Pixi3DMath: {
    setQuaternionFromEulerZYX: (
      out: PIXI3D.Quaternion,
      rx: number,
      ry: number,
      rz: number
    ) => PIXI3D.Quaternion;
    setNodeRotationZYX: (
      node: PIXI3D.Container3D,
      rx: number,
      ry: number,
      rz: number
    ) => void;
    makeRotationMatrixFromEulerZYX: (
      rx: number,
      ry: number,
      rz: number,
      out?: PIXI3D.Matrix4
    ) => PIXI3D.Matrix4;
    computeWorldBoundingBox: (
      node: PIXI3D.Container3D,
      out?: PIXI3D.Box,
      precise?: boolean
    ) => PIXI3D.Box;
    getGeometryIndices: (
      geometry: PIXI3D.Geometry3D
    ) => Uint16Array | Uint32Array | null;
  };
  RenderedInstance: typeof RenderedInstance;
  Rendered3DInstance: typeof Rendered3DInstance;
  registerInstanceRenderer: <
    TPixiObject extends PIXI.Container = PIXI.Container,
  >(
    objectType: string,
    renderer: InstanceRendererConstructor<TPixiObject>
  ) => void;
  registerInstance3DRenderer: <
    TPixiObject extends PIXI.Container = PIXI.Container,
    T3DObject extends PIXI3D.Container3D = PIXI3D.Container3D,
  >(
    objectType: string,
    renderer: Instance3DRendererConstructor<TPixiObject, T3DObject>
  ) => void;
  requireModule: {
    (
      dirname: string,
      moduleName: 'pixi-tilemap/dist/pixi-tilemap.umd'
    ): typeof PIXI.tilemap;
    (dirname: string, moduleName: 'helper/TileMapHelper'): typeof TileMapHelper;
    (dirname: string, moduleName: string): unknown;
  };
  getThumbnail: (
    project: gd.Project,
    objectConfiguration: gd.ObjectConfiguration
  ) => string;
  rgbOrHexToHexNumber: (value: string) => number;
  hexNumberToRGBArray: (value: number) => [number, number, number];
  registerClearCache: (clearCache: (project: gd.Project) => void) => void;
};

declare type ObjectsEditorService = {
  registerEditorConfiguration: <
    TObjectConfiguration extends gd.ObjectConfiguration =
      gd.ObjectConfiguration,
  >(
    objectType: string,
    editorConfiguration: ObjectEditorConfiguration<TObjectConfiguration>
  ) => void;
  getDefaultObjectJsImplementationPropertiesEditor: (options: {
    helpPagePath: string;
  }) => ObjectEditorConfiguration<gd.ObjectJsImplementation>;
};

declare type ExtensionModule = {
  createExtension: (
    _: (text: string) => string,
    gd: GDNamespace
  ) => gd.PlatformExtension;
  /**
   * You can optionally add sanity tests that will check the basic working
   * of your extension behaviors/objects by instantiating behaviors/objects
   * and setting the property to a given value.
   *
   * If you don't have any tests, you can simply return an empty array.
   *
   * But it is recommended to create tests for the behaviors/objects properties you created
   * to avoid mistakes.
   */
  runExtensionSanityTests: (
    gd: GDNamespace,
    extension: gd.PlatformExtension
  ) => string[];
  /**
   * Register editors for objects.
   *
   * ℹ️ Run `node import-GDJS-Runtime.js` (in newIDE/app/scripts) if you make any change.
   */
  registerEditorConfigurations?: (
    objectsEditorService: ObjectsEditorService
  ) => void;
  /**
   * Register renderers for instance of objects on the scene editor.
   *
   * ℹ️ Run `node import-GDJS-Runtime.js` (in newIDE/app/scripts) if you make any change.
   */
  registerInstanceRenderers?: (
    objectsRenderingService: ObjectsRenderingService
  ) => void;
  /**
   * Register callbacks clearing cached resources when closing or reloading a project.
   *
   * ℹ️ Run `node import-GDJS-Runtime.js` (in newIDE/app/scripts) if you make any change.
   */
  registerClearCache?: (
    objectsRenderingService: ObjectsRenderingService
  ) => void;
};
