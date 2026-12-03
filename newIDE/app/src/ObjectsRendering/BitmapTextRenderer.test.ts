/** @jest-environment jsdom */

import * as PIXI from 'pixi.js-legacy';
import ObjectsRenderingService from './ObjectsRenderingService';
import PixiResourcesLoader from './PixiResourcesLoader';
import type {
  InstanceRendererConstructor,
  JsExtensionModule,
} from '../JsExtensionsLoader';

jest.mock('pixi.js-legacy', () => jest.requireActual('pixi.js'));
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

const makeFontData = (face: string) => {
  const data = new PIXI.BitmapFontData();
  data.info.push({ face, size: 12 });
  data.common.push({ lineHeight: 12 });
  data.page.push({ id: 0, file: 'atlas.png' });
  return data;
};

const flushFontLoad = () =>
  new Promise<void>((resolve) => setTimeout(resolve, 0));

describe('Bitmap Text editor rendering', () => {
  const texture = PIXI.Texture.fromBuffer(new Uint8Array(16), 2, 2);
  let project: gdProject;
  let instance: gdInitialInstance;
  let object: gdObjectJsImplementation;
  let BitmapTextRenderer: InstanceRendererConstructor;
  let getBitmapFontDataSpy: jest.SpyInstance<
    Promise<unknown>,
    [gdProject, string]
  >;

  beforeEach(() => {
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

    // Replace canvas glyph generation in Node with a real Pixi font.
    jest.spyOn(PIXI.BitmapFont, 'from').mockImplementation((key) => {
      const font = new PIXI.BitmapFont(makeFontData('Arial'), [texture]);
      PIXI.BitmapFont.available[key] = font;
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
      if (PIXI.BitmapFont.available[key]) PIXI.BitmapFont.uninstall(key);
    }
    jest.restoreAllMocks();
    object.delete();
    instance.delete();
    project.delete();
  });

  afterAll(() => texture.destroy(true));

  it.each(fontFormats)(
    'preserves the original registration when loading a %s font resource',
    async (format) => {
      const originalFont = PIXI.BitmapFont.install(
        makeFontData(fontName),
        texture
      );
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

      expect(renderer.getPixiObject()).toHaveProperty('fontName', fontKey);
      expect(PIXI.BitmapFont.available[fontName]).toBe(originalFont);
      expect(resourceFont.info[0].face).toBe(fontName);
      renderer.onRemovedFromScene();
      expect(PIXI.BitmapFont.available[fontKey]).toBeUndefined();
      expect(PIXI.BitmapFont.available[fontName]).toBe(originalFont);
    }
  );

  it('uses the registered fallback for non-font resource data', async () => {
    jest.spyOn(console, 'warn').mockImplementation(() => {});
    jest.spyOn(console, 'info').mockImplementation(() => {});
    getBitmapFontDataSpy.mockResolvedValue({ invalid: true });
    const install = jest.spyOn(PIXI.BitmapFont, 'install');

    const renderer = new BitmapTextRenderer(
      project,
      instance,
      object,
      new PIXI.Container(),
      PixiResourcesLoader
    );
    await flushFontLoad();

    expect(renderer.getPixiObject()).toHaveProperty('fontName', fallbackKey);
    expect(install).not.toHaveBeenCalled();
    renderer.onRemovedFromScene();
  });
});
