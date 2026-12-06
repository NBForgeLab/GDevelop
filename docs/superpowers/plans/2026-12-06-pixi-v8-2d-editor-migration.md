# PixiJS v7 to v8 (2D Runtime, TileMapHelper, 2D Extensions, and Editor) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Upgrade PixiJS from `7.4.2` (`pixi.js` / `pixi.js-legacy`) to **`8.23.0`** (WebGL-only via `preference: ['webgl']`) across `GDJS` 2D runtime, `SharedLibs/TileMapHelper`, 2D `Extensions`, and `newIDE/app` 2D editor, while cleanly removing `Three.js` context/texture-sharing bridges in preparation for Sub-Project 2 (`@pixi/3d`).

**Architecture:** Clean-room, bottom-up native PixiJS v8 migration with zero legacy v7 compatibility layers or version-pinning shims. Browser global bundles for GDJS (`pixi.js`, `pixi-filters`, `spine-pixi-v8`, `pixi-tilemap`) are built deterministically via `esbuild` from `GDJS/node_modules`. C++ extension metadata (`PrimitiveDrawing/JsExtension.cpp`, `ParticleSystem/JsExtension.cpp`) is cleaned up and `libGD.js` is rebuilt locally using `C:\emsdk`.

**Tech Stack:** TypeScript `5.9.3`, `pixi.js` `8.23.0`, `pixi-filters` `^6.1.5`, `@pixi/tilemap` `^5.0.2`, `@esotericsoftware/spine-pixi-v8` `^4.3.13`, `esbuild` `0.28.2`, `vite` `^8.4.0`, `jest` `^30.5.2`, Karma (`ChromeHeadlessNoSandbox`), Playwright E2E, Emscripten (`C:\emsdk`).

---

## Task 1: Upgrade NPM Dependencies Across `GDJS`, `SharedLibs/TileMapHelper`, and `newIDE/app`

**Files:**
- Modify: `GDJS/package.json`
- Modify: `SharedLibs/TileMapHelper/package.json`
- Modify: `newIDE/app/package.json`
- Modify: `newIDE/app/vite.config.mjs`

- [ ] **Step 1: Update `GDJS/package.json`**

Replace `pixi.js` and `@esotericsoftware/spine-pixi-v7`, add `pixi-filters` and `@pixi/tilemap`, and remove `@esotericsoftware/spine-pixi-v7` overrides:

```json
  "devDependencies": {
    "@esotericsoftware/spine-pixi-v8": "^4.3.13",
    "@pixi/tilemap": "^5.0.2",
    "@types/expect.js": "^0.3.29",
    "@types/mocha": "^5.2.7",
    "@types/node": "^14.11.1",
    "@types/sinon": "^10.0.13",
    "@types/three": "0.185.1",
    "esbuild": "0.28.2",
    "lebab": "^3.1.0",
    "minimist": "^1.2.5",
    "patch-package": "^6.4.7",
    "pixi-filters": "^6.1.5",
    "pixi.js": "8.23.0",
    "prettier": "3.10.1",
    "recast-navigation": "0.43.1",
    "recursive-readdir": "^2.2.2",
    "shelljs": "^0.8.4",
    "typedoc": "0.28.20",
    "typedoc-plugin-reference-excluder": "^1.1.3",
    "typescript": "5.9.3"
  },
```
(Delete the `"overrides"` section in `GDJS/package.json`.)

- [ ] **Step 2: Update `SharedLibs/TileMapHelper/package.json`**

Upgrade `"pixi.js": "8.23.0"`, add `"@pixi/tilemap": "^5.0.2"` in `devDependencies`, and upgrade `"typescript": "^5.9.3"`.

- [ ] **Step 3: Update `newIDE/app/package.json` and `newIDE/app/vite.config.mjs`**

In `newIDE/app/package.json`:
- Replace `"pixi.js-legacy": "7.4.2"` with `"pixi.js": "8.23.0"`.
- Replace `"@esotericsoftware/spine-pixi-v7": "~4.2.116"` with `"@esotericsoftware/spine-pixi-v8": "^4.3.13"`.
- Add `"pixi-filters": "^6.1.5"` and `"@pixi/tilemap": "^5.0.2"`.
- Remove the `"@esotericsoftware/spine-pixi-v7"` entry from `"overrides"`.

In `newIDE/app/vite.config.mjs`:
```js
const VENDOR_PIXI_RE =
  /[\\/]node_modules[\\/](?:pixi\.js|@pixi|pixi-filters|@esotericsoftware[\\/]spine-pixi-v8)[\\/]/;
```

- [ ] **Step 4: Install packages and inspect installed v8 `.d.ts` APIs**

Run:
```powershell
cd d:\GitHub-repo\GDevelop\GDJS; npm install --ignore-scripts
cd d:\GitHub-repo\GDevelop\SharedLibs\TileMapHelper; npm install --ignore-scripts
cd d:\GitHub-repo\GDevelop\newIDE\app; npm install --ignore-scripts
```
Verify `pixi.js@8.23.0`, `pixi-filters@6.1.5`, `@pixi/tilemap@5.0.2`, and `@esotericsoftware/spine-pixi-v8@4.3.13` are installed cleanly in `node_modules`.

- [ ] **Step 5: Commit dependency upgrades**

```bash
git add GDJS/package.json GDJS/package-lock.json SharedLibs/TileMapHelper/package.json SharedLibs/TileMapHelper/package-lock.json newIDE/app/package.json newIDE/app/package-lock.json newIDE/app/vite.config.mjs
git commit -m "chore: upgrade PixiJS ecosystem packages to v8"
```

---

## Task 2: Reproducible GDJS Browser Bundles & Runtime Files List

**Files:**
- Create: `GDJS/scripts/build-pixi-bundles.js`
- Modify: `GDJS/package.json` (add `"build:pixi-bundles"` script or integrate cleanly)
- Replace: `GDJS/Runtime/pixi-renderers/pixi.js`
- Replace: `Extensions/Effects/pixi-filters/pixi-filters.js` (remove 35 old `filter-*.js` files and old `types/`)
- Replace: `Extensions/Spine/spine-pixi-v8/` (remove `Extensions/Spine/spine-pixi-v7/`)
- Replace: `Extensions/TileMap/pixi-tilemap/dist/pixi-tilemap.umd.js` + `.d.ts`
- Modify: `GDJS/scripts/lib/runtime-files-list.js`
- Modify: `GDJS/Runtime/types/global-pixi.d.ts`, `GDJS/Runtime/types/global-spine.d.ts`
- Delete: `GDJS/Runtime/types/pixi-augmentation.d.ts`

- [ ] **Step 1: Write `GDJS/scripts/build-pixi-bundles.js`**

Use `esbuild` from `GDJS/node_modules` to bundle:
1. `pixi.js` (`8.23.0`) -> `GDJS/Runtime/pixi-renderers/pixi.js` (exposing `globalThis.PIXI = ...`, browser target).
2. `pixi-filters` (`6.1.5`) -> `Extensions/Effects/pixi-filters/pixi-filters.js` (exposing `globalThis.PIXI.filters = Object.assign(globalThis.PIXI.filters || {}, __pixiFilters)` with `pixi.js` shimmed to `globalThis.PIXI`).
3. `@esotericsoftware/spine-pixi-v8` (`4.3.13`) -> `Extensions/Spine/spine-pixi-v8/spine-pixi-v8.js` (exposing `globalThis.spine = ...` with `pixi.js` shimmed to `globalThis.PIXI`, avoiding overwriting `PIXI.Texture`/`PIXI.Color`).
4. `@pixi/tilemap` (`5.0.2`) -> `Extensions/TileMap/pixi-tilemap/dist/pixi-tilemap.umd.js` (exposing `globalThis.PIXI.tilemap = ...` with `pixi.js` shimmed to `globalThis.PIXI`), plus copy `@pixi/tilemap` `.d.ts` to `Extensions/TileMap/pixi-tilemap/dist/pixi-tilemap.d.ts` and `SharedLibs/TileMapHelper/types/pixi-tilemap.d.ts`.

- [ ] **Step 2: Run the bundle script and remove obsolete v7 bundle files**

Run:
```powershell
cd d:\GitHub-repo\GDevelop\GDJS; node scripts/build-pixi-bundles.js
```
Remove old `Extensions/Effects/pixi-filters/filter-*.js`, `Extensions/Spine/spine-pixi-v7/`, `Extensions/BBText/pixi-multistyle-text/`, and `Extensions/PrimitiveDrawing/pixi-graphics-extras/`.

- [ ] **Step 3: Update `GDJS/scripts/lib/runtime-files-list.js` and `GDJS/Runtime/types/`**

Update `untransformedPaths` in `runtime-files-list.js` to point to:
- `Extensions/Effects/pixi-filters`
- `Extensions/TileMap/pixi-tilemap/dist/pixi-tilemap.umd.js`
- `Extensions/Spine/spine-pixi-v8`
(removing `pixi-multistyle-text`, `spine-pixi-v7`, `pixi-particles-pixi-renderer.min.js`).
Update `GDJS/Runtime/types/global-spine.d.ts` to `import * as spine from '@esotericsoftware/spine-pixi-v8';`, delete `GDJS/Runtime/types/pixi-augmentation.d.ts` (v7 `@pixi/core` augmentation), and ensure `tsconfig.json` / `GDJS/tsconfig.json` compiles cleanly against `pixi.js` v8 types.

- [ ] **Step 4: Commit generated bundles and bundle script**

```bash
git add GDJS/scripts/ GDJS/Runtime/pixi-renderers/pixi.js GDJS/Runtime/types/ Extensions/Effects/pixi-filters/ Extensions/Spine/ Extensions/TileMap/pixi-tilemap/
git commit -m "build: add reproducible PixiJS v8 bundles for GDJS and Extensions"
```

---

## Task 3: Migrate `GDJS/Runtime/pixi-renderers/` and Runtime Entrypoints

**Files:**
- Modify: `GDJS/Runtime/pixi-renderers/runtimegame-pixi-renderer.ts`
- Modify: `GDJS/Runtime/pixi-renderers/runtimescene-pixi-renderer.ts`
- Modify: `GDJS/Runtime/pixi-renderers/layer-pixi-renderer.ts`
- Modify: `GDJS/Runtime/pixi-renderers/pixi-image-manager.ts`
- Modify: `GDJS/Runtime/pixi-renderers/pixi-bitmapfont-manager.ts`
- Modify: `GDJS/Runtime/pixi-renderers/pixi-filters-tools.ts`
- Modify: `GDJS/Runtime/pixi-renderers/pixi-effects-manager.ts`
- Modify: `GDJS/Runtime/pixi-renderers/loadingscreen-pixi-renderer.ts`
- Modify: `GDJS/Runtime/pixi-renderers/DebuggerPixiRenderer.ts`
- Modify: `GDJS/Runtime/pixi-renderers/spriteruntimeobject-pixi-renderer.ts`
- Modify: `GDJS/Runtime/pixi-renderers/CustomRuntimeObject2DPixiRenderer.ts`
- Modify: `GDJS/Runtime/index.html`, `GDJS/Runtime/Cordova/www/index.html`, `GDJS/Runtime/FacebookInstantGames/index.html`
- Modify: `GDJS/Runtime/InGameEditor/InGameEditor.tsx`

- [ ] **Step 1: Add blend mode mapping helper & migrate `RuntimeGamePixiRenderer`**
  - Convert `createStandardCanvas()` and `initializeRenderers()` to `async Promise<void>`, guarding `this._throwIfDisposed()`.
  - Remove `THREE.WebGLRenderer` creation and shared `context` passing; `getThreeRenderer()` returns `null`.
  - Disable Pixi accessibility via `PIXI.AccessibilitySystem.defaultOptions.enabledByDefault = false` and `activateOnTab = false`.
  - Initialize via `await PIXI.autoDetectRenderer({ preference: ['webgl'], canvas: gameCanvas, width, height, preserveDrawingBuffer: true, antialias: false, powerPreference: 'high-performance', roundPixels: this._game.getPixelsRounding() })`.
  - Update `PIXI.settings.ROUND_PIXELS` -> `PIXI.AbstractRenderer.defaultOptions.roundPixels`, `dispose()`, and canvas resize/scale logic.
  - Update HTML entrypoints (`index.html`, `Cordova`, `FacebookInstantGames`) and `InGameEditor.tsx` to `await createStandardCanvas(...)` / `initializeRenderers(...)`.

- [ ] **Step 2: Migrate `RuntimeScenePixiRenderer` & `LayerPixiRenderer`**
  - Remove `threeRenderer` mixed loop, `resetState()`, `EffectComposer`, and `_glTextures`/`__webglTexture` sharing.
  - Use `pixiRenderer.render({ container, clear })`, `pixiRenderer instanceof PIXI.WebGLRenderer`, `RenderTexture.create(...)` with `source.scaleMode = 'linear'`, `renderTarget.getBindState()`/`bind()` + `pixiRenderer.render({ container, target, clear: true, clearColor })`, `this._lightingSprite.blendMode = 'multiply'`, `filterArea = new PIXI.Rectangle(...)`, and immutable `filters` array replacement.

- [ ] **Step 3: Migrate `PixiImageManager`, `PixiBitmapFontManager`, `PixiFiltersTools`, and `PixiEffectsManager`**
  - `PixiImageManager`: build `_invalidTexture` synchronously from an `HTMLImageElement` + `PIXI.ImageSource` (or `BufferImageSource` placeholder), load images via `Image` -> `PIXI.ImageSource` / `PIXI.Assets.load`, migrate `baseTexture` -> `source`, `SCALE_MODES.NEAREST` -> `'nearest'`, `texture.valid` -> `!texture.destroyed && !texture.source.destroyed && texture.source.width > 0`, `generateTexture({ target, frame: new PIXI.Rectangle(...) })` using v8 `Graphics`, keeping dormant `getThreeMaterial`/`getThreeCubeTexture` isolated for `tsc` until Sub-Project 2.
  - `PixiBitmapFontManager`: migrate to `PIXI.BitmapFont.install({ name, style, chars })`, Pixi v8 bitmap font parsers (`bitmapFontTextParser` / `bitmapFontXMLParser`), `BitmapFont.uninstall`, and `texture.source` staleness checks.
  - `PixiFiltersTools` & `PixiEffectsManager`: use `'add'` string blend mode for lighting layer, immutable `filters` assignment, `PIXI.GlProgram.from({ vertex, fragment, preferredFragmentPrecision: 'highp' })`, and v8 `GlProgram`/`resources`/`Bounds.rectangle` for content-bounds clipping (or remove if `pixi-filters` v6 renders cleanly without it).

- [ ] **Step 4: Migrate `LoadingScreenPixiRenderer`, `DebuggerPixiRenderer`, `SpriteRuntimeObjectPixiRenderer`, `CustomRuntimeObject2DPixiRenderer`**
  - Convert all `Graphics` (`rect().fill()`, `rect().stroke()`, `circle().fill()`, `poly().fill().stroke()`), `new PIXI.Text({ text, style })`, `render({ container })`, `gdjs.getPixiBlendModeFromIndex(this._object._blendMode)`, `new PIXI.Color(tint).toRgbArray()`, and `texture.source.width > 0`.

- [ ] **Step 5: Verify `GDJS` typecheck (scoped check for core runtime files as other extensions migrate next)**

Run:
```powershell
cd d:\GitHub-repo\GDevelop\GDJS; npm run build
```

- [ ] **Step 6: Commit GDJS core runtime migration**

```bash
git add GDJS/Runtime/
git commit -m "feat(gdjs): migrate core Pixi renderers and managers to PixiJS v8"
```

---

## Task 4: Migrate `SharedLibs/TileMapHelper` and Rebuild `TileMapHelper.js`

**Files:**
- Modify: `SharedLibs/TileMapHelper/src/render/TileMapPixiHelper.ts`
- Modify: `SharedLibs/TileMapHelper/src/render/tiled/TiledPixiHelper.ts`
- Modify: `SharedLibs/TileMapHelper/src/render/ldtk/LDtkPixiHelper.ts`
- Modify: `SharedLibs/TileMapHelper/src/render/TileMapManager.ts`
- Modify: `SharedLibs/TileMapHelper/types/global-pixi.d.ts`
- Modify: `SharedLibs/TileMapHelper/types/pixi-tilemap.d.ts`
- Rebuild: `Extensions/TileMap/helper/TileMapHelper.js` (+ `.d.ts` files)

- [ ] **Step 1: Update `TileMapHelper` source and types to Pixi v8 + `@pixi/tilemap` v5**
  - Replace `PIXI.BaseTexture<PIXI.Resource>` -> `PIXI.TextureSource` and `atlasTexture.baseTexture` -> `atlasTexture.source`.
  - Replace `new PIXI.Texture(baseTexture, rect)` -> `new PIXI.Texture({ source, frame: rect })`.
  - Update `CompositeTilemap` calls to match `@pixi/tilemap@5.0.2`.

- [ ] **Step 2: Run `TileMapHelper` typecheck & Rollup build and copy output to `Extensions/TileMap/helper/`**

Run:
```powershell
cd d:\GitHub-repo\GDevelop\SharedLibs\TileMapHelper; npm run tsc; npm run build
```
Verify `Extensions/TileMap/helper/TileMapHelper.js` (and `dts/`) is updated cleanly (note: check `SharedLibs/TileMapHelper/rollup.config.js` output path).

- [ ] **Step 3: Commit `TileMapHelper` migration**

```bash
git add SharedLibs/TileMapHelper/ Extensions/TileMap/helper/
git commit -m "feat(tilemap): migrate TileMapHelper to PixiJS v8 and @pixi/tilemap v5"
```

---

## Task 5: Migrate `Extensions/Effects/` and `Extensions/ExampleJsExtension/`

**Files:**
- Modify: `Extensions/Effects/JsExtension.js`
- Modify: all 35 `Extensions/Effects/*-pixi-filter.ts`
- Modify: `Extensions/ExampleJsExtension/dummyeffect.ts`, `Extensions/ExampleJsExtension/dummyruntimeobject-pixi-renderer.ts`

- [ ] **Step 1: Update `Extensions/Effects/JsExtension.js`**
  - Replace every `Extensions/Effects/pixi-filters/filter-*.js` include with `Extensions/Effects/pixi-filters/pixi-filters.js`.
  - Verify `CRT` and `OldFilm` / `BlendingMode` parameters match v8 behavior.

- [ ] **Step 2: Migrate all 35 filter wrappers in `Extensions/Effects/*-pixi-filter.ts` and `ExampleJsExtension`**
  - Built-in filters:
    - `black-and-white`, `brightness`, `sepia`: `ColorMatrixFilter` v8 methods.
    - `blur`: `BlurFilter({ strength, quality })`.
    - `noise`: `NoiseFilter({ noise })`.
    - `displacement`: `DisplacementFilter({ sprite, scale })` (ensure map sprite lifecycle matches v8 requirements).
    - `blending-mode`: `AlphaFilter` + numeric-to-string `blendMode` mapping (`0: 'normal'`, `1: 'add'`, `2: 'multiply'`, `3: 'screen'`).
  - Community `pixi-filters@6.1.5` wrappers: update constructor options objects and property getters/setters (`Point` / `Color` / `Filter` resources) to match exact `pixi-filters@6.1.5` `.d.ts` definitions. Remove any property or filter that has no direct v8 replacement.
  - Custom GLSL filters (`night-pixi-filter.ts`, `light-night-pixi-filter.ts`, `dummyeffect.ts`): migrate to `PIXI.GlProgram.from({ vertex: PIXI.defaultFilterVert, fragment })` with `uTexture` / `in vec2 vTextureCoord` / `out vec4 finalColor` / `texture(...)` and `resources: { uniforms: { ... } }`.
  - `dummyruntimeobject-pixi-renderer.ts`: `new PIXI.Text({ text, style })`.

- [ ] **Step 3: Commit Effects and ExampleJsExtension migration**

```bash
git add Extensions/Effects/ Extensions/ExampleJsExtension/
git commit -m "feat(effects): migrate 2D filters and ExampleJsExtension to PixiJS v8"
```

---

## Task 6: Migrate `PrimitiveDrawing`, `ParticleSystem`, and Rebuild `GDevelop.js` (`libGD.js`)

**Files:**
- Modify: `Extensions/PrimitiveDrawing/shapepainterruntimeobject-pixi-renderer.ts`
- Modify: `Extensions/PrimitiveDrawing/JsExtension.cpp`
- Modify: `Extensions/ParticleSystem/particleemitterobject-pixi-renderer.ts`
- Delete: `Extensions/ParticleSystem/pixi-particles-pixi-renderer.min.js`, `Extensions/ParticleSystem/pixi-particles-pixi-renderer.d.ts`
- Modify: `Extensions/ParticleSystem/JsExtension.cpp`
- Rebuild: `Binaries/embuild/GDevelop.js/libGD.js` -> imported to `newIDE/app`

- [ ] **Step 1: Rewrite `Extensions/PrimitiveDrawing/shapepainterruntimeobject-pixi-renderer.ts` using native Pixi v8 `Graphics`**
  - Replace all `beginFill`/`endFill`/`lineStyle`/`drawRect`/`drawCircle`/`drawEllipse`/`drawPolygon`/`drawRoundedRect`/`drawFilletRect`/`drawChamferRect`/`drawRegularPolygon`/`drawStar` calls with Pixi v8 shape-then-style calls (`rect().fill().stroke()`, `circle()`, `ellipse()`, `poly()`, `roundRect()`, `filletRect()`, `chamferRect()`, `regularPoly()`, `star()`).
  - Implement `drawTorus` directly with `circle().fill().circle().cut().stroke()` (full torus) and `arc()` path (partial arc torus).
  - Update `Extensions/PrimitiveDrawing/JsExtension.cpp` to remove `.AddIncludeFile("Extensions/PrimitiveDrawing/pixi-graphics-extras/graphics-extras.min.js")`.

- [ ] **Step 2: Replace `pixi-particles-pixi-renderer.min.js` with a clean native Pixi v8 TypeScript particle emitter**
  - Implement native particle simulation & pooling inside `Extensions/ParticleSystem/particleemitterobject-pixi-renderer.ts` using `PIXI.ParticleContainer<PIXI.Particle>` (`dynamicProperties: { position: true, rotation: true, vertex: true, color: true }`, `blendMode: objectData.additive ? 'add' : 'normal'`) and `PIXI.Particle` instances.
  - Support all `ParticleEmitterObjectData` & runtime setter properties (`flow`, `tank`, `maxParticleNb`, `lifetime`, `emitterForceMin/Max`, `emitterAngleA/B`, `zoneRadius`, `particleGravityX/Y`, `particleAlpha1/2`, `particleSize1/2`, `particleSizeRandomness1/2`, `particleColor1/2`, `particleAngle1/2`, `additive`, `texture`, `jumpEmitterForwardInTime`, `stop`, `recreateParticleSystem`, `getParticleCount`).
  - Remove `Extensions/ParticleSystem/pixi-particles-pixi-renderer.min.js`, `pixi-particles-pixi-renderer.d.ts`, and remove the include from `Extensions/ParticleSystem/JsExtension.cpp`.

- [ ] **Step 3: Rebuild `GDevelop.js` (`libGD.js`) locally with `C:\emsdk` and import into `newIDE/app`**

Run:
```powershell
C:\emsdk\emsdk_env.ps1
cd d:\GitHub-repo\GDevelop\GDevelop.js; npm run build
cd d:\GitHub-repo\GDevelop\newIDE\app\scripts; node import-libGD.js
```
Also run `GDevelop.js` `npm run check-types` and `npm test`.

- [ ] **Step 4: Commit `PrimitiveDrawing`, `ParticleSystem`, and C++ metadata changes**

```bash
git add Extensions/PrimitiveDrawing/ Extensions/ParticleSystem/
git commit -m "feat(extensions): migrate PrimitiveDrawing and ParticleSystem natively to PixiJS v8"
```

---

## Task 7: Migrate `BBText`, `Lighting`, and `Spine`

**Files:**
- Modify: `Extensions/BBText/bbtextruntimeobject-pixi-renderer.ts`, `Extensions/BBText/JsExtension.js`
- Modify: `Extensions/Lighting/lightruntimeobject-pixi-renderer.ts`
- Modify: `Extensions/Spine/JsExtension.js`, `Extensions/Spine/managers/pixi-spine-atlas-manager.ts`, `Extensions/Spine/managers/pixi-spine-manager.ts`, `Extensions/Spine/spineruntimeobject-pixi-renderer.ts`

- [ ] **Step 1: Migrate `Extensions/BBText` to native `PIXI.Text` + `tagStyles`**
  - Implement a shared/clean BBCode-to-`{ text, tagStyles }` converter mapping `[b]`, `[i]`, `[color=...]`, `[outline=...]`, `[font=...]`, `[shadow=...]`, `[size=...]`, `[spacing=...]`, `[align=...]` to sanitized XML tags + Pixi v8 `TextStyle.tagStyles` entries, validating colors via `new PIXI.Color(...)`.
  - Apply to both `bbtextruntimeobject-pixi-renderer.ts` and `Extensions/BBText/JsExtension.js` (`registerInstanceRenderers`).

- [ ] **Step 2: Migrate `Extensions/Lighting/lightruntimeobject-pixi-renderer.ts` to Pixi v8 `Shader` & `Mesh`**
  - Replace `PIXI.utils.isWebGLSupported()` with `PIXI.isWebGLSupported()`.
  - Update vertex/fragment shaders to `aPosition`, `uProjectionMatrix`, `uWorldTransformMatrix`, `uTransformMatrix`, `uTexture`.
  - Update `PIXI.Shader.from({ gl: { vertex, fragment }, resources: ... })`, `PIXI.Geometry`, `new PIXI.Mesh({ geometry, shader })`, and `blendMode = 'add'`.

- [ ] **Step 3: Migrate `Extensions/Spine` directly to `@esotericsoftware/spine-pixi-v8@^4.3.13`**
  - Update `JsExtension.js` to load `Extensions/Spine/spine-pixi-v8/spine-pixi-v8.js`.
  - Update `pixi-spine-atlas-manager.ts` to supply `TextureSource` instances (`getOrLoadPIXITexture(...).source`) as expected by `@esotericsoftware/spine-pixi-v8@4.3.13`.
  - Update `pixi-spine-manager.ts` and `spineruntimeobject-pixi-renderer.ts` (verify `Spine.from`, bounds, mesh caching / `onRender` hooks against `@esotericsoftware/spine-pixi-v8@4.3.13` `.d.ts` and remove any v7-only hooks).

- [ ] **Step 4: Commit `BBText`, `Lighting`, and `Spine` migrations**

```bash
git add Extensions/BBText/ Extensions/Lighting/ Extensions/Spine/
git commit -m "feat(extensions): migrate BBText, Lighting, and Spine to PixiJS v8"
```

---

## Task 8: Migrate Remaining 2D Extensions (`TextObject`, `BitmapText`, `PanelSprite`, `TiledSprite`, `Video`, `TileMap`) & Verify `GDJS` Typecheck + Build

**Files:**
- Modify: `Extensions/TextObject/textruntimeobject-pixi-renderer.ts`
- Modify: `Extensions/BitmapText/bitmaptextruntimeobject-pixi-renderer.ts`, `Extensions/BitmapText/JsExtension.js`
- Modify: `Extensions/PanelSpriteObject/panelspriteruntimeobject-pixi-renderer.ts`
- Modify: `Extensions/TiledSpriteObject/tiledspriteruntimeobject-pixi-renderer.ts`
- Modify: `Extensions/Video/videoruntimeobject-pixi-renderer.ts`
- Modify: `Extensions/TileMap/tilemapruntimeobject-pixi-renderer.ts`, `Extensions/TileMap/TileMapRuntimeManager.ts`, `Extensions/TileMap/collision/TileMapCollisionMaskRenderer.ts`, `Extensions/TileMap/simpletilemapruntimeobject.ts`, `Extensions/TileMap/tilemapruntimeobject.ts`, `Extensions/TileMap/JsExtension.js`

- [ ] **Step 1: Migrate `TextObject` and `BitmapText`**
  - `TextObject`: `new PIXI.Text({ text, style })`, `FillGradient` for gradients, `{ color, width, join }` stroke, `{ color, alpha, blur, angle, distance }` dropShadow, synchronous `text.width` / `text.height`.
  - `BitmapText`: `new PIXI.BitmapText({ text, style: { fontFamily, fontSize, align, wordWrap, wordWrapWidth } })`, `PIXI.BitmapFont.install` / `uninstall`, and update `Extensions/BitmapText/JsExtension.js` (`registerInstanceRenderers`) consistently.

- [ ] **Step 2: Migrate `PanelSpriteObject`, `TiledSpriteObject`, `Video`, and `TileMap`**
  - `PanelSpriteObject`: `new PIXI.Texture({ source, frame })`, `cacheAsTexture(true)` + `updateCacheTexture()` (remove private `_initCachedDisplayObject` / `_cacheData` hooks).
  - `TiledSpriteObject`: `new PIXI.TilingSprite({ texture, width: 1024, height: 1024 })`.
  - `Video`: read `texture.source.resource` (`HTMLVideoElement`) and readiness via `texture.source.width > 0`.
  - `TileMap`: replace `BaseTexture` -> `TextureSource`, remove `PIXI.ExtensionType.RendererPlugin` hack in `JsExtension.js`, migrate `Graphics` & `Texture.from` placeholder loading in `JsExtension.js` and `TileMapCollisionMaskRenderer.ts`.

- [ ] **Step 3: Run full `GDJS` typecheck and build**

Run:
```powershell
cd d:\GitHub-repo\GDevelop\GDJS; npm run check-types; npm run build
```
Expected: zero TypeScript errors and clean `esbuild` completion.

- [ ] **Step 4: Commit remaining 2D extensions**

```bash
git add Extensions/
git commit -m "feat(extensions): migrate remaining 2D object extensions to PixiJS v8"
```

---

## Task 9: Migrate `newIDE/app` to `pixi.js` v8

**Files:**
- Modify: `newIDE/app/src/types/global-augmentations.d.ts`
- Modify: `newIDE/app/src/ObjectsRendering/ObjectsRenderingService.ts`
- Modify: `newIDE/app/src/ObjectsRendering/PixiResourcesLoader.ts`
- Modify: `newIDE/app/src/fixtures/TestPixiResourcesLoader.ts`
- Modify: `newIDE/app/src/InstancesEditor/index.tsx`
- Modify: `newIDE/app/src/InstancesEditor/InstancesRenderer/LayerRenderer.ts`, `index.ts`, `PixiDoubleClickEvent.ts`
- Modify: `newIDE/app/src/InstancesEditor/Background.ts`, `ClickInterceptor.ts`, `Grid.ts`, `HiddenInstancesDecorations.ts`, `HighlightedInstance.ts`, `ProfilerBar.ts`, `SelectedInstances.ts`, `SelectionRectangle.ts`, `TileMapPaintingPreview.ts`, `WindowBorder.ts`, `WindowMask.ts`
- Modify: `newIDE/app/src/ObjectsRendering/Renderers/*.ts` (all 2D instance renderers)
- Modify: `newIDE/app/src/Utils/PIXITicker.ts`, `newIDE/app/src/Utils/PixiSimpleGesture/pan.ts`
- Modify: `newIDE/app/src/ObjectsRendering/BitmapTextRenderer.test.ts` and any other Jest tests mocking `pixi.js-legacy`
- Modify: `newIDE/app/src/JsExtensionsLoader/index.d.ts`, `BrowserJsExtensionsLoader.ts`, `EditorFunctions/SimpleTileMapAtlasGrid.ts`, `MainFrame/EditorContainers/*` (update `'pixi.js-legacy'` imports)

- [ ] **Step 1: Replace `'pixi.js-legacy'` imports, update `ObjectsRenderingService`, and update `PixiResourcesLoader`**
  - Switch all imports & type declarations from `'pixi.js-legacy'` to `'pixi.js'`.
  - Update `ObjectsRenderingService.ts` `requireModule` `allowedModules` to `'pixi.js': PIXI`.
  - Migrate `PixiResourcesLoader.ts`: `BaseTexture` -> `TextureSource`, `SCALE_MODES` -> `'nearest' | 'linear'`, `Texture.from` -> explicit `Image` / `ImageSource` / `Assets.load`, `BitmapFont.install`, `@esotericsoftware/spine-pixi-v8`.

- [ ] **Step 2: Migrate `InstancesEditor` async initialization and remove Three.js context/texture sharing**
  - Convert renderer initialization in `InstancesEditor/index.tsx` to async (`PIXI.autoDetectRenderer({ preference: ['webgl'], ... })`), removing `THREE.WebGLRenderer` shared-context creation, disabling accessibility via `PIXI.AccessibilitySystem.defaultOptions`, guarding unmount (`this._unmounted`), and attaching `InstancesRenderer` / `PIXITicker` / DOM handlers once ready.
  - Clean up `LayerRenderer.ts` (`RenderTexture`, `render({ container, target })`, removing `_glTextures`/`__webglTexture`).

- [ ] **Step 3: Migrate all `InstancesEditor/*`, `ObjectsRendering/Renderers/*`, and `Utils/*` to Pixi v8 APIs**
  - Update `Graphics` shape-then-style, `Text` options object, `NineSlicePlane` -> `NineSliceSprite`, `cacheAsBitmap` -> `cacheAsTexture`, `eventMode = 'static'`, `cursor`, `getBounds().rectangle`, `FederatedPointerEvent` (`e.nativeEvent`, `e.isPrimary`), and `Ticker` listener signature.
  - Update `BitmapTextRenderer.test.ts` and `TestPixiResourcesLoader.ts` for Pixi v8.

- [ ] **Step 4: Import updated GDJS runtime, typecheck, lint, and build `newIDE/app`**

Run:
```powershell
cd d:\GitHub-repo\GDevelop\newIDE\app
npm run import-resources
npm run check-types
npm run lint
npm run build
```
Expected: zero TypeScript errors, zero ESLint warnings, clean `vite build`.

- [ ] **Step 5: Commit `newIDE/app` migration**

```bash
git add newIDE/app/
git commit -m "feat(newIDE): migrate InstancesEditor and ObjectsRendering to PixiJS v8"
```

---

## Task 10: Automated Verification — Karma (2D + Extensions), Jest, and Playwright E2E

**Files:**
- Modify (if needed for async `createStandardCanvas` / Pixi v8 APIs): `GDJS/tests/tests/*.js`, `Extensions/*/tests/*.spec.js`, `GDJS/tests/benchmarks/scenes/scenes.js`
- Update (if visually verified and expected): `GDJS/tests/rendering-snapshots/*.png` (2D snapshots only)

- [ ] **Step 1: Update GDJS tests & Extension tests for async `createStandardCanvas` and Pixi v8 APIs**
  - Update `GDJS/tests/tests/` and `Extensions/*/tests/` calling `createStandardCanvas(...)` / `initializeRenderers(...)` to `await` them, and update `PIXI.settings` / `Graphics` / `Text` references in tests.

- [ ] **Step 2: Run Jest unit tests in `newIDE/app` and `GDevelop.js`**

Run:
```powershell
cd d:\GitHub-repo\GDevelop\newIDE\app; npm test -- --watchAll=false
cd d:\GitHub-repo\GDevelop\GDevelop.js; npm test
```

- [ ] **Step 3: Run Karma tests in `GDJS/tests` (`ChromeHeadlessNoSandbox`)**

Run:
```powershell
cd d:\GitHub-repo\GDevelop\GDJS\tests; npm run test:chromeHeadlessNoSandbox
```
Inspect any 2D test or rendering snapshot failure carefully, fix bugs in implementation, and separate any explicitly Three.js-dependent 3D tests (reserved for Sub-Project 2).

- [ ] **Step 4: Run Playwright E2E tests in `newIDE/e2e-tests`**

Verify editor startup, scene canvas rendering (`InstancesEditor`), and preview launch pass end-to-end.

- [ ] **Step 5: Final verification and commit**

Ensure `git status` is clean, all checks ran after the final edit, and commit any test updates.
