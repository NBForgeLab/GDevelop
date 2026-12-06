/** @jest-environment jsdom */

import * as PIXI from 'pixi.js';
import ObjectsRenderingService from './ObjectsRenderingService';
import PixiResourcesLoader from './PixiResourcesLoader';
import type {
  InstanceRendererConstructor,
  JsExtensionModule,
} from '../JsExtensionsLoader';

jest.mock('./PixiResourcesLoader', () => ({
  __esModule: true,
  default: {
    getPIXITexture: jest.fn(),
    getBitmapFontData: jest.fn(),
  },
}));
jest.mock('./ObjectsRenderingService', () => {
  const PIXI = jest.requireActual('pixi.js');
  const RenderedInstance = jest.requireActual(
    './Renderers/RenderedInstance'
  ).default;
  return {
    __esModule: true,
    default: {
      PIXI,
      RenderedInstance,
      rgbOrHexToHexNumber: () => 0xffffff,
      registerInstanceRenderer: jest.fn(),
    },
  };
});

const bitmapTextExtension: JsExtensionModule = require('../../../../Extensions/BitmapText/JsExtension.js');
const fontName = 'Shared editor font';
const fontKey = 'test-font@atlas';
const fallbackKey = 'GD-DEFAULT-BITMAP-FONT';
const fontFormats = ['parsed', 'fnt', 'xml', 'xml document'] as const;

const makeFontData = (face: string): PIXI.BitmapFontData => ({
  baseLineOffset: 0,
  chars: {},
  pages: [{ id: 0, file: 'atlas.png' }],
  lineHeight: 12,
  fontSize: 12,
  fontFamily: face,
  distanceField: { type: 'none', range: 0 },
});

const getCacheKey = (key: string) => `${key}-bitmap`;

const createDummyTexture = () =>
  new PIXI.Texture({
    source: new PIXI.BufferImageSource({
      resource: new Uint8Array(16),
      width: 2,
      height: 2,
    }),
  });

const flushFontLoad = () =>
  new Promise<void>((resolve) => setTimeout(resolve, 0));

describe('Bitmap Text editor rendering', () => {
  let texture: PIXI.Texture;
  let originalFontTexture: PIXI.Texture;
  let fallbackFontTexture: PIXI.Texture;
  let project: gdProject;
  let instance: gdInitialInstance;
  let object: gdObjectJsImplementation;
  let BitmapTextRenderer: InstanceRendererConstructor;
  let getBitmapFontDataSpy: jest.SpyInstance<
    Promise<unknown>,
    [gdProject, string]
  >;

  beforeEach(() => {
    texture = createDummyTexture();
    originalFontTexture = createDummyTexture();
    fallbackFontTexture = createDummyTexture();
    project = new gd.Project();
    instance = new gd.InitialInstance();
    object = new gd.ObjectJsImplementation();
    object.content = {
      text: '',
      align: 'left',
      tint: '255;255;255',
      scale: 1,
      bitmapFontResourceName: 'test-font',
      textureAtlasResourceName: 'atlas',
      verticalTextAlignment: 'top',
    };

    jest.spyOn(PixiResourcesLoader, 'getPIXITexture').mockReturnValue(texture);
    getBitmapFontDataSpy = jest.spyOn(PixiResourcesLoader, 'getBitmapFontData');

    // Replace canvas glyph generation in Node with a cached Pixi v8 BitmapFont.
    jest.spyOn(PIXI.BitmapFont, 'install').mockImplementation((options) => {
      const name = (typeof options === 'string' ? options : options.name) || '';
      const font = new PIXI.BitmapFont({
        data: makeFontData(name),
        textures: [fallbackFontTexture],
      });
      PIXI.Cache.set(name, font);
      font.once('destroy', () => {
        if (PIXI.Cache.has(name)) {
          PIXI.Cache.remove(name);
        }
      });
      return font;
    });
    jest
      .spyOn(ObjectsRenderingService, 'registerInstanceRenderer')
      .mockImplementation(
        (_type: string, renderer: InstanceRendererConstructor) => {
          BitmapTextRenderer = renderer;
        }
      );
    bitmapTextExtension.registerInstanceRenderers?.(ObjectsRenderingService);
  });

  afterEach(() => {
    for (const key of [fontName, fontKey, fallbackKey, 'Arial']) {
      const cacheKey = getCacheKey(key);
      const cachedFont = PIXI.Cache.has(cacheKey)
        ? PIXI.Cache.get<PIXI.BitmapFont>(cacheKey)
        : null;
      if (PIXI.Cache.has(key)) {
        PIXI.Cache.remove(key);
      } else if (PIXI.Cache.has(cacheKey)) {
        PIXI.Cache.remove(cacheKey);
      }
      if (cachedFont && cachedFont.pages) {
        cachedFont.destroy();
      }
    }
    if (!texture.destroyed) texture.destroy(true);
    if (!originalFontTexture.destroyed) originalFontTexture.destroy(true);
    if (!fallbackFontTexture.destroyed) fallbackFontTexture.destroy(true);
    jest.restoreAllMocks();
    object.delete();
    instance.delete();
    project.delete();
  });

  it.each(fontFormats)(
    'preserves the original registration when loading a %s font resource',
    async (format) => {
      const originalFont = new PIXI.BitmapFont({
        data: makeFontData(fontName),
        textures: [originalFontTexture],
      });
      PIXI.Cache.set(fontName, originalFont);

      const resourceFont = makeFontData(fontName);
      const fnt = `info face="${fontName}" size=12
common lineHeight=12
page id=0 file="atlas.png"
chars count=0`;
      const xml = `<font>
<info face="${fontName}" size="12" />
<common lineHeight="12" />
<pages><page id="0" file="atlas.png" /></pages>
<chars count="0" />
</font>`;
      const sourceByFormat = {
        parsed: resourceFont,
        fnt,
        xml,
        'xml document': new DOMParser().parseFromString(xml, 'text/xml'),
      };
      getBitmapFontDataSpy.mockResolvedValue(sourceByFormat[format]);

      const renderer = new BitmapTextRenderer(
        project,
        instance,
        object,
        new PIXI.Container(),
        PixiResourcesLoader
      );
      await flushFontLoad();

      const bitmapText = renderer.getPixiObject() as PIXI.BitmapText;
      expect(bitmapText.style.fontFamily).toBe(fontKey);
      expect(PIXI.Cache.get(getCacheKey(fontName))).toBe(originalFont);
      expect(resourceFont.fontFamily).toBe(fontName);
      renderer.onRemovedFromScene();
      expect(PIXI.Cache.has(getCacheKey(fontKey))).toBe(false);
      expect(PIXI.Cache.get(getCacheKey(fontName))).toBe(originalFont);
    }
  );

  it('uses the registered fallback for non-font resource data', async () => {
    jest.spyOn(console, 'warn').mockImplementation(() => {});
    jest.spyOn(console, 'info').mockImplementation(() => {});
    getBitmapFontDataSpy.mockResolvedValue({ invalid: true });
    const install = PIXI.BitmapFont.install as jest.Mock;
    install.mockClear();

    const renderer = new BitmapTextRenderer(
      project,
      instance,
      object,
      new PIXI.Container(),
      PixiResourcesLoader
    );
    await flushFontLoad();

    const bitmapText = renderer.getPixiObject() as PIXI.BitmapText;
    expect(bitmapText.style.fontFamily).toBe(fallbackKey);
    expect(install).toHaveBeenCalledTimes(1);
    renderer.onRemovedFromScene();
  });
});
