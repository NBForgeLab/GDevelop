import * as PIXI from 'pixi.js';
import * as PIXI3D from '@pixi/3d';
import * as Pixi3DMath from './Pixi3DMath';
import RenderedInstance from './Renderers/RenderedInstance';
import Rendered3DInstance from './Renderers/Rendered3DInstance';
import {
  rgbOrHexToHexNumber,
  hexNumberToRGBArray,
} from '../Utils/ColorTransformer';
import type {
  Instance3DRendererConstructor,
  InstanceRendererConstructor,
  JsExtensionModule,
} from '../JsExtensionsLoader';

const { Model3DWinding } =
  require('../../../../GDJS/Runtime/Pixi3D/Model3DWinding') as typeof import('../../../../GDJS/Runtime/Pixi3D/Model3DWinding');
const { prepareSkinnedModelSource } =
  require('../../../../GDJS/Runtime/Pixi3D/Model3DTextures') as typeof import('../../../../GDJS/Runtime/Pixi3D/Model3DTextures');
const extension3D =
  require('../../../../Extensions/3D/JsExtension.js') as JsExtensionModule;

const gd: libGDevelop = global.gd;

const register3DRenderers = () => {
  const renderers2D = new Map<string, InstanceRendererConstructor>();
  const renderers3D = new Map<string, Instance3DRendererConstructor>();
  extension3D.registerInstanceRenderers?.({
    renderers: {},
    renderers3D: {},
    gd,
    PIXI,
    PIXI3D,
    Pixi3DMath,
    Model3DWinding,
    prepareSkinnedModelSource,
    RenderedInstance,
    Rendered3DInstance,
    rgbOrHexToHexNumber,
    hexNumberToRGBArray,
    registerInstanceRenderer: (type, renderer) => {
      renderers2D.set(type, renderer);
    },
    registerInstance3DRenderer: (type, renderer) => {
      renderers3D.set(type, renderer);
    },
    registerClearCache: () => {},
    registerModule: () => {},
    requireModule: () => null,
    getThumbnail: () => '',
  });
  return { renderers2D, renderers3D };
};

const createCubeContent = () => ({
  width: 100,
  height: 80,
  depth: 60,
  enableTextureTransparency: false,
  facesOrientation: 'Y',
  frontFaceResourceName: '',
  backFaceResourceName: '',
  backFaceUpThroughWhichAxisRotation: 'X',
  leftFaceResourceName: '',
  rightFaceResourceName: '',
  topFaceResourceName: '',
  bottomFaceResourceName: '',
  frontFaceVisible: false,
  backFaceVisible: false,
  leftFaceVisible: false,
  rightFaceVisible: false,
  topFaceVisible: false,
  bottomFaceVisible: false,
  frontFaceResourceRepeat: false,
  backFaceResourceRepeat: false,
  leftFaceResourceRepeat: false,
  rightFaceResourceRepeat: false,
  topFaceResourceRepeat: false,
  bottomFaceResourceRepeat: false,
  tileScale: 1,
  materialType: 'Basic',
  tint: '255;255;255',
  isCastingShadow: false,
  isReceivingShadow: false,
});

describe('Extensions/3D/JsExtension.js editor renderers', () => {
  it('RenderedCube3DObject2DInstance caches fallback graphics, resets unflipped scale to 1, and destroys GraphicsContext without destroying shared textures', () => {
    const { renderers2D } = register3DRenderers();
    const Cube2DRenderer = renderers2D.get('Scene3D::Cube3DObject')!;
    expect(Cube2DRenderer).toBeDefined();

    const project = gd.ProjectHelper.createNewGDJSProject();
    const cubeConfig = new gd.ObjectJsImplementation();
    (
      cubeConfig as unknown as { content: ReturnType<typeof createCubeContent> }
    ).content = createCubeContent();
    const instance = new gd.InitialInstance();
    const container = new PIXI.Container();

    const sharedSource = new PIXI.TextureSource({ width: 16, height: 16 });
    const sharedInvalidTexture = new PIXI.Texture({ source: sharedSource });
    const mockLoader = {
      getInvalidPIXITexture: () => sharedInvalidTexture,
      getPIXITexture: () => sharedInvalidTexture,
    };

    const clearSpy = jest.spyOn(PIXI.Graphics.prototype, 'clear');

    try {
      const rendered = new Cube2DRenderer(
        project,
        instance,
        cubeConfig,
        container,
        mockLoader as unknown as typeof import('./PixiResourcesLoader').default
      ) as RenderedInstance<PIXI.Container> & {
        _pixiFallbackObject: PIXI.Graphics;
      };

      rendered.update();
      expect(clearSpy).toHaveBeenCalledTimes(1);

      // Moving/rotating with unchanged dimensions must not clear() again.
      instance.setX(50);
      instance.setY(75);
      instance.setAngle(45);
      rendered.update();
      rendered.update();
      expect(clearSpy).toHaveBeenCalledTimes(1);

      // Flipping and then unflipping must reset scale back to 1.
      instance.setFlippedX(true);
      instance.setFlippedY(true);
      rendered.update();
      expect(rendered._pixiFallbackObject.scale.x).toBe(-1);
      expect(rendered._pixiFallbackObject.scale.y).toBe(-1);

      instance.setFlippedX(false);
      instance.setFlippedY(false);
      rendered.update();
      expect(rendered._pixiFallbackObject.scale.x).toBe(1);
      expect(rendered._pixiFallbackObject.scale.y).toBe(1);

      // Resizing redraws once.
      instance.setHasCustomSize(true);
      instance.setCustomWidth(200);
      instance.setCustomHeight(120);
      rendered.update();
      expect(clearSpy).toHaveBeenCalledTimes(2);

      const fallbackGraphics = rendered._pixiFallbackObject;
      const fallbackContext = fallbackGraphics.context;
      const rootPixi = rendered.getPixiObject()!;
      rendered.onRemovedFromScene();

      expect(rendered._wasDestroyed).toBe(true);
      expect(container.children).toHaveLength(0);
      expect(rootPixi.destroyed).toBe(true);
      expect(fallbackGraphics.destroyed).toBe(true);
      expect(fallbackContext.destroyed).toBe(true);
      expect(sharedInvalidTexture.destroyed).toBe(false);
      expect(sharedSource.destroyed).toBe(false);
    } finally {
      clearSpy.mockRestore();
      container.destroy({ children: true });
      sharedInvalidTexture.destroy(true);
      cubeConfig.delete();
      instance.delete();
      project.delete();
    }
  });

  it('Model3DRendered2DInstance caches bounds and destroys GraphicsContext in onRemovedFromScene', async () => {
    const { renderers2D } = register3DRenderers();
    const Model2DRenderer = renderers2D.get('Scene3D::Model3DObject')!;
    expect(Model2DRenderer).toBeDefined();

    const project = gd.ProjectHelper.createNewGDJSProject();
    const modelConfig = new gd.Model3DObjectConfiguration();
    modelConfig.updateProperty('width', '64');
    modelConfig.updateProperty('height', '48');
    const instance = new gd.InitialInstance();
    const container = new PIXI.Container();
    const emptySource = new PIXI3D.Scene3DSource({});
    const clearSpy = jest.spyOn(PIXI.Graphics.prototype, 'clear');

    try {
      const rendered = new Model2DRenderer(
        project,
        instance,
        modelConfig,
        container,
        {
          get3DModel: () => Promise.resolve(emptySource),
        } as unknown as typeof import('./PixiResourcesLoader').default
      );

      await Promise.resolve();
      rendered.update();
      expect(clearSpy).toHaveBeenCalledTimes(1);

      // Unchanged bounds skip clear().
      instance.setX(20);
      instance.setY(30);
      instance.setAngle(15);
      rendered.update();
      rendered.update();
      expect(clearSpy).toHaveBeenCalledTimes(1);

      // Changed bounds redraw once.
      instance.setHasCustomSize(true);
      instance.setCustomWidth(128);
      instance.setCustomHeight(96);
      rendered.update();
      expect(clearSpy).toHaveBeenCalledTimes(2);

      const graphics = rendered.getPixiObject() as PIXI.Graphics;
      const context = graphics.context;
      rendered.onRemovedFromScene();

      expect(rendered._wasDestroyed).toBe(true);
      expect(container.children).toHaveLength(0);
      expect(graphics.destroyed).toBe(true);
      expect(context.destroyed).toBe(true);
    } finally {
      clearSpy.mockRestore();
      container.destroy({ children: true });
      emptySource.destroy();
      modelConfig.delete();
      instance.delete();
      project.delete();
    }
  });

  it('RenderedCube3DObject3DInstance uses NaN cache sentinel, skips dynamic geometry on hidden faces, and tears down idempotently', async () => {
    const { renderers3D } = register3DRenderers();
    const Cube3DRenderer = renderers3D.get('Scene3D::Cube3DObject')!;
    expect(Cube3DRenderer).toBeDefined();

    const project = gd.ProjectHelper.createNewGDJSProject();
    const cubeConfig = new gd.ObjectJsImplementation();
    const cubeContent = createCubeContent();
    cubeContent.frontFaceVisible = false;
    cubeContent.frontFaceResourceRepeat = true;
    (
      cubeConfig as unknown as { content: ReturnType<typeof createCubeContent> }
    ).content = cubeContent;
    const instance = new gd.InitialInstance();
    const container2D = new PIXI.Container();
    const container3D = new PIXI3D.Container3D();
    const flatMaterial = new PIXI3D.FlatMaterial();
    const clearSpy = jest.spyOn(PIXI.Graphics.prototype, 'clear');
    const containerDestroySpy = jest.spyOn(
      PIXI3D.Container3D.prototype,
      'destroy'
    );

    try {
      const rendered = new Cube3DRenderer(
        project,
        instance,
        cubeConfig,
        container2D,
        container3D,
        {
          get3DMaterial: () => Promise.resolve(flatMaterial),
        } as unknown as typeof import('./PixiResourcesLoader').default
      ) as Rendered3DInstance & {
        _lastPixiWidth: number;
        _lastPixiHeight: number;
        _ownedFaceGeometries: Array<PIXI3D.Geometry3D | null>;
      };

      expect(Number.isNaN(rendered._lastPixiWidth)).toBe(true);
      expect(Number.isNaN(rendered._lastPixiHeight)).toBe(true);

      rendered.update();
      expect(clearSpy).toHaveBeenCalledTimes(1);
      rendered.update();
      expect(clearSpy).toHaveBeenCalledTimes(1);

      const object3D = rendered.get3DObject() as PIXI3D.Container3D;
      const faceMeshes = object3D.children as Array<PIXI3D.Mesh3D>;
      // Hidden untinted face with repeat enabled keeps shared static geometry.
      expect(faceMeshes.every((mesh) => !mesh.geometry.dynamic)).toBe(true);
      expect(rendered._ownedFaceGeometries.every((geo) => geo === null)).toBe(
        true
      );

      // Showing the repeating face through real update() allocates owned dynamic geometry.
      cubeContent.frontFaceVisible = true;
      rendered.update();
      await Promise.resolve();
      await Promise.resolve();
      expect(faceMeshes.some((mesh) => mesh.geometry.dynamic)).toBe(true);
      expect(rendered._ownedFaceGeometries.filter(Boolean)).toHaveLength(1);

      // Hiding the repeating face through update() releases the owned dynamic geometry.
      cubeContent.frontFaceVisible = false;
      rendered.update();
      expect(faceMeshes.every((mesh) => !mesh.geometry.dynamic)).toBe(true);
      expect(rendered._ownedFaceGeometries.every((geo) => geo === null)).toBe(
        true
      );

      const graphics = rendered.getPixiObject() as PIXI.Graphics;
      const context = graphics.context;
      rendered.onRemovedFromScene();
      const destroyCallsAfterFirstTeardown =
        containerDestroySpy.mock.calls.length;
      expect(destroyCallsAfterFirstTeardown).toBe(7);

      expect(() => rendered.onRemovedFromScene()).not.toThrow();

      expect(rendered._wasDestroyed).toBe(true);
      expect(containerDestroySpy).toHaveBeenCalledTimes(
        destroyCallsAfterFirstTeardown
      );
      expect(container2D.children).toHaveLength(0);
      expect(container3D.children).toHaveLength(0);
      expect(graphics.destroyed).toBe(true);
      expect(context.destroyed).toBe(true);
      expect(object3D.destroyed).toBe(true);
    } finally {
      containerDestroySpy.mockRestore();
      clearSpy.mockRestore();
      flatMaterial.destroy();
      container2D.destroy({ children: true });
      container3D.destroy({ children: true });
      cubeConfig.delete();
      instance.delete();
      project.delete();
    }
  });

  it('Model3DRendered3DInstance destroys _pixiObject + _ownedContext and _object3D in onRemovedFromScene', async () => {
    const { renderers3D } = register3DRenderers();
    const Model3DRenderer = renderers3D.get('Scene3D::Model3DObject')!;
    expect(Model3DRenderer).toBeDefined();

    const project = gd.ProjectHelper.createNewGDJSProject();
    const modelConfig = new gd.Model3DObjectConfiguration();
    const instance = new gd.InitialInstance();
    const container2D = new PIXI.Container();
    const container3D = new PIXI3D.Container3D();
    const emptySource = new PIXI3D.Scene3DSource({});

    try {
      const rendered = new Model3DRenderer(
        project,
        instance,
        modelConfig,
        container2D,
        container3D,
        {
          get3DModel: () => Promise.resolve(emptySource),
        } as unknown as typeof import('./PixiResourcesLoader').default
      );
      rendered.update();
      await Promise.resolve();

      const graphics = rendered.getPixiObject() as PIXI.Graphics;
      const context = graphics.context;
      const object3D = rendered.get3DObject() as PIXI3D.Container3D;
      rendered.onRemovedFromScene();

      expect(rendered._wasDestroyed).toBe(true);
      expect(container2D.children).toHaveLength(0);
      expect(container3D.children).toHaveLength(0);
      expect(graphics.destroyed).toBe(true);
      expect(context.destroyed).toBe(true);
      expect(object3D.destroyed).toBe(true);
    } finally {
      container2D.destroy({ children: true });
      container3D.destroy({ children: true });
      emptySource.destroy();
      modelConfig.delete();
      instance.delete();
      project.delete();
    }
  });
});
