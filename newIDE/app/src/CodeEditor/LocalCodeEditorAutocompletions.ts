import { findGDJS } from '../GameEngineFinder/LocalGDJSFinder';
import optionalRequire from '../Utils/OptionalRequire';
import { type MonacoApi } from './MonacoSetup';
const fs: typeof import('fs') | null = optionalRequire('fs');
const path: typeof import('path') | null = optionalRequire('path');

// Avoid conflicts in declaration of PIXI namespace and exclude prebuilt JS bundles.
const excludedFiles = [
  'global-pixi.d.ts',
  'global-pixi-filters.d.ts',
  'pixi-tilemap.d.ts',
  'pixi.js',
  'pixi-3d.js',
];

type SourceFile = { filename: string; content: string };
type SourceEntry = { name: string; isDirectory: boolean; isFile: boolean };

export const setupAutocompletions = async (
  monaco: MonacoApi
): Promise<void> => {
  if (!fs || !path) return;
  const { gdjsRoot } = await findGDJS();

  const readDirectory = async (folder: string): Promise<SourceEntry[]> => {
    const entries = await fs.promises.readdir(folder, { withFileTypes: true });
    const sources = await Promise.all(
      entries.map(async (entry) => {
        const type = entry.isSymbolicLink()
          ? await fs.promises
              .stat(path.join(folder, entry.name))
              .catch((error) => {
                if (error.code === 'ENOENT') return null;
                throw error;
              })
          : entry;
        if (!type) return null;
        return {
          name: entry.name,
          isDirectory: type.isDirectory(),
          isFile: type.isFile(),
        };
      })
    );
    return sources.filter((entry) => entry !== null);
  };

  const readSources = async (
    folder: string,
    recursive = false,
    directoryEntries?: SourceEntry[],
    ancestors: ReadonlySet<string> = new Set()
  ): Promise<SourceFile[]> => {
    let childAncestors = ancestors;
    if (recursive) {
      const realFolder = await fs.promises.realpath(folder);
      if (ancestors.has(realFolder)) return [];
      childAncestors = new Set(ancestors).add(realFolder);
    }
    const entries = directoryEntries ?? (await readDirectory(folder));
    const groups = await Promise.all(
      entries.map(async (entry) => {
        const filename = path.join(folder, entry.name);
        if (entry.isDirectory)
          return recursive
            ? readSources(filename, true, undefined, childAncestors)
            : [];
        if (
          !entry.isFile ||
          excludedFiles.includes(entry.name) ||
          !(recursive ? /\.(ts|js)$/ : /\.(tsx?|js)$/).test(entry.name)
        )
          return [];
        return [
          { filename, content: await fs.promises.readFile(filename, 'utf8') },
        ];
      })
    );
    return groups.flat();
  };

  // Register the sources to preserve the types and comments stripped from the runtime build.
  const runtime = path.join(gdjsRoot, 'Runtime-sources');
  const runtimeEntries = await readDirectory(runtime).catch((error) => {
    if (error.code === 'ENOENT') return null;
    throw error;
  });
  if (!runtimeEntries) return;
  const runtimeFolders = new Set([
    'libs',
    'pixi-renderers',
    'Pixi3D',
    'howler-sound-manager',
    'fontfaceobserver-font-manager',
    'events-tools',
    'InGameEditor',
    'gameplay-tests',
  ]);
  const sources = await Promise.all([
    readSources(runtime, false, runtimeEntries),
    ...runtimeEntries
      .filter((entry) => entry.isDirectory)
      .map(async ({ name }) => {
        const folder = path.join(runtime, name);
        if (name === 'types') {
          const entries = await readDirectory(folder);
          const pixiDirectories = entries.filter(
            (entry) =>
              entry.isDirectory && ['pixi', 'pixi-3d'].includes(entry.name)
          );
          return (
            await Promise.all([
              readSources(folder, false, entries),
              ...pixiDirectories.map(({ name }) =>
                readSources(path.join(folder, name), true)
              ),
            ])
          ).flat();
        }
        if (name === 'Extensions') {
          const entries = await readDirectory(folder);
          return (
            await Promise.all(
              entries
                .filter((entry) => entry.isDirectory)
                .map(({ name }) => readSources(path.join(folder, name)))
            )
          ).flat();
        }
        return runtimeFolders.has(name) ? readSources(folder) : [];
      }),
  ]);

  const defaults = monaco.languages.typescript.javascriptDefaults;
  for (const { filename, content } of sources.flat())
    defaults.addExtraLib(content, filename);

  defaults.addExtraLib(
    `
/** Represents the scene being played. */
var runtimeScene = new gdjs.RuntimeScene();

/**
 * The instances of objects that are passed to your JavaScript function.
 * @type {gdjs.RuntimeObject[]}
 */
var objects = [];

/**
 * @type {EventsFunctionContext}
 */
var eventsFunctionContext = {};
`,
    'this-mock-the-context-of-events.js'
  );

  defaults.addExtraLib(
    `
/**
 * The harness driving the game in a gameplay test: step frames, simulate
 * the player inputs and inspect the objects of the scene.
 * (Only defined in gameplay test scripts.)
 * @type {gdjs.gameplayTests.GameplayTestHarness}
 */
var harness;
`,
    'this-mock-the-context-of-gameplay-tests.js'
  );
};
