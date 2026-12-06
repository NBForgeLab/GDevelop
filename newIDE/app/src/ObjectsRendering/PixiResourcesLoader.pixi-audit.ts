/** @jest-environment jsdom */

import type * as PixiType from 'pixi.js';
import type * as Pixi3DType from '@pixi/3d';
import type PixiResourcesLoaderType from './PixiResourcesLoader';

if (typeof global.TextDecoder === 'undefined') {
  const nodeUtil = require('util');
  (global as unknown as Record<string, unknown>).TextDecoder =
    nodeUtil.TextDecoder;
  (global as unknown as Record<string, unknown>).TextEncoder =
    nodeUtil.TextEncoder;
}

jest.mock('../ResourcesLoader', () => ({
  __esModule: true,
  default: {
    getResourceFullUrl: jest.fn(() => 'file:///fake-resource.png'),
    getResourceUrls: jest.fn(() => []),
  },
}));

const PIXI = require('pixi.js') as typeof PixiType;
const PIXI3D = require('@pixi/3d') as typeof Pixi3DType;
const PixiResourcesLoader = (
  require('./PixiResourcesLoader') as {
    default: typeof PixiResourcesLoaderType;
  }
).default;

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
});
