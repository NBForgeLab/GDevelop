import path from 'path';
import * as realFs from 'fs';
import { tmpdir } from 'os';
import { findGDJS } from '../GameEngineFinder/LocalGDJSFinder';
import { setupAutocompletions } from './LocalCodeEditorAutocompletions';
import { type MonacoApi } from './MonacoSetup';

const gdjsRoot = path.resolve(__dirname, '../../resources/GDJS');

jest.mock('../GameEngineFinder/LocalGDJSFinder', () => ({
  findGDJS: jest.fn(),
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
  const findGDJSMock = jest.mocked(findGDJS);

  beforeEach(() => findGDJSMock.mockResolvedValue({ gdjsRoot }));

  it('skips the filesystem lookup when running in a browser', async () => {
    await jest.isolateModulesAsync(async () => {
      const optionalRequire = await import('../Utils/OptionalRequire');
      const emptyEnvironment = jest
        .spyOn(optionalRequire, 'default')
        .mockReturnValue(null);
      try {
        const finder = jest.mocked(
          (await import('../GameEngineFinder/LocalGDJSFinder')).findGDJS
        );
        finder.mockRejectedValue(new Error('Unsupported'));
        const { setupAutocompletions } =
          await import('./LocalCodeEditorAutocompletions');
        await expect(
          setupAutocompletions({} as MonacoApi)
        ).resolves.toBeUndefined();
        expect(finder).not.toHaveBeenCalled();
      } finally {
        emptyEnvironment.mockRestore();
      }
    });
  });

  it('loads linked sources while skipping broken links and directory cycles', async () => {
    const root = await realFs.promises.mkdtemp(path.join(tmpdir(), 'gdjs-'));
    const runtime = path.join(root, 'Runtime-sources');
    const types = path.join(runtime, 'types');
    const shared = path.join(root, 'shared');
    const source = path.join(shared, 'linked.d.ts');
    const libs = path.join(runtime, 'libs');
    const pixi = path.join(types, 'pixi');
    const directoryWithFileSuffix = path.join(runtime, 'directory.ts');
    const cycle = path.join(shared, 'cycle');
    const brokenLink = path.join(shared, 'broken');
    const content = 'declare const linked: number;';
    const addExtraLib = jest.fn();

    await realFs.promises.mkdir(types, { recursive: true });
    await realFs.promises.mkdir(shared);
    await realFs.promises.writeFile(source, content);
    for (const [target, link] of [
      [shared, libs],
      [shared, pixi],
      [shared, directoryWithFileSuffix],
      [shared, cycle],
      [path.join(root, 'missing'), brokenLink],
    ]) {
      await realFs.promises.symlink(target, link, 'junction');
    }
    try {
      findGDJSMock.mockResolvedValueOnce({ gdjsRoot: root });
      await setupAutocompletions({
        languages: { typescript: { javascriptDefaults: { addExtraLib } } },
      } as unknown as MonacoApi);
      expect(addExtraLib).toHaveBeenCalledWith(
        content,
        path.join(libs, 'linked.d.ts')
      );
      expect(addExtraLib).toHaveBeenCalledWith(
        content,
        path.join(pixi, 'linked.d.ts')
      );
      expect(
        addExtraLib.mock.calls.filter(([value]) => value === content)
      ).toHaveLength(2);
    } finally {
      for (const entry of [
        libs,
        pixi,
        directoryWithFileSuffix,
        cycle,
        brokenLink,
        source,
      ]) {
        await realFs.promises.unlink(entry);
      }
      for (const dir of [types, runtime, shared, root])
        await realFs.promises.rmdir(dir);
    }
  });

  it('skips autocompletion sources when the runtime source directory is missing', async () => {
    const emptyRoot = await realFs.promises.mkdtemp(
      path.join(tmpdir(), 'gdjs-')
    );
    const addExtraLib = jest.fn();
    const mockMonaco = {
      languages: { typescript: { javascriptDefaults: { addExtraLib } } },
    } as unknown as MonacoApi;

    try {
      findGDJSMock.mockResolvedValueOnce({ gdjsRoot: emptyRoot });
      await expect(setupAutocompletions(mockMonaco)).resolves.toBeUndefined();
      expect(addExtraLib).not.toHaveBeenCalled();
    } finally {
      await realFs.promises.rmdir(emptyRoot);
    }
  });

  it('registers available sources from runtime packages without newer directories', async () => {
    const root = await realFs.promises.mkdtemp(path.join(tmpdir(), 'gdjs-'));
    const runtime = path.join(root, 'Runtime-sources');
    const filename = path.join(runtime, 'legacy.js');
    const content = 'var legacy = true;';
    const addExtraLib = jest.fn();
    const mockMonaco = {
      languages: { typescript: { javascriptDefaults: { addExtraLib } } },
    } as unknown as MonacoApi;

    await realFs.promises.mkdir(runtime);
    await realFs.promises.writeFile(filename, content);
    try {
      findGDJSMock.mockResolvedValueOnce({ gdjsRoot: root });
      await setupAutocompletions(mockMonaco);
      expect(addExtraLib).toHaveBeenCalledWith(content, filename);
    } finally {
      await realFs.promises.unlink(filename);
      await realFs.promises.rmdir(runtime);
      await realFs.promises.rmdir(root);
    }
  });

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
