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
    const Pixi3DMath = require('./Pixi3DMath');
    const registerInstanceRenderer = jest.fn();
    extension.registerInstanceRenderers({
      PIXI,
      PIXI3D,
      Pixi3DMath,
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

  it('prepares skinned geometries for PixiResourcesLoader.get3DModel and Model3DRendered3DInstance without breaking unskinned culling or bounds3D', async () => {
    const positions = new Float32Array([-10, -0.5, 0, -8, -0.5, 0, -9, 0.5, 0]);
    const normals = new Float32Array([0, 0, 1, 0, 0, 1, 0, 0, 1]);
    const joints = new Uint8Array([0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0]);
    const weights = new Float32Array([1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0]);
    const indices = new Uint16Array([0, 1, 2]);
    const ibm = new Float32Array([
      1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1,
    ]);
    const views = [positions, normals, joints, weights, indices, ibm];
    let byteLength = 0;
    const bufferViews: Array<{
      buffer: number;
      byteOffset: number;
      byteLength: number;
    }> = [];
    const chunks: Uint8Array[] = [];
    for (const view of views) {
      const bytes = new Uint8Array(
        view.buffer,
        view.byteOffset,
        view.byteLength
      );
      bufferViews.push({
        buffer: 0,
        byteOffset: byteLength,
        byteLength: bytes.byteLength,
      });
      chunks.push(bytes);
      byteLength += Math.ceil(bytes.byteLength / 4) * 4;
    }
    const binBuffer = new ArrayBuffer(byteLength);
    const binBytes = new Uint8Array(binBuffer);
    bufferViews.forEach((bv, idx) => binBytes.set(chunks[idx], bv.byteOffset));

    const gltfJson = {
      asset: { version: '2.0' },
      buffers: [{ uri: 'skinned-shared.bin', byteLength }],
      bufferViews,
      accessors: [
        {
          bufferView: 0,
          componentType: 5126,
          count: 3,
          type: 'VEC3',
          min: [-10, -0.5, 0],
          max: [-8, 0.5, 0],
        },
        { bufferView: 1, componentType: 5126, count: 3, type: 'VEC3' },
        { bufferView: 2, componentType: 5121, count: 3, type: 'VEC4' },
        { bufferView: 3, componentType: 5126, count: 3, type: 'VEC4' },
        { bufferView: 4, componentType: 5123, count: 3, type: 'SCALAR' },
        { bufferView: 5, componentType: 5126, count: 1, type: 'MAT4' },
      ],
      materials: [
        {
          name: 'Mat',
          pbrMetallicRoughness: { baseColorFactor: [1, 0, 0, 1] },
        },
      ],
      meshes: [
        {
          name: 'SharedMesh',
          primitives: [
            {
              attributes: { POSITION: 0, NORMAL: 1, JOINTS_0: 2, WEIGHTS_0: 3 },
              indices: 4,
              material: 0,
            },
          ],
        },
      ],
      skins: [{ joints: [0], inverseBindMatrices: 5 }],
      nodes: [
        { name: 'RootBone', translation: [0, 0, 0] },
        { name: 'SkinnedMeshNode', mesh: 0, skin: 0 },
        { name: 'UnskinnedTwinNode', mesh: 0 },
      ],
      scene: 0,
      scenes: [{ nodes: [0, 1, 2] }],
    };

    const project = makeMockProject({
      SkinnedShared: { kind: 'model3D', file: 'skinned-shared.gltf' },
    });
    const gltfBytes = new TextEncoder().encode(JSON.stringify(gltfJson)).buffer;
    const originalFetch = global.fetch;
    global.fetch = jest
      .fn()
      .mockResolvedValueOnce({ ok: true, arrayBuffer: async () => gltfBytes })
      .mockResolvedValueOnce({ ok: true, arrayBuffer: async () => binBuffer });

    try {
      const source = await PixiResourcesLoader.get3DModel(
        project,
        'SkinnedShared'
      );
      const model = new PIXI3D.Model3D(source);
      const skinned: Pixi3DType.Mesh3D[] = [];
      const unskinned: Pixi3DType.Mesh3D[] = [];
      model.traverse((node) => {
        if (node instanceof PIXI3D.Mesh3D) {
          if (node.skeleton) skinned.push(node);
          else unskinned.push(node);
        }
      });
      expect(skinned).toHaveLength(1);
      expect(unskinned).toHaveLength(1);
      expect(skinned[0].geometry).not.toBe(unskinned[0].geometry);
      expect(skinned[0].geometry.dynamic).toBe(true);
      expect(skinned[0].geometry.bounds3D.min.x).toBe(-10);
      expect(skinned[0].geometry.bounds3D.max.x).toBe(-8);
      expect(unskinned[0].geometry.dynamic).toBe(false);
      expect(unskinned[0].geometry.boundsSphere.radius).toBeGreaterThan(1);
      model.destroy();

      // Also verify Model3DRendered3DInstance idempotently prepares a raw parseGltf source.
      const rawSource = await PIXI3D.parseGltf(
        gltfJson as unknown as Pixi3DType.GltfFormat,
        [binBuffer],
        []
      );
      const extension = require('../../../../Extensions/3D/JsExtension.js');
      const RenderedInstance = require('./Renderers/RenderedInstance').default;
      const Rendered3DInstance =
        require('./Renderers/Rendered3DInstance').default;
      const Pixi3DMath = require('./Pixi3DMath');
      const {
        Model3DWinding,
      } = require('../../../../GDJS/Runtime/Pixi3D/Model3DWinding');
      const {
        prepareSkinnedModelSource,
      } = require('../../../../GDJS/Runtime/Pixi3D/Model3DTextures');
      const registerInstance3DRenderer = jest.fn();
      extension.registerInstanceRenderers({
        PIXI,
        PIXI3D,
        Pixi3DMath,
        Model3DWinding,
        prepareSkinnedModelSource,
        RenderedInstance,
        Rendered3DInstance,
        registerInstanceRenderer: jest.fn(),
        registerInstance3DRenderer,
      });
      const registration = registerInstance3DRenderer.mock.calls.find(
        ([type]) => type === 'Scene3D::Model3DObject'
      );
      if (!registration)
        throw new Error('Model 3D 3D renderer was not registered');
      const [, Model3DRendered3DInstance] = registration;
      const container2D = new PIXI.Container();
      const container3D = new PIXI3D.Container3D();
      const instance = new gd.InitialInstance();
      const modelConfig = new gd.Model3DObjectConfiguration();
      modelConfig.updateProperty('modelResourceName', 'SkinnedShared');
      try {
        const rendered = new Model3DRendered3DInstance(
          makeMockProject(),
          instance,
          modelConfig,
          container2D,
          container3D,
          { get3DModel: () => Promise.resolve(rawSource) }
        );
        rendered.update3DObject();
        await new Promise((resolve) => setTimeout(resolve, 0));
        expect(rendered._model3D).toBeInstanceOf(PIXI3D.Model3D);
        const editorSkinned: Pixi3DType.Mesh3D[] = [];
        const editorUnskinned: Pixi3DType.Mesh3D[] = [];
        rendered._model3D.traverse((node: Pixi3DType.Container3D) => {
          if (node instanceof PIXI3D.Mesh3D) {
            if (node.skeleton) editorSkinned.push(node);
            else editorUnskinned.push(node);
          }
        });
        expect(editorSkinned).toHaveLength(1);
        expect(editorUnskinned).toHaveLength(1);
        expect(editorSkinned[0].geometry).not.toBe(editorUnskinned[0].geometry);
        expect(editorSkinned[0].geometry.dynamic).toBe(true);
        expect(editorUnskinned[0].geometry.dynamic).toBe(false);
        expect(editorUnskinned[0].geometry.boundsSphere.radius).toBeGreaterThan(
          1
        );
        rendered.onRemovedFromScene();
      } finally {
        container2D.destroy({ children: true });
        container3D.destroy({ children: true });
        modelConfig.delete();
        instance.delete();
        rawSource.destroy();
      }
    } finally {
      global.fetch = originalFetch;
    }
  });

  it('recreates Cube3D transparent material if destroyed, ignores stale _update3DObjectMaterials responses, and survives destroyed owned buffer on flip', async () => {
    const extension = require('../../../../Extensions/3D/JsExtension.js');
    const RenderedInstance = require('./Renderers/RenderedInstance').default;
    const Rendered3DInstance =
      require('./Renderers/Rendered3DInstance').default;
    const Pixi3DMath = require('./Pixi3DMath');
    const {
      rgbOrHexToHexNumber,
      hexNumberToRGBArray,
    } = require('../Utils/ColorTransformer');
    const registerInstance3DRenderer = jest.fn();
    extension.registerInstanceRenderers({
      PIXI,
      PIXI3D,
      Pixi3DMath,
      RenderedInstance,
      Rendered3DInstance,
      rgbOrHexToHexNumber,
      hexNumberToRGBArray,
      registerInstanceRenderer: jest.fn(),
      registerInstance3DRenderer,
    });
    const registration = registerInstance3DRenderer.mock.calls.find(
      ([type]) => type === 'Scene3D::Cube3DObject'
    );
    if (!registration) {
      throw new Error('Cube 3D renderer was not registered');
    }
    const [, RenderedCube3DObject3DInstance] = registration;

    const createCubeContent = () => ({
      width: 100,
      height: 100,
      depth: 100,
      enableTextureTransparency: false,
      facesOrientation: 'Y',
      frontFaceResourceName: 'SlowTex',
      backFaceResourceName: '',
      backFaceUpThroughWhichAxisRotation: 'X',
      leftFaceResourceName: '',
      rightFaceResourceName: '',
      topFaceResourceName: '',
      bottomFaceResourceName: '',
      frontFaceVisible: true,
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

    type DeferredMaterial = {
      promise: Promise<Pixi3DType.BaseMaterial3D>;
      resolve: (mat: Pixi3DType.BaseMaterial3D) => void;
    };
    const makeDeferred = (): DeferredMaterial => {
      let resolve!: (mat: Pixi3DType.BaseMaterial3D) => void;
      const promise = new Promise<Pixi3DType.BaseMaterial3D>((res) => {
        resolve = res;
      });
      return { promise, resolve };
    };

    const slowDeferred = makeDeferred();
    const slowMaterial = new PIXI3D.FlatMaterial({ baseColor: 0xff0000 });
    const fastMaterial = new PIXI3D.FlatMaterial({ baseColor: 0x00ff00 });
    const fallbackMaterial = new PIXI3D.FlatMaterial({ baseColor: 0xffffff });

    const mockResourcesLoader = {
      get3DMaterial: jest.fn(
        (
          _project: unknown,
          resourceName: string
        ): Promise<Pixi3DType.BaseMaterial3D> => {
          if (resourceName === 'SlowTex') return slowDeferred.promise;
          if (resourceName === 'FastTex') return Promise.resolve(fastMaterial);
          return Promise.resolve(fallbackMaterial);
        }
      ),
    };

    const gdRuntime = (global as unknown as { gd: libGDevelop }).gd;
    const container2D = new PIXI.Container();
    const container3D = new PIXI3D.Container3D();
    const instance1 = new gdRuntime.InitialInstance();
    const instance2 = new gdRuntime.InitialInstance();
    const cubeConfig = new gdRuntime.ObjectJsImplementation();
    (
      cubeConfig as unknown as { content: ReturnType<typeof createCubeContent> }
    ).content = createCubeContent();

    try {
      const rendered1 = new RenderedCube3DObject3DInstance(
        makeMockProject(),
        instance1,
        cubeConfig,
        container2D,
        container3D,
        mockResourcesLoader
      );

      // Flush initial async material update on instance1 where back/left/right/top/bottom are hidden
      // and front is awaiting SlowTex.
      // First update immediately to FastTex before SlowTex resolves to test out-of-order race.
      (
        cubeConfig as unknown as {
          content: ReturnType<typeof createCubeContent>;
        }
      ).content.frontFaceResourceName = 'FastTex';
      rendered1.update3DObject();

      // Wait for FastTex promise chain to resolve and apply.
      await new Promise((resolve) => setTimeout(resolve, 0));
      expect(rendered1._faceMeshes[4].material).toBe(fastMaterial);

      // Now resolve the older SlowTex promise: stale response MUST be ignored!
      slowDeferred.resolve(slowMaterial);
      await new Promise((resolve) => setTimeout(resolve, 0));
      expect(rendered1._faceMeshes[4].material).toBe(fastMaterial);

      // Verify transparent material recreation if destroyed:
      // Destroy the cached transparent material used on hidden face mesh[5] (back).
      const oldTransparentMat = rendered1._faceMeshes[5]
        .material as Pixi3DType.BaseMaterial3D;
      oldTransparentMat.destroy();
      expect(oldTransparentMat.destroyed).toBe(true);

      const rendered2 = new RenderedCube3DObject3DInstance(
        makeMockProject(),
        instance2,
        cubeConfig,
        container2D,
        container3D,
        mockResourcesLoader
      );
      await new Promise((resolve) => setTimeout(resolve, 0));
      const newTransparentMat = rendered2._faceMeshes[5]
        .material as Pixi3DType.BaseMaterial3D;
      expect(newTransparentMat).not.toBe(oldTransparentMat);
      expect(newTransparentMat.destroyed).toBe(false);

      // Verify negative-scale winding inversion survives destroyed ownedGeometry (buffers === null).
      (
        cubeConfig as unknown as {
          content: ReturnType<typeof createCubeContent>;
        }
      ).content.tint = '0;255;0';
      rendered2.update3DObject();
      const destroyedOwnedGeo = rendered2._faceMeshes[4]
        .geometry as Pixi3DType.Geometry3D;
      expect(destroyedOwnedGeo.dynamic).toBe(true);
      destroyedOwnedGeo.destroy(true);
      expect(destroyedOwnedGeo.buffers).toBe(null);

      instance2.setFlippedX(true);
      rendered2.update3DObject();
      const recreatedGeo = rendered2._faceMeshes[4]
        .geometry as Pixi3DType.Geometry3D;
      expect(recreatedGeo).not.toBe(destroyedOwnedGeo);
      expect(recreatedGeo.buffers).not.toBe(null);
      expect(Array.from(recreatedGeo.indices as Uint16Array)).toEqual([
        0, 2, 1, 2, 3, 1,
      ]);

      rendered1.onRemovedFromScene();
      rendered2.onRemovedFromScene();
    } finally {
      container2D.destroy({ children: true });
      container3D.destroy({ children: true });
      cubeConfig.delete();
      instance1.delete();
      instance2.delete();
      slowMaterial.destroy();
      fastMaterial.destroy();
      fallbackMaterial.destroy();
    }
  });
});
