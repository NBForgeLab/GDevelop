import * as React from 'react';
import * as PIXI from 'pixi.js';
import * as PIXI3D from '@pixi/3d';
import type { EditorProps } from '../ObjectEditor/Editors/EditorProps';
import type ResourcesLoader from '../ResourcesLoader';
import type PixiResourcesLoader from '../ObjectsRendering/PixiResourcesLoader';
import type RenderedInstance from '../ObjectsRendering/Renderers/RenderedInstance';
import type Rendered3DInstance from '../ObjectsRendering/Renderers/Rendered3DInstance';
import type * as Pixi3DMath from '../ObjectsRendering/Pixi3DMath';

export type TranslationFunction = (text: string) => string;

export type ObjectEditorConfiguration<
  TObjectConfiguration extends gdObjectConfiguration = gdObjectConfiguration,
  TComponent = React.ComponentType<EditorProps>,
> = {
  component: TComponent;
  createNewObject: (
    objectConfiguration: gdObjectConfiguration
  ) => gdObjectConfiguration;
  castToObjectType: (
    objectConfiguration: gdObjectConfiguration
  ) => TObjectConfiguration;
  helpPagePath: string;
};

export interface JsExtensionObjectsEditorService {
  registerEditorConfiguration: (
    objectType: string,
    editorConfiguration: ObjectEditorConfiguration<
      gdObjectConfiguration,
      React.ComponentType<EditorProps>
    >
  ) => void;
  getDefaultObjectJsImplementationPropertiesEditor: (options: {
    helpPagePath: string;
  }) => ObjectEditorConfiguration<
    gdObjectJsImplementation,
    React.ComponentType<EditorProps>
  >;
  editorConfigurations: Record<
    string,
    ObjectEditorConfiguration<
      gdObjectConfiguration,
      React.ComponentType<EditorProps>
    >
  >;
}

export type InstanceRendererConstructor = (new (
  project: gdProject,
  instance: gdInitialInstance,
  associatedObjectConfiguration: gdObjectConfiguration,
  pixiContainer: PIXI.Container,
  pixiResourcesLoader: typeof PixiResourcesLoader,
  getPropertyOverridings?: (() => Map<string, string>) | null
) => RenderedInstance) & {
  getThumbnail: (
    project: gdProject,
    resourcesLoader: typeof ResourcesLoader,
    objectConfiguration: gdObjectConfiguration
  ) => string;
};

export type Instance3DRendererConstructor = new (
  project: gdProject,
  instance: gdInitialInstance,
  associatedObjectConfiguration: gdObjectConfiguration,
  pixiContainer: PIXI.Container,
  container3D: PIXI3D.Container3D | null,
  pixiResourcesLoader: typeof PixiResourcesLoader,
  getPropertyOverridings?: (() => Map<string, string>) | null
) => Rendered3DInstance;

export interface JsExtensionObjectsRenderingService {
  renderers: Record<string, InstanceRendererConstructor>;
  renderers3D: Record<string, Instance3DRendererConstructor>;
  registerInstanceRenderer: (
    objectType: string,
    renderer: InstanceRendererConstructor
  ) => void;
  registerInstance3DRenderer: (
    objectType: string,
    renderer: Instance3DRendererConstructor
  ) => void;
  registerClearCache: (clearCache: (project: gdProject) => void) => void;
  registerModule: (requirePath: string, module: unknown) => void;
  requireModule: (requireBasePath: string, requirePath: string) => unknown;
  getThumbnail: (
    project: gdProject,
    objectConfiguration: gdObjectConfiguration
  ) => string;
  rgbOrHexToHexNumber: (value: string) => number;
  hexNumberToRGBArray: (value: number) => [number, number, number];
  gd: libGDevelop;
  PIXI: typeof PIXI;
  PIXI3D: typeof PIXI3D;
  Model3DWinding: typeof import('../../../../GDJS/Runtime/Pixi3D/Model3DWinding').Model3DWinding;
  prepareSkinnedModelSource?: typeof import('../../../../GDJS/Runtime/Pixi3D/Model3DTextures').prepareSkinnedModelSource;
  Pixi3DMath: typeof Pixi3DMath;
  RenderedInstance: typeof RenderedInstance;
  Rendered3DInstance: typeof Rendered3DInstance;
}

export type JsExtensionModule = {
  createExtension: (
    _: TranslationFunction,
    gd: libGDevelop
  ) => gdPlatformExtension;
  runExtensionSanityTests: (
    gd: libGDevelop,
    extension: gdPlatformExtension
  ) => Array<string>;
  registerEditorConfigurations?: (
    objectsEditorService: JsExtensionObjectsEditorService
  ) => void;
  registerInstanceRenderers?: (
    objectsRenderingService: JsExtensionObjectsRenderingService
  ) => void;
  registerClearCache?: (
    objectsRenderingService: JsExtensionObjectsRenderingService
  ) => void;
};

export type ExtensionLoadingResult = {
  error: boolean;
  message: string;
  dangerous?: boolean;
  rawError?: Error | { toString(): string; stack?: string };
};

export interface JsExtensionsLoader {
  loadAllExtensions: (_: TranslationFunction) => Promise<{
    results: Array<{
      extensionModulePath: string;
      result: ExtensionLoadingResult;
    }>;
    expectedNumberOfJSExtensionModulesLoaded: number;
  }>;
}

export declare const normalizeRawError: (error: unknown) => Error;

export declare const runExtensionSanityTests: (
  gd: libGDevelop,
  extension: gdPlatformExtension,
  jsExtensionModule: JsExtensionModule
) => ExtensionLoadingResult;

export declare const loadExtension: (
  _: TranslationFunction,
  gd: libGDevelop,
  platform: gdJsPlatform,
  jsExtensionModule: JsExtensionModule
) => ExtensionLoadingResult;
