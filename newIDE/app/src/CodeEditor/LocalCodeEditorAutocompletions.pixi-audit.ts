import path from 'path';
import * as realFs from 'fs';
import { setupAutocompletions } from './LocalCodeEditorAutocompletions';
import { type MonacoApi } from './MonacoSetup';

const gdjsRoot = path.resolve(__dirname, '../../resources/GDJS');

jest.mock('../GameEngineFinder/LocalGDJSFinder', () => ({
  findGDJS: () =>
    Promise.resolve({
      gdjsRoot: require('path').resolve(__dirname, '../../resources/GDJS'),
    }),
}));

jest.mock('../Utils/OptionalRequire', () => ({
  __esModule: true,
  default: (moduleName: string) => {
    if (moduleName === 'fs') return require('fs');
    if (moduleName === 'path') return require('path');
    return null;
  },
}));

describe('LocalCodeEditorAutocompletions Pixi v8 + @pixi/3d audit', () => {
  it('registers Pixi v8 and @pixi/3d type declarations without excluded bundles or Three.js references', async () => {
    const addExtraLib = jest.fn();
    const errorSpy = jest.spyOn(console, 'error').mockImplementation(() => {});

    const mockMonaco = {
      languages: {
        typescript: {
          javascriptDefaults: {
            addExtraLib,
          },
        },
      },
    } as unknown as MonacoApi;

    try {
      expect(realFs.existsSync(path.join(gdjsRoot, 'Runtime-sources'))).toBe(
        true
      );

      await setupAutocompletions(mockMonaco);

      // Give asynchronous fs.readdir / fs.readFile callbacks time to complete.
      await new Promise((resolve) => setTimeout(resolve, 1500));

      expect(errorSpy).not.toHaveBeenCalled();

      const registeredPaths = addExtraLib.mock.calls.map(
        (call) => call[1] as string
      );
      expect(registeredPaths.length).toBeGreaterThan(20);

      const normalizedPaths = registeredPaths.map((p) => p.replace(/\\/g, '/'));

      // Pixi v8 and @pixi/3d typings must be registered recursively.
      expect(
        normalizedPaths.some((p) => p.includes('Runtime-sources/types/pixi/'))
      ).toBe(true);
      expect(
        normalizedPaths.some((p) =>
          p.includes('Runtime-sources/types/pixi-3d/')
        )
      ).toBe(true);

      // Global PIXI3D declaration must be included so JS events get `PIXI3D.*` typings.
      expect(
        normalizedPaths.some((p) => p.endsWith('global-pixi-3d.d.ts'))
      ).toBe(true);

      // Excluded global/bundle files must never be added alongside recursive typings.
      for (const excluded of [
        'global-pixi.d.ts',
        'global-pixi-filters.d.ts',
        'pixi-tilemap.d.ts',
        '/pixi.js',
        '/pixi-3d.js',
      ]) {
        expect(normalizedPaths.some((p) => p.endsWith(excluded))).toBe(false);
      }

      // Obsolete Three.js bundles/typings must not appear.
      expect(
        normalizedPaths.some(
          (p) =>
            p.toLowerCase().includes('three.js') ||
            p.toLowerCase().includes('threeaddons')
        )
      ).toBe(false);
    } finally {
      errorSpy.mockRestore();
    }
  });
});
