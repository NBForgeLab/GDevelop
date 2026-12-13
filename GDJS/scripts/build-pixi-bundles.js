// @ts-check
/**
 * Build prebuilt browser/UMD bundles for PixiJS v8 and its ecosystem plugins
 * from GDJS/node_modules into GDJS/Runtime and Extensions/.
 */
const path = require('path');
const fs = require('fs');
const esbuild = require('esbuild');

const gdjsRoot = path.resolve(__dirname, '..');
const repoRoot = path.resolve(gdjsRoot, '..');

const createExternalPixiPlugin = (pixiExpr) => ({
  name: 'external-pixi-plugin',
  setup(build) {
    build.onResolve({ filter: /^(pixi\.js(\/.*)?|@pixi\/.*)$/ }, (args) => {
      if (
        args.path === '@pixi/tilemap' ||
        args.path.startsWith('@pixi/tilemap/') ||
        args.path === '@pixi/3d' ||
        args.path.startsWith('@pixi/3d/')
      ) {
        return null;
      }
      return {
        path: args.path,
        namespace: 'external-pixi',
      };
    });

    build.onLoad({ filter: /.*/, namespace: 'external-pixi' }, () => ({
      contents: `module.exports = ${pixiExpr};`,
      loader: 'js',
    }));
  },
});

async function buildPixiCore() {
  const outfile = path.join(repoRoot, 'GDJS', 'Runtime', 'pixi-renderers', 'pixi.js');
  await esbuild.build({
    stdin: {
      contents: `
        export * from 'pixi.js';
        import 'pixi.js/advanced-blend-modes';
      `,
      resolveDir: gdjsRoot,
      loader: 'js',
    },
    bundle: true,
    minify: true,
    format: 'iife',
    globalName: 'PIXI',
    platform: 'browser',
    target: 'es2020',
    footer: {
      js: 'if (typeof globalThis !== "undefined") { globalThis.PIXI = PIXI; }',
    },
    outfile,
  });
  console.log('✅ Built', path.relative(repoRoot, outfile));
}

// Tests can compile a dual-backend bundle in memory without changing exports.
async function buildPixi3DBundle({ webgpuProbe = false } = {}) {
  const outfile = path.join(repoRoot, 'GDJS', 'Runtime', 'pixi-renderers', 'pixi-3d.js');
  const result = await esbuild.build({
    write: !webgpuProbe,
    stdin: {
      contents: `
        export * from '@pixi/3d';
        export * from '@pixi/3d/extras';
        export { Model3DWinding } from './Runtime/Pixi3D/Model3DWinding';
        export { decodeModel3DData, fetchModel3DData } from './Runtime/Pixi3D/Model3DData';
        export {
          parseModel3DWithOwnedTextures,
          prepareSkinnedModelSource,
        } from './Runtime/Pixi3D/Model3DTextures';
        export {
          PLANE_2D_OPAQUE_ALPHA_CUTOFF,
          createPlane2DOpaqueMaterial,
          createPlane2DBlendMaterial,
        } from './Runtime/Pixi3D/Plane2DMaterials';
        import '@pixi/3d/webgl';
        ${webgpuProbe ? "import '@pixi/3d/webgpu';" : ''}
      `,
      resolveDir: gdjsRoot,
      loader: 'js',
    },
    bundle: true,
    minify: true,
    format: 'iife',
    globalName: 'PIXI3D',
    platform: 'browser',
    target: 'es2020',
    plugins: [createExternalPixiPlugin('globalThis.PIXI')],
    footer: {
      js: 'if (typeof globalThis !== "undefined") { globalThis.PIXI3D = PIXI3D; }',
    },
    outfile,
  });
  if (result.outputFiles) return result.outputFiles[0].text;
  console.log('✅ Built', path.relative(repoRoot, outfile));
}

async function copyPixiFilters() {
  const filtersDir = path.join(repoRoot, 'Extensions', 'Effects', 'pixi-filters');
  const srcBundle = path.join(gdjsRoot, 'node_modules', 'pixi-filters', 'dist', 'pixi-filters.js');
  const destBundle = path.join(filtersDir, 'pixi-filters.js');

  let content = fs.readFileSync(srcBundle, 'utf8');
  content = content.replace(/\r?\n\/\/# sourceMappingURL=.*$/m, '');
  fs.writeFileSync(destBundle, content, 'utf8');

  const srcLicense = path.join(gdjsRoot, 'node_modules', 'pixi-filters', 'LICENSE');
  if (fs.existsSync(srcLicense)) {
    fs.copyFileSync(srcLicense, path.join(filtersDir, 'LICENSE'));
  }

  console.log('✅ Built', path.relative(repoRoot, destBundle));
}

async function buildSpineBundle() {
  const spineDir = path.join(repoRoot, 'Extensions', 'Spine', 'spine-pixi-v8');
  fs.mkdirSync(spineDir, { recursive: true });
  const outfile = path.join(spineDir, 'spine-pixi-v8.js');

  const esmEntry = path.join(
    gdjsRoot,
    'node_modules',
    '@esotericsoftware',
    'spine-pixi-v8',
    'dist',
    'esm',
    'spine-pixi-v8.mjs'
  );
  let spineSource = fs.readFileSync(esmEntry, 'utf8');
  // Remove spine-pixi-v8's runtime window.require override; esbuild resolves
  // pixi.js directly to globalThis.PIXI via createExternalPixiPlugin.
  spineSource = spineSource.replace(
    /\/\/ spine-pixi-v8\/src\/require-shim\.ts[\s\S]*?\r?\n\}\r?\n/,
    ''
  );

  await esbuild.build({
    stdin: {
      contents: spineSource,
      resolveDir: gdjsRoot,
      loader: 'js',
    },
    bundle: true,
    minify: true,
    format: 'iife',
    globalName: 'spine',
    platform: 'browser',
    target: 'es2020',
    plugins: [createExternalPixiPlugin('globalThis.PIXI')],
    footer: {
      js: 'if (typeof globalThis !== "undefined") { globalThis.spine = spine; }',
    },
    outfile,
  });

  // Preserve the Spine Runtimes license notice alongside the bundle.
  const srcLicense = path.join(
    gdjsRoot,
    'node_modules',
    '@esotericsoftware',
    'spine-pixi-v8',
    'LICENSE'
  );
  if (fs.existsSync(srcLicense)) {
    fs.copyFileSync(
      srcLicense,
      path.join(spineDir, 'Spine-Runtimes-License-Agreement.txt')
    );
  }

  console.log('✅ Built', path.relative(repoRoot, outfile));
}

async function buildTilemapBundle() {
  const tilemapDistDir = path.join(repoRoot, 'Extensions', 'TileMap', 'pixi-tilemap', 'dist');
  fs.mkdirSync(tilemapDistDir, { recursive: true });
  const outfile = path.join(tilemapDistDir, 'pixi-tilemap.umd.js');

  const result = await esbuild.build({
    stdin: {
      contents: `export * from '@pixi/tilemap';`,
      resolveDir: gdjsRoot,
      loader: 'js',
    },
    bundle: true,
    minify: true,
    format: 'cjs',
    platform: 'browser',
    target: 'es2020',
    write: false,
    plugins: [createExternalPixiPlugin('__PIXI_UMD__')],
  });

  const cjsBody = result.outputFiles[0].text;
  const umdContent = `(function (root, factory) {
  if (typeof exports === 'object' && typeof module === 'object') {
    module.exports = factory(require('pixi.js'));
  } else if (typeof define === 'function' && define.amd) {
    define(['pixi.js'], factory);
  } else {
    var g = typeof globalThis !== 'undefined' ? globalThis : root || self;
    g.PIXI = g.PIXI || {};
    g.PIXI.tilemap = factory(g.PIXI);
  }
})(typeof globalThis !== 'undefined' ? globalThis : typeof self !== 'undefined' ? self : this, function (__PIXI_UMD__) {
  var module = { exports: {} };
  var exports = module.exports;
  ${cjsBody}
  return module.exports;
});
`;
  fs.writeFileSync(outfile, umdContent, 'utf8');

  const dtsPath = path.join(tilemapDistDir, 'pixi-tilemap.d.ts');
  fs.writeFileSync(
    dtsPath,
    `import * as TilemapNamespace from '@pixi/tilemap';

declare global {
  namespace PIXI {
    export import tilemap = TilemapNamespace;
  }
}
`,
    'utf8'
  );

  console.log('✅ Built', path.relative(repoRoot, outfile));
}

async function main() {
  await buildPixiCore();
  await buildPixi3DBundle();
  await copyPixiFilters();
  await buildSpineBundle();
  await buildTilemapBundle();
}

module.exports = { buildPixi3DBundle };
if (require.main === module) {
  main().catch((err) => {
    console.error('❌ Failed to build Pixi bundles:', err);
    process.exit(1);
  });
}
