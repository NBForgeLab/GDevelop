const path = require('node:path');
const { buildSync } = require('esbuild');

// Compile the same GDJS geometry sources used in exported games. Each script
// defines a browser namespace, so expose only the query API to the editor.
module.exports = function buildEditorRaycast() {
  const runtime = path.resolve(__dirname, '../../../GDJS/Runtime');
  const output = path.resolve(__dirname, '../node_modules/gdjs-editor-raycast');
  buildSync({
    entryPoints: [path.join(runtime, 'polygon.ts')],
    footer: { js: 'module.exports = gdjs.Polygon;' },
    outfile: path.join(output, 'polygon.js'),
    sourcemap: true,
  });
  buildSync({
    entryPoints: [path.join(runtime, 'pixi-renderers/pixi-3d-tools.ts')],
    // Mesh intersection uses instanceof and must share Pixi with the editor.
    banner: { js: "const PIXI3D = require('@pixi/3d');" },
    footer: {
      js: "exports.Polygon = require('./polygon.js');\nexports.raycastClosestMesh = gdjs.Pixi3DTools.raycastClosestMesh;",
    },
    outfile: path.join(output, 'index.js'),
    sourcemap: true,
  });
};
