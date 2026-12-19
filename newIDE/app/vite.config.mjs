import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { build, defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import babel, { defineRolldownBabelPreset } from '@rolldown/plugin-babel';
import commonjs from 'vite-plugin-commonjs';
import {
  init as initCjsLexer,
  parse as parseCjsExports,
} from 'cjs-module-lexer';

let cjsLexerInitPromise = null;
const ensureCjsLexer = () => {
  if (!cjsLexerInitPromise) {
    cjsLexerInitPromise = initCjsLexer();
  }
  return cjsLexerInitPromise;
};

const BROWSER_TARGET = [
  'chrome111',
  'edge111',
  'firefox114',
  'safari16.4',
  'ios16.4',
];

const appDir = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(appDir, '..', '..');
const publicDir = path.join(appDir, 'public');
const outDir = path.join(appDir, process.env.VITE_OUT_DIR || 'build');
const virtualHtmlId = path.join(appDir, 'index.html');
const gdjsForWebAppDir = path.join(
  appDir,
  'node_modules',
  'GDJS-for-web-app-only'
);

const resolveSourceFile = (
  basePathWithoutExt,
  extensions = ['.tsx', '.ts', '.jsx', '.js']
) => {
  for (const ext of extensions) {
    const candidate = `${basePathWithoutExt}${ext}`;
    if (fs.existsSync(path.join(appDir, candidate))) {
      return candidate;
    }
  }
  return `${basePathWithoutExt}.js`;
};

const WORKER_FACTORY_SUFFIXES = [
  path.join('src', 'Utils', 'BackgroundSerializerWorkerFactory'),
  path.join(
    'src',
    'ResourcesList',
    'ResourcePreview',
    'Resource3DPreviewWorkerFactory'
  ),
];
const isWorkerFactoryPath = (filePath) =>
  WORKER_FACTORY_SUFFIXES.some(
    (suffix) =>
      filePath.endsWith(`${suffix}.js`) || filePath.endsWith(`${suffix}.ts`)
  );
const CLASSIC_WORKER_PREFIX = '/@gdevelop-classic-worker/';
const VIRTUAL_CLASSIC_WORKER_FACTORY_PREFIX =
  '\0gdevelop-classic-worker-factory:';

const LOCALES_PATH_RE = /[\\/]src[\\/]locales[\\/]/;
const LOCALE_CHUNK_FACADE_RE = /[\\/]src[\\/]locales[\\/]([^\\/]+)[\\/]/;
const MONACO_CHUNK_RE = /[\\/]node_modules[\\/](?:react-)?monaco-editor[\\/]/;
const VENDOR_PIXI_RE =
  /[\\/]node_modules[\\/](?:pixi\.js|pixi-filters|@pixi|@esotericsoftware[\\/](?:spine-pixi-v8|spine-canvas|spine-core))[\\/]/;
const VENDOR_FIREBASE_RE = /[\\/]node_modules[\\/](?:firebase|@firebase)[\\/]/;
const SOURCE_CODE_RE = /[\\/]newIDE[\\/]app[\\/]src[\\/].*\.(js|jsx|ts|tsx)$/;
const REACT_VIRTUALIZED_ON_SCROLL_RE =
  /react-virtualized[\\/]dist[\\/]es[\\/]WindowScroller[\\/]utils[\\/]onScroll\.js$/;
const REACT_VIRTUALIZED_BAD_IMPORT =
  "import { bpfrpt_proptype_WindowScroller } from '../WindowScroller.js';";
const MONACO_FIND_WIDGET_CSS_RE =
  /[\\/]monaco-editor[\\/]esm[\\/]vs[\\/]editor[\\/]contrib[\\/]find[\\/]findWidget\.css$/;
const COMMONJS_SOURCE_PATTERNS = [
  /[\\/]resources[\\/]GDJS[\\/]Runtime[\\/]Extensions[\\/][^\\/]+[\\/]JsExtension\.js$/,
  LOCALES_PATH_RE,
  /[\\/]src[\\/]GameEngineFinder[\\/]LocalGDJSFinder\.(js|ts|tsx)$/,
  /[\\/]src[\\/]JsExtensionsLoader[\\/](LocalJsExtensionsFinder|LocalJsExtensionsLoader|BrowserJsExtensionsLoader|index)\.(js|ts|tsx)$/,
  /[\\/]src[\\/]Utils[\\/](MapFor|OptionalRequire)\.(js|ts|tsx)$/,
];

const isExplicitCommonJsModule = (id) => {
  const cleanId = id.split('?')[0];
  return COMMONJS_SOURCE_PATTERNS.some((pattern) => pattern.test(cleanId));
};

const normalizePublicUrl = (rawPublicUrl, command) => {
  if (rawPublicUrl !== undefined) {
    if (rawPublicUrl === '/') return '';
    return rawPublicUrl.endsWith('/')
      ? rawPublicUrl.slice(0, -1)
      : rawPublicUrl;
  }
  return command === 'build' ? '.' : '';
};

const computeViteBase = (publicUrl, command) => {
  if (command !== 'build') return '/';
  if (publicUrl === '.' || publicUrl === './') return './';
  if (!publicUrl) return '/';
  return publicUrl.endsWith('/') ? publicUrl : `${publicUrl}/`;
};

const renderViteIndexHtml = ({ publicUrl }) => {
  const template = fs.readFileSync(path.join(publicDir, 'index.html'), 'utf8');
  const htmlWithPublicUrl = template.replace(/%PUBLIC_URL%/g, publicUrl);
  const globalShimScript =
    '<script>if(typeof globalThis.global==="undefined"){globalThis.global=globalThis;}if(typeof globalThis.process==="undefined"){globalThis.process={env:{},cwd:function(){return "/";}};}if(typeof globalThis.__dirname==="undefined"){globalThis.__dirname="/";}if(typeof globalThis.__filename==="undefined"){globalThis.__filename="/index.js";}</script>';
  const entryPath = resolveSourceFile('src/index');
  const entryScript = `<script type="module" src="/${entryPath}"></script>`;

  return htmlWithPublicUrl
    .replace('</head>', `  ${globalShimScript}\n  </head>`)
    .replace('</body>', `  ${entryScript}\n  </body>`);
};

/**
 * Serves and builds HTML from `public/index.html` without duplicating it or letting
 * Vite's static public copy overwrite the built `index.html`.
 */
const createGdevelopHtmlPlugin = ({ publicUrl, command }) => ({
  name: 'gdevelop-html',
  enforce: 'pre',
  configureServer(server) {
    server.middlewares.use(async (req, res, next) => {
      const requestPath = (req.url || '/').split('?')[0];
      if (
        (req.method === 'GET' || req.method === 'HEAD') &&
        (requestPath === '/' || requestPath === '/index.html')
      ) {
        try {
          const rawHtml = renderViteIndexHtml({ publicUrl });
          const transformedHtml = await server.transformIndexHtml(
            req.url || '/',
            rawHtml
          );
          res.statusCode = 200;
          res.setHeader('Content-Type', 'text/html; charset=utf-8');
          res.end(req.method === 'HEAD' ? undefined : transformedHtml);
          return;
        } catch (err) {
          next(err);
          return;
        }
      }
      next();
    });
  },
  resolveId(source) {
    if (!source.includes('?') && path.resolve(source) === virtualHtmlId) {
      return virtualHtmlId;
    }
  },
  load(id) {
    if (!id.includes('?') && path.resolve(id) === virtualHtmlId) {
      return renderViteIndexHtml({ publicUrl });
    }
  },
  closeBundle() {
    if (command !== 'build') return;
    const publicIndexHtmlPath = path.join(publicDir, 'index.html');
    fs.cpSync(publicDir, outDir, {
      recursive: true,
      force: true,
      filter: (src) => path.resolve(src) !== publicIndexHtmlPath,
    });
  },
});

const createRawTextAssetsPlugin = () => ({
  name: 'gdevelop-raw-text-assets',
  enforce: 'pre',
  load(id) {
    const cleanId = id.split('?')[0];
    if (cleanId.endsWith('.md') || cleanId.endsWith('.d.ts')) {
      const content = fs.readFileSync(cleanId, 'utf8');
      return `export default ${JSON.stringify(content)};`;
    }
  },
});

/**
 * Rewrites `.worker` imports inside the decoupled WorkerFactory modules to Vite `?worker`
 * imports while leaving the factories untouched for TypeScript and Jest's module mocks.
 * Classic workers that call `importScripts` are served as classic scripts
 * in `vite` dev mode because dev `?worker` defaults to `{ type: 'module' }`.
 */
const createWorkerRedirectPlugin = ({ command }) => ({
  name: 'gdevelop-worker-redirect',
  enforce: 'pre',
  configureServer(server) {
    server.middlewares.use(async (req, res, next) => {
      const requestPath = (req.url || '').split('?')[0];
      if (!requestPath.startsWith(CLASSIC_WORKER_PREFIX)) {
        next();
        return;
      }

      const relWorkerPath = requestPath.slice(CLASSIC_WORKER_PREFIX.length);
      const absWorkerPath = path.resolve(appDir, relWorkerPath);
      if (!absWorkerPath.startsWith(path.resolve(appDir, 'src') + path.sep)) {
        res.statusCode = 403;
        res.end('Forbidden');
        return;
      }

      if (!fs.existsSync(absWorkerPath)) {
        res.statusCode = 404;
        res.end('Not Found');
        return;
      }

      try {
        const bundleResult = await build({
          configFile: false,
          root: appDir,
          logLevel: 'silent',
          build: {
            write: false,
            minify: false,
            target: BROWSER_TARGET,
            rolldownOptions: {
              input: absWorkerPath,
              output: { format: 'iife' },
            },
          },
        });
        const firstOutput = Array.isArray(bundleResult)
          ? bundleResult[0].output[0]
          : bundleResult.output[0];
        const transformedCode = firstOutput.code;
        res.statusCode = 200;
        res.setHeader('Content-Type', 'application/javascript; charset=utf-8');
        res.end(transformedCode);
      } catch (err) {
        next(err);
      }
    });
  },
  resolveId(source, importer) {
    if (!importer || !source.endsWith('.worker')) return null;
    const cleanImporter = path.resolve(importer.split('?')[0]);
    const isWorkerFactory = isWorkerFactoryPath(cleanImporter);
    if (!isWorkerFactory) return null;

    const tsWorkerPath = path.resolve(
      path.dirname(cleanImporter),
      `${source}.ts`
    );
    const resolvedWorkerPath = fs.existsSync(tsWorkerPath)
      ? tsWorkerPath
      : path.resolve(path.dirname(cleanImporter), `${source}.js`);
    if (
      command === 'serve' &&
      /BackgroundSerializer\.worker\.(js|ts)$/.test(resolvedWorkerPath)
    ) {
      const relPath = path
        .relative(appDir, resolvedWorkerPath)
        .split(path.sep)
        .join('/');
      return `${VIRTUAL_CLASSIC_WORKER_FACTORY_PREFIX}${relPath}`;
    }
    return `${resolvedWorkerPath}?worker`;
  },
  load(id) {
    if (!id.startsWith(VIRTUAL_CLASSIC_WORKER_FACTORY_PREFIX)) return null;
    const relPath = id.slice(VIRTUAL_CLASSIC_WORKER_FACTORY_PREFIX.length);
    return `export default function ClassicWorkerWrapper() { return new Worker(${JSON.stringify(
      `${CLASSIC_WORKER_PREFIX}${relPath}`
    )}); }`;
  },
});

const createDepScanRolldownPlugin = () => ({
  name: 'gdevelop-dep-scan-rolldown',
  load(id) {
    const cleanId = id.split('?')[0];
    if (REACT_VIRTUALIZED_ON_SCROLL_RE.test(cleanId)) {
      return fs
        .readFileSync(cleanId, 'utf8')
        .replace(REACT_VIRTUALIZED_BAD_IMPORT, '');
    }
    if (SOURCE_CODE_RE.test(cleanId) && LOCALES_PATH_RE.test(cleanId)) {
      return { code: '', moduleType: 'js' };
    }
  },
});

const createReactVirtualizedFixPlugin = () => ({
  name: 'gdevelop-react-virtualized-fix',
  transform(code, id) {
    if (REACT_VIRTUALIZED_ON_SCROLL_RE.test(id.split('?')[0])) {
      return code.replace(REACT_VIRTUALIZED_BAD_IMPORT, '');
    }
  },
});

const createMonacoFindWidgetCssFixPlugin = () => ({
  name: 'gdevelop-monaco-find-widget-css-fix',
  enforce: 'pre',
  transform(code, id) {
    if (MONACO_FIND_WIDGET_CSS_RE.test(id.split('?')[0])) {
      return code.replaceAll(':hover:before + .label', ':hover + .label');
    }
  },
});

const linguiMacroPreset = defineRolldownBabelPreset({
  preset: () => ({ plugins: ['babel-plugin-macros'] }),
  rolldown: {
    filter: {
      id: {
        include: [/\.[jt]sx?$/],
        exclude: [/node_modules/, LOCALES_PATH_RE],
      },
      code: '@lingui/macro',
    },
  },
});

const createTransformPipelinePlugins = () => [
  babel({
    cwd: appDir,
    presets: [linguiMacroPreset],
  }),
  react({
    jsxRuntime: 'classic',
    exclude: [/node_modules/, LOCALES_PATH_RE],
  }),
];

const VALID_ESM_IDENTIFIER_RE = /^[A-Za-z_$][\w$]*$/;

const appendNamedCommonJsExports = (transformedResult, sourceCode) => {
  if (
    !transformedResult ||
    typeof transformedResult.code !== 'string' ||
    !transformedResult.code.includes(
      '/* [vite-plugin-commonjs] export-statement-S */'
    )
  ) {
    return transformedResult;
  }

  let parsed;
  try {
    parsed = parseCjsExports(sourceCode);
  } catch (_) {
    return transformedResult;
  }

  const exportBlockStart = transformedResult.code.lastIndexOf(
    '/* [vite-plugin-commonjs] export-statement-S */'
  );
  const existingExportText = transformedResult.code.slice(exportBlockStart);
  const existingNames = new Set(
    [...existingExportText.matchAll(/\bas\s+([A-Za-z_$][\w$]*)/g)].map(
      (match) => match[1]
    )
  );

  const extraLines = [];
  for (const exportName of parsed.exports) {
    if (
      exportName === 'default' ||
      exportName === '__esModule' ||
      !VALID_ESM_IDENTIFIER_RE.test(exportName) ||
      existingNames.has(exportName)
    ) {
      continue;
    }
    existingNames.add(exportName);
    extraLines.push(
      `const __CJS__named_${exportName}__ = (module.exports == null ? {} : module.exports)[${JSON.stringify(
        exportName
      )}];\nexport { __CJS__named_${exportName}__ as ${exportName} };`
    );
  }

  if (!extraLines.length) {
    return transformedResult;
  }

  return {
    ...transformedResult,
    code: `${transformedResult.code}\n${extraLines.join('\n')}\n`,
  };
};

const createCommonJsPlugin = () => {
  const basePlugin = commonjs({
    filter(id) {
      return isExplicitCommonJsModule(id);
    },
  });
  const baseConfigResolved = basePlugin.configResolved;
  const baseTransform = basePlugin.transform;

  return {
    ...basePlugin,
    apply: 'serve',
    configResolved(resolvedConfig) {
      if (baseConfigResolved) {
        return baseConfigResolved.call(this, {
          ...resolvedConfig,
          optimizeDeps: { esbuildOptions: { plugins: [] } },
        });
      }
    },
    async transform(code, id, options) {
      await ensureCjsLexer();
      const result = await baseTransform.call(this, code, id, options);
      if (!isExplicitCommonJsModule(id)) {
        return result;
      }
      return appendNamedCommonJsExports(result, code);
    },
  };
};

const getChunkFileName = (chunkInfo) => {
  const facadeId = chunkInfo.facadeModuleId
    ? chunkInfo.facadeModuleId.split('?')[0]
    : '';
  const cleanModuleIds = chunkInfo.moduleIds.map(
    (id) => id.replace(/^\0/, '').split('?')[0]
  );

  const localeModuleId =
    facadeId && LOCALE_CHUNK_FACADE_RE.test(facadeId)
      ? facadeId
      : cleanModuleIds.find((id) => LOCALE_CHUNK_FACADE_RE.test(id));
  if (localeModuleId) {
    const localeMatch = localeModuleId.match(LOCALE_CHUNK_FACADE_RE);
    if (localeMatch) {
      return `assets/locales-${localeMatch[1]}-[name]-[hash].js`;
    }
  }

  if (
    (facadeId && MONACO_CHUNK_RE.test(facadeId)) ||
    (!facadeId &&
      cleanModuleIds.length > 0 &&
      cleanModuleIds.some((id) => MONACO_CHUNK_RE.test(id)) &&
      cleanModuleIds.every(
        (id) => MONACO_CHUNK_RE.test(id) || id.includes('rolldown/runtime')
      ))
  ) {
    return 'assets/monaco-[name]-[hash].js';
  }

  if (!facadeId) {
    if (chunkInfo.name && chunkInfo.name.startsWith('vendor-')) {
      return 'assets/[name]-[hash].js';
    }
    return 'assets/shared-[hash].js';
  }

  return 'assets/[name]-[hash].js';
};

export default defineConfig(({ command, mode }) => {
  const publicUrl = normalizePublicUrl(process.env.PUBLIC_URL, command);
  const viteBase = computeViteBase(publicUrl, command);
  const reactAppEnv =
    process.env.REACT_APP_ENV ||
    (command === 'serve' || mode === 'development'
      ? 'development'
      : 'production');
  const nodeEnv =
    process.env.NODE_ENV ||
    (command === 'build' ? 'production' : 'development');

  return {
    root: appDir,
    cacheDir: path.join(appDir, 'node_modules', '.cache', 'vite'),
    base: viteBase,
    oxc: {
      target: BROWSER_TARGET,
      jsx: { runtime: 'classic' },
    },
    publicDir: command === 'serve' ? publicDir : false,
    css: {
      postcss: {
        plugins: [],
      },
    },
    server: {
      port: 3000,
      preTransformRequests: true,
      warmup: {
        clientFiles: [
          `./${resolveSourceFile('src/index')}`,
          `./${resolveSourceFile('src/BrowserApp')}`,
          `./${resolveSourceFile('src/MainFrame/index')}`,
        ],
      },
      watch: {
        ignored: ['**/build/**', '**/coverage/**'],
      },
      fs: {
        allow: [repoRoot],
      },
    },
    define: {
      'process.env.PUBLIC_URL': JSON.stringify(publicUrl),
      'process.env.REACT_APP_ENV': JSON.stringify(reactAppEnv),
      'process.env.NODE_ENV': JSON.stringify(nodeEnv),
    },
    resolve: {
      mainFields: ['browser', 'module', 'main'],
      alias: [
        // Extension declarations are generated by the runtime watcher. In
        // development they must participate in Vite's module graph instead
        // of being cached as immutable, prebundled npm dependencies.
        ...(command === 'serve' ? [{
          find: /^GDJS-for-web-app-only\/(Runtime\/Extensions\/[^/]+\/JsExtension\.js)$/,
          replacement: path.join(appDir, 'resources', 'GDJS', '$1'),
        }] : []),
        // Third-party UMD libraries used by extensions still need optimization.
        { find: 'GDJS-for-web-app-only', replacement: gdjsForWebAppDir },
      ],
    },
    plugins: [
      createGdevelopHtmlPlugin({ publicUrl, command }),
      createRawTextAssetsPlugin(),
      createWorkerRedirectPlugin({ command }),
      createReactVirtualizedFixPlugin(),
      createMonacoFindWidgetCssFixPlugin(),
      ...createTransformPipelinePlugins(),
      createCommonJsPlugin(),
    ],
    worker: {
      format: 'iife',
      plugins: () => [
        createRawTextAssetsPlugin(),
        ...createTransformPipelinePlugins(),
        createCommonJsPlugin(),
      ],
    },
    optimizeDeps: {
      include: ['gdjs-editor-raycast'],
      entries: [
        resolveSourceFile('src/index'),
        resolveSourceFile('src/BrowserApp'),
        resolveSourceFile('src/LocalApp'),
      ],
      rolldownOptions: {
        plugins: [createDepScanRolldownPlugin()],
      },
    },
    build: {
      outDir,
      emptyOutDir: true,
      copyPublicDir: false,
      target: BROWSER_TARGET,
      sourcemap: process.env.GENERATE_SOURCEMAP === 'true',
      rolldownOptions: {
        input: virtualHtmlId,
        output: {
          entryFileNames: 'assets/[name]-[hash].js',
          chunkFileNames: getChunkFileName,
          codeSplitting: {
            groups: [
              { name: 'vendor-pixi', test: VENDOR_PIXI_RE },
              { name: 'vendor-firebase', test: VENDOR_FIREBASE_RE },
            ],
          },
        },
      },
    },
  };
});
