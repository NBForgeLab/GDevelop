/** @jest-environment jsdom */

import type * as PixiType from 'pixi.js';
import type * as Pixi3DType from '@pixi/3d';
import type PixiResourcesLoaderType from './PixiResourcesLoader';
import type {
  createPixiTextureFromUrl as createPixiTextureFromUrlType,
  isPixiTextureValid as isPixiTextureValidType,
} from './PixiResourcesLoader';

if (typeof global.TextDecoder === 'undefined') {
  const nodeUtil = require('util');
  (global as unknown as Record<string, unknown>).TextDecoder =
    nodeUtil.TextDecoder;
  (global as unknown as Record<string, unknown>).TextEncoder =
    nodeUtil.TextEncoder;
}

if (!(global as unknown as Record<string, unknown>).gd) {
  (global as unknown as Record<string, unknown>).gd = {
    asImageResource: (resource: unknown) => ({
      isSmooth: () => true,
      ...(resource as Record<string, unknown>),
    }),
  };
}

jest.mock('../ResourcesLoader', () => ({
  __esModule: true,
  default: {
    getResourceFullUrl: () => 'file:///fake-resource.png',
    getResourceUrls: () => [],
  },
}));

const PIXI = require('pixi.js') as typeof PixiType;
const PIXI3D = require('@pixi/3d') as typeof Pixi3DType;
const pixiResourcesLoaderModule = require('./PixiResourcesLoader') as {
  default: typeof PixiResourcesLoaderType;
  createPixiTextureFromUrl: typeof createPixiTextureFromUrlType;
  isPixiTextureValid: typeof isPixiTextureValidType;
};
const PixiResourcesLoader = pixiResourcesLoaderModule.default;
const { createPixiTextureFromUrl, isPixiTextureValid } =
  pixiResourcesLoaderModule;

const makeMockProject = (
  resourcesMap: Record<string, { kind: string; file?: string }> = {}
) =>
  ({
    getResourcesManager: () => ({
      hasResource: (name: string) => Boolean(resourcesMap[name]),
      getResource: (name: string) => ({
        getKind: () => resourcesMap[name]?.kind || '',
        getFile: () => resourcesMap[name]?.file || '',
        getMetadata: () => '',
      }),
    }),
  }) as unknown as gdProject;

describe('PixiResourcesLoader Pixi v8 + @pixi/3d audit', () => {
  afterEach(async () => {
    await PixiResourcesLoader.burstCache();
  });

  it('keeps the 2D model placeholder when the model fails to load', async () => {
    const extension = require('../../../../Extensions/3D/JsExtension.js');
    const RenderedInstance = require('./Renderers/RenderedInstance').default;
    const Rendered3DInstance =
      require('./Renderers/Rendered3DInstance').default;
    const registerInstanceRenderer = jest.fn();
    extension.registerInstanceRenderers({
      PIXI,
      PIXI3D,
      Pixi3DMath: {},
      RenderedInstance,
      Rendered3DInstance,
      registerInstanceRenderer,
      registerInstance3DRenderer: jest.fn(),
    });
    const registration = registerInstanceRenderer.mock.calls.find(
      ([type]) => type === 'Scene3D::Model3DObject'
    );
    if (!registration) throw new Error('Model 3D renderer was not registered');
    const [, Model3DRendered2DInstance] = registration;
    const container = new PIXI.Container();
    const instance = new gd.InitialInstance();
    const model = new gd.Model3DObjectConfiguration();
    model.updateProperty('modelResourceName', 'BrokenModel');
    const failure = new Error('Invalid model');
    const errorSpy = jest.spyOn(console, 'error').mockImplementation(() => {});
    try {
      new Model3DRendered2DInstance(
        makeMockProject(),
        instance,
        model,
        container,
        { get3DModel: () => Promise.reject(failure) }
      );
      await new Promise((resolve) => setTimeout(resolve, 0));
      expect(errorSpy).toHaveBeenCalledWith(
        'Unable to display 3D model "BrokenModel".',
        failure
      );
      expect(container.children).toHaveLength(1);
      expect(container.children[0]).toBeInstanceOf(PIXI.Graphics);
    } finally {
      errorSpy.mockRestore();
      container.destroy({ children: true });
      model.delete();
      instance.delete();
    }
  });

  it('provides valid Pixi v8 placeholder textures and safely falls back for empty or missing resources', () => {
    const invalidTex = PixiResourcesLoader.getInvalidPIXITexture();
    const loadingTex = PixiResourcesLoader.getLoadingPIXITexture();
    expect(invalidTex).toBeInstanceOf(PIXI.Texture);
    expect(loadingTex).toBeInstanceOf(PIXI.Texture);

    const project = makeMockProject();
    expect(PixiResourcesLoader.getPIXITexture(project, '')).toBe(invalidTex);
    expect(PixiResourcesLoader.getPIXITexture(project, 'MissingImage')).toBe(
      invalidTex
    );
  });

  it('returns the invalid @pixi/3d Scene3DSource when requesting empty or non-3D model resources', async () => {
    const project = makeMockProject({
      NotAModel: { kind: 'image', file: 'sprite.png' },
    });

    const emptyModel = await PixiResourcesLoader.get3DModel(project, '');
    expect(emptyModel).toBeInstanceOf(PIXI3D.Scene3DSource);
    expect(emptyModel.materials[0]).toBeInstanceOf(PIXI3D.FlatMaterial);

    const missingModel = await PixiResourcesLoader.get3DModel(
      project,
      'NonExistentModel'
    );
    expect(missingModel).toBe(emptyModel);

    const wrongKindModel = await PixiResourcesLoader.get3DModel(
      project,
      'NotAModel'
    );
    expect(wrongKindModel).toBe(emptyModel);
  });

  it('clears 3D and 2D caches cleanly on burstCache without throwing', async () => {
    const project = makeMockProject();
    await expect(PixiResourcesLoader.burstCache()).resolves.toBeUndefined();
    const fallbackModel = await PixiResourcesLoader.get3DModel(project, '');
    expect(fallbackModel).toBeInstanceOf(PIXI3D.Scene3DSource);
    await expect(PixiResourcesLoader.burstCache()).resolves.toBeUndefined();
  });

  it('reports HTTP errors for external glTF buffers and allows a later retry', async () => {
    const project = makeMockProject({ Model: { kind: 'model3D' } });
    const data = new TextEncoder().encode(
      JSON.stringify({
        asset: { version: '2.0' },
        buffers: [{ uri: 'mesh.bin', byteLength: 4 }],
      })
    ).buffer;
    const modelResponse = { ok: true, arrayBuffer: async () => data };
    const fetch = jest
      .fn()
      .mockResolvedValueOnce(modelResponse)
      .mockResolvedValueOnce({ ok: false, status: 404 })
      .mockResolvedValueOnce(modelResponse)
      .mockResolvedValueOnce({
        ok: true,
        arrayBuffer: async () => new ArrayBuffer(1),
      })
      .mockResolvedValueOnce(modelResponse)
      .mockResolvedValueOnce({
        ok: true,
        arrayBuffer: async () => new ArrayBuffer(4),
      });
    const originalFetch = global.fetch;
    global.fetch = fetch;
    try {
      await expect(
        PixiResourcesLoader.get3DModel(project, 'Model')
      ).rejects.toThrow(/buffer.*404/i);
      expect(fetch).toHaveBeenNthCalledWith(
        2,
        'file:///mesh.bin',
        expect.anything()
      );
      await expect(
        PixiResourcesLoader.get3DModel(project, 'Model')
      ).rejects.toThrow(/expected at least 4 bytes/i);
      await expect(
        PixiResourcesLoader.get3DModel(project, 'Model')
      ).resolves.toBeInstanceOf(PIXI3D.Scene3DSource);
      expect(fetch).toHaveBeenCalledTimes(6);
    } finally {
      global.fetch = originalFetch;
    }
  });

  it('treats pending 1x1 Image textures as invalid until onload completes and evicts failed 3D texture promises', async () => {
    const OriginalImage = global.Image;
    /** @type {Array<{ src: string; onload: (() => void) | null; onerror: ((e: unknown) => void) | null }>} */
    const createdImages: Array<{
      src: string;
      onload: (() => void) | null;
      onerror: ((e: unknown) => void) | null;
    }> = [];

    class FakeImage {
      crossOrigin: string | null = null;
      src = '';
      onload: (() => void) | null = null;
      onerror: ((e: unknown) => void) | null = null;
      width = 16;
      height = 16;
      constructor() {
        createdImages.push(this);
      }
    }

    (global as unknown as Record<string, unknown>).Image = FakeImage;
    try {
      const pendingTexture = createPixiTextureFromUrl(
        'https://example.test/a.png'
      );
      // Even though PixiJS v8 initializes new PIXI.Texture() with a 1x1 source,
      // pending/empty textures must NOT report valid before image.onload fires.
      expect(pendingTexture.source.width).toBe(1);
      expect(pendingTexture.source.height).toBe(1);
      expect(isPixiTextureValid(pendingTexture)).toBe(false);
      expect(isPixiTextureValid(new PIXI.Texture())).toBe(false);
      expect(isPixiTextureValid(PIXI.Texture.EMPTY)).toBe(false);

      expect(createdImages.length).toBe(1);
      createdImages[0].onload?.();
      expect(isPixiTextureValid(pendingTexture)).toBe(true);

      // Verify rejected get3DTexture promise is evicted so a subsequent retry is not stuck returning the rejected promise.
      const gdRuntime = (global as unknown as { gd: libGDevelop }).gd;
      const realProject = gdRuntime.ProjectHelper.createNewGDJSProject();
      const badImgRes = new gdRuntime.ImageResource();
      badImgRes.setName('BadTex');
      badImgRes.setFile('bad.png');
      realProject.getResourcesManager().addResource(badImgRes);
      badImgRes.delete();

      const errorSpy = jest
        .spyOn(console, 'error')
        .mockImplementation(() => {});
      try {
        const firstAttempt = PixiResourcesLoader.get3DTexture(
          realProject,
          'BadTex'
        );
        // `getPIXITexture` created the 2nd FakeImage; trigger error so get3DTexture rejects
        // with "Can't load texture ... as it's not an image."
        createdImages[createdImages.length - 1].onerror?.(
          new Error('load fail')
        );
        await expect(firstAttempt).rejects.toThrow(/not an image/i);
        // Wait one tick for `.catch(...)` cache eviction, then verify retry creates a fresh promise.
        await Promise.resolve();
        const retryAttempt = PixiResourcesLoader.get3DTexture(
          realProject,
          'BadTex'
        );
        expect(retryAttempt).not.toBe(firstAttempt);
        // Catch any background rejection from retryAttempt on teardown.
        retryAttempt.catch(() => {});
      } finally {
        errorSpy.mockRestore();
        realProject.delete();
      }
    } finally {
      (global as unknown as Record<string, unknown>).Image = OriginalImage;
    }
  });
});
