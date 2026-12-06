# Sub-Project 1 Design: Clean-Room Migration from PixiJS v7 to v8 (2D Runtime, Extensions, TileMapHelper, and Editor)

**Date:** 2026-12-06
**Branch:** `pixi-vite-v8-1`
**Status:** Draft for User Review

---

## 1. Context, Scope, and Non-Negotiable Principles

This specification defines **Sub-Project 1** of a two-part rendering upgrade on branch `pixi-vite-v8-1`:

1. **Sub-Project 1 (This Spec):** Migrate PixiJS from `7.4.2` (`pixi.js` / `pixi.js-legacy`) to **`8.23.0`** across `GDJS` 2D runtime, `SharedLibs/TileMapHelper`, 2D `Extensions`, and `newIDE/app` 2D editor, while cleanly decoupling PixiJS from `Three.js` context/texture-sharing bridges.
2. **Sub-Project 2 (Follow-up Spec & Plan):** Replace `Three.js` (`0.185.1` + `ThreeAddons`) entirely with `@pixi/3d` across 3D layers, `Extensions/3D`, `Physics3D`, `NavMeshPathfinding`, `Model3DManager`, and `newIDE/app` 3D editors/workers.

### Core Engineering Principles
- **Clean-Room Migration:** Built exclusively from the current `HEAD` codebase, official PixiJS v8 (`8.23.0`) APIs/documentation, and current npm ecosystem packages. No code or patterns are ported from historical migration branches.
- **WebGL-Only (`preference: ['webgl']`):** Remove `pixi.js-legacy` and all Canvas fallback code paths. WebGPU is deferred to a future stage after Sub-Project 2.
- **Zero Legacy Compatibility Layers:** Do not build polyfills, shims, or version-pinning layers for old v7 projects or deprecated plugins. Use Pixi v8 native replacements directly even when capabilities differ or are more constrained, and remove any feature or sub-option that has no direct v8 replacement.
- **Native Spine Upgrade (`^4.3.13`):** Upgrade directly to the latest `@esotericsoftware/spine-pixi-v8` (`4.3.13`) rather than pinning to `4.2.x`.
- **Clean C++ Metadata & `libGD.js` Rebuild:** Update C++ extension metadata (`Extensions/PrimitiveDrawing/JsExtension.cpp`, `Extensions/ParticleSystem/JsExtension.cpp`) and rebuild `GDevelop.js` (`libGD.js`) locally via `C:\emsdk` rather than shipping dead v7 script includes.

---

## 2. Package Upgrades and Reproducible GDJS Bundling

### 2.1 NPM Dependencies
- **`GDJS/package.json`:**
  - Upgrade `"pixi.js"` from `"7.4.2"` to `"8.23.0"`.
  - Replace `"@esotericsoftware/spine-pixi-v7": "~4.2.116"` with `"@esotericsoftware/spine-pixi-v8": "^4.3.13"`.
  - Add `"pixi-filters": "^6.1.5"` and `"@pixi/tilemap": "^5.0.2"`.
  - Remove the `"overrides"` block for `@esotericsoftware/spine-pixi-v7` (`@pixi/*: 7.4.2`).
- **`SharedLibs/TileMapHelper/package.json`:**
  - Upgrade `"pixi.js"` from `"7.4.2"` to `"8.23.0"`.
  - Add `"@pixi/tilemap": "^5.0.2"` as a devDependency/peer typing target.
  - Upgrade `"typescript"` from `"5.4.5"` to `"~5.9.3"` to match `GDJS` and `newIDE/app`.
- **`newIDE/app/package.json`:**
  - Replace `"pixi.js-legacy": "7.4.2"` with `"pixi.js": "8.23.0"`.
  - Replace `"@esotericsoftware/spine-pixi-v7": "~4.2.116"` with `"@esotericsoftware/spine-pixi-v8": "^4.3.13"`.
  - Add `"pixi-filters": "^6.1.5"` and `"@pixi/tilemap": "^5.0.2"` if imported by editor utilities/tests.
  - Remove the `"overrides"` block for `@esotericsoftware/spine-pixi-v7`.
- **`newIDE/app/vite.config.mjs`:**
  - Update `VENDOR_PIXI_RE` to match `pixi.js`, `@pixi`, `pixi-filters`, and `@esotericsoftware/spine-pixi-v8`.

### 2.2 Reproducible Browser Bundles for GDJS
GDJS exported games and Karma browser tests consume browser global bundles (`PIXI`, `PIXI.filters`, `spine`, `PIXI.tilemap`). Create a deterministic `esbuild` bundle script (e.g. `GDJS/scripts/build-pixi-bundles.js`) sourcing from `GDJS/node_modules`:
1. **`GDJS/Runtime/pixi-renderers/pixi.js`:** Bundled from `pixi.js` (`8.23.0`) exposing `globalThis.PIXI` (`format: 'iife'`, `globalName: 'PIXI'`).
2. **`Extensions/Effects/pixi-filters/pixi-filters.js`:** Single bundle from `pixi-filters@6.1.5` registering all community filters onto `PIXI.filters`, replacing the 35 individual v5 `filter-*.js` files. Update `Extensions/Effects/JsExtension.js` include declarations to reference `Extensions/Effects/pixi-filters/pixi-filters.js` (keeping `.js` only—no `.map` added to `addIncludeFile`).
3. **`Extensions/Spine/spine-pixi-v8/spine-pixi-v8.js`:** Bundled from `@esotericsoftware/spine-pixi-v8` (`4.3.13`) exposing global `spine`, replacing `Extensions/Spine/spine-pixi-v7/`. Update `GDJS/Runtime/types/global-spine.d.ts` to import from `@esotericsoftware/spine-pixi-v8`.
4. **`Extensions/TileMap/pixi-tilemap/dist/pixi-tilemap.umd.js` + `.d.ts`:** Updated from `@pixi/tilemap@5.0.2` (with `PIXI` as external global).
5. **`GDJS/scripts/lib/runtime-files-list.js`:** Update `untransformedPaths` to remove deleted v7 directories (`Extensions/BBText/pixi-multistyle-text/dist`, `Extensions/PrimitiveDrawing/pixi-graphics-extras`, `Extensions/Spine/spine-pixi-v7`) and point to `Extensions/Spine/spine-pixi-v8`, `Extensions/Effects/pixi-filters`, and `Extensions/TileMap/pixi-tilemap/dist/pixi-tilemap.umd.js`.

---

## 3. Clean Decoupling Boundary from Three.js

To avoid writing throwaway Pixi v8 + Three.js context-sharing and internal `_glTextures` hacks that Sub-Project 2 will delete:

1. **`GDJS/Runtime/pixi-renderers/runtimegame-pixi-renderer.ts`:**
   - Remove `THREE.WebGLRenderer` instantiation and shared `WebGL2RenderingContext` passing into Pixi.
   - `getThreeRenderer()` returns `null`.
2. **`GDJS/Runtime/pixi-renderers/runtimescene-pixi-renderer.ts` & `layer-pixi-renderer.ts`:**
   - Remove the `if (threeRenderer)` mixed render loop, `threeRenderer.resetState()`, `THREE.WebGLRenderTarget` / `EffectComposer` calls, and `__webglTexture` / `baseTexture._glTextures[CONTEXT_UID]` texture-sharing code.
   - All layers render through the clean PixiJS v8 pipeline during Sub-Project 1.
3. **`newIDE/app/src/InstancesEditor/index.tsx` & `LayerRenderer.ts`:**
   - Remove `new THREE.WebGLRenderer(...)` shared-context creation and `baseTexture._glTextures` / `__webglTexture` sharing in `LayerRenderer.ts`.
   - `this.threeRenderer` stays `null` in `InstancesEditor` during Sub-Project 1.
4. **Dormant 3D Modules Left Isolated Until Sub-Project 2:**
   - `Extensions/3D/*`, `Extensions/Physics3DBehavior/*`, `Extensions/NavMeshPathfinding/*`, `GDJS/Runtime/Model3DManager.ts`, `newIDE/app/src/ObjectEditor/Editors/Model3DEditor.tsx`, `newIDE/app/src/EditorFunctions/Model3DSizeInfo.ts`, and `newIDE/app/src/ResourcesList/ResourcePreview/Resource3DPreview.worker.ts` remain untouched except where `tsc` requires decoupling from deleted Pixi-Three bridge helpers (such as `PixiImageManager` no longer storing Three.js caches if `Extensions/3D` references them—where minimal type/stub isolation keeps `GDJS` and `newIDE` `tsc` passing cleanly until Sub-Project 2 replaces all 3D modules with `@pixi/3d`).
   - `PixiImageManager` retains its isolated `Three`-only methods (`getThreeMaterial`, `getThreeCubeTexture`, `_loadedThreeTextures`) untouched solely so dormant `Extensions/3D` modules continue to pass `tsc` during Sub-Project 1, with zero coupling to PixiJS internals; Sub-Project 2 will delete them together with `three`.

---

## 4. `GDJS/Runtime` and `SharedLibs/TileMapHelper` Design

### 4.1 Async Renderer Initialization & Lifecycle
- **`RuntimeGamePixiRenderer` (`GDJS/Runtime/pixi-renderers/runtimegame-pixi-renderer.ts`):**
  - Convert `createStandardCanvas(parentElement: HTMLElement): Promise<void>` and `initializeRenderers(gameCanvas: HTMLCanvasElement): Promise<void>` to `async`.
  - Disable Pixi accessibility cleanly before init:
    ```ts
    PIXI.AccessibilitySystem.defaultOptions.enabledByDefault = false;
    PIXI.AccessibilitySystem.defaultOptions.activateOnTab = false;
    ```
  - Construct the renderer with:
    ```ts
    this._pixiRenderer = await PIXI.autoDetectRenderer({
      preference: ['webgl'],
      canvas: gameCanvas,
      width: this._game.getGameResolutionWidth(),
      height: this._game.getGameResolutionHeight(),
      preserveDrawingBuffer: true,
      antialias: false,
      powerPreference: 'high-performance',
      roundPixels: this._game.getPixelsRounding(),
    });
    ```
  - Replace `PIXI.settings.ROUND_PIXELS = true` with `PIXI.AbstractRenderer.defaultOptions.roundPixels = true` (and `roundPixels` passed to `autoDetectRenderer`).
  - Update `dispose()` to call `this._pixiRenderer.destroy(...)` cleanly using Pixi v8's destroy signature.
- **All Entrypoints & Tests Calling `createStandardCanvas` / `initializeRenderers`:**
  - Update `GDJS/Runtime/index.html`, `GDJS/Runtime/Cordova/www/index.html`, `GDJS/Runtime/FacebookInstantGames/index.html` to `async` IIFEs awaiting `createStandardCanvas(...)`.
  - Update `GDJS/Runtime/InGameEditor/InGameEditor.tsx` and every Karma test / benchmark file calling `createStandardCanvas` or `initializeRenderers` to `await` initialization cleanly.

### 4.2 Scene, Layers, Lighting Layer & Blend Modes
- **`RuntimeScenePixiRenderer` (`GDJS/Runtime/pixi-renderers/runtimescene-pixi-renderer.ts`):**
  - Use `pixiRenderer.render({ container: this._pixiContainer, clear: shouldClearCanvas })` and `pixiRenderer.background.color` / `alpha`.
  - Update `getRenderer()` / `resize()` / scale computations using `pixiRenderer.width` / `pixiRenderer.height` or `pixiRenderer.screen`.
- **`LayerPixiRenderer` (`GDJS/Runtime/pixi-renderers/layer-pixi-renderer.ts`):**
  - Replace `pixiRenderer.type !== PIXI.RENDERER_TYPE.WEBGL` with `!(pixiRenderer instanceof PIXI.WebGLRenderer)`.
  - Lighting `RenderTexture`: create via `PIXI.RenderTexture.create({ width, height, resolution })` and set `this._renderTexture.source.scaleMode = 'linear'`.
  - Render lighting container into `this._renderTexture` using `pixiRenderer.render({ container: this._pixiContainer, target: this._renderTexture, clear: true, clearColor: this._clearColor })` (preserving outer `renderTarget.getBindState()` / `renderTarget.bind(saved)` if nested).
  - Set `this._lightingSprite.blendMode = 'multiply'`.
  - Update `filterArea` with `PIXI.Rectangle` and assign `filters` via new arrays (`[...filters]`) because `container.filters` is frozen in v8.
- **Numeric-to-String Blend Mode Helper:**
  - GDevelop stores blend modes on `SpriteRuntimeObject._blendMode` and `BlendingMode` effect parameters as integers (`0: Normal, 1: Add, 2: Multiply, 3: Screen`).
  - Create a canonical mapping helper in GDJS (e.g. `gdjs.getPixiBlendModeFromIndex(index)` -> `'normal' | 'add' | 'multiply' | 'screen'`) and use it in `SpriteRuntimeObjectPixiRenderer` and `Extensions/Effects/blending-mode-pixi-filter.ts`.

### 4.3 Image, Texture, and BitmapFont Managers
- **`PixiImageManager` (`GDJS/Runtime/pixi-renderers/pixi-image-manager.ts`):**
  - **No `Texture.from(url)` auto-fetching:** Construct `_invalidTexture` synchronously via an `HTMLImageElement` / `ImageSource` (or `BufferImageSource` / `CanvasSource`) rather than relying on v7's async-fetching `PIXI.Texture.from(dataUri)`.
  - Load image textures via `PIXI.Assets.load` (with `preferWorkers: false` when needed or `Image` -> `new PIXI.Texture({ source: new PIXI.ImageSource({ resource: img, scaleMode }) })` so existing `ResourceLoader` credentials/retry/CORS semantics remain intact).
  - Replace `texture.baseTexture.scaleMode = PIXI.SCALE_MODES.NEAREST` with `texture.source.scaleMode = 'nearest'`.
  - Replace `texture.valid` checks with `!texture.destroyed && !texture.source.destroyed && texture.source.width > 0`.
  - Replace `getImageSource()`: inspect `texture.source.resource` (`HTMLImageElement`).
  - Generated textures (`getOrCreateDiskTexture`, `getOrCreateRectangleTexture`, `getOrCreateScaledTexture`): draw with v8 `Graphics` (`circle().fill()`, `rect().fill()`) and bake with `pixiRenderer.generateTexture({ target, frame: new PIXI.Rectangle(0, 0, w, h) })`.
- **`PixiBitmapFontManager` (`GDJS/Runtime/pixi-renderers/pixi-bitmapfont-manager.ts`):**
  - Replace `PIXI.BitmapFont.from` + `patchInstalledBitmapFont` with `PIXI.BitmapFont.install({ name: bitmapFontInstallKey, style, chars })`.
  - Parse/install `.fnt`/`.xml` bitmap fonts via Pixi v8's `BitmapFont` / `bitmapFontTextParser` / `bitmapFontXMLParser` / `BitmapFont.install(...)` and uninstall via `PIXI.BitmapFont.uninstall(key)`.
  - Detect stale textures via `texture.source.destroyed` or `texture.source !== currentTexture.source`.

### 4.4 `PixiFiltersTools`, `LoadingScreen`, `Debugger`, `Sprite`, `CustomObject2D`
- **`PixiFiltersTools` (`GDJS/Runtime/pixi-renderers/pixi-filters-tools.ts`):**
  - `makeFilter`: set `pixiFilter.blendMode = 'add'` when `target.isLightingLayer?.()`.
  - `applyFilter` / `removeFilter`: replace arrays cleanly (`rendererObject.filters = [...(rendererObject.filters ?? []), this.pixiFilter]`).
  - `useHighPrecisionFragmentShader`: rebuild `filter.glProgram = PIXI.GlProgram.from({ vertex, fragment, preferredFragmentPrecision: 'highp' })`.
  - `applyFilterOnlyOnContentBounds`: update `CRTFilter` and `OldFilmFilter` clipping to Pixi v8 `GlProgram` / `resources` (`uTexture`, `uInputSize`, `uOutputFrame`, `uInputClamp`, `target.getBounds().rectangle`) if compatible with `pixi-filters@6.1.5`'s shader source, or remove the custom clipping patch if `pixi-filters@6.1.5` handles bounds natively or uses incompatible internal shader structure.
- **`LoadingScreenPixiRenderer` & `DebuggerPixiRenderer`:**
  - Convert all `Graphics` calls to shape-then-style (`rect(...).stroke(...)`, `rect(...).fill(...)`, `circle(...).fill(...)`, `poly(...).fill(...).stroke(...)`).
  - Convert `new PIXI.Text(name, style)` to `new PIXI.Text({ text: name, style })`.
  - Convert `pixiRenderer.render(container)` to `pixiRenderer.render({ container })`.
  - Check texture readiness via `texture.source.width > 0` instead of `texture.valid`.
- **`GDJS/Runtime/types/`:**
  - Update `global-pixi.d.ts` and `global-spine.d.ts`. Remove v7-only `@pixi/core` augmentation in `pixi-augmentation.d.ts`.

### 4.5 `SharedLibs/TileMapHelper`
- Update `TileMapPixiHelper.ts`, `TiledPixiHelper.ts`, `LDtkPixiHelper.ts`, `TileMapManager.ts`, and `TileTextureCache.ts`:
  - Replace `PIXI.BaseTexture<PIXI.Resource>` with `PIXI.TextureSource` and `texture.baseTexture` with `texture.source`.
  - Replace `new PIXI.Texture(baseTexture, rect)` with `new PIXI.Texture({ source, frame: rect })`.
  - Update `@pixi/tilemap` usage/types (`CompositeTilemap`) to `@pixi/tilemap@5.0.2`.
  - Rebuild `Extensions/TileMap/helper/TileMapHelper.js` and its `.d.ts` declarations (`npm run build` in `SharedLibs/TileMapHelper`).

---

## 5. 2D Extensions Migration Design (`Extensions/`)

1. **`Extensions/Effects/` + `Extensions/ExampleJsExtension/dummyeffect.ts`:**
   - Replace the 35 `filter-*.js` files with the single `Extensions/Effects/pixi-filters/pixi-filters.js` bundle (`pixi-filters@6.1.5`) and update `Extensions/Effects/JsExtension.js`.
   - Update all 35 `Extensions/Effects/*-pixi-filter.ts` + `dummyeffect.ts` to PixiJS v8 / `pixi-filters` v6 APIs:
     - `ColorMatrixFilter`, `BlurFilter`, `NoiseFilter`, `DisplacementFilter` (ensure map sprite is attached or updated cleanly per v8 rules), `AlphaFilter` (`blending-mode-pixi-filter.ts` using string blend modes).
     - Custom GLSL filters (`night-pixi-filter.ts`, `light-night-pixi-filter.ts`, `dummyeffect.ts`): migrate from `super(vert, frag, uniforms)` to `new PIXI.Filter({ glProgram: PIXI.GlProgram.from({ vertex: PIXI.defaultFilterVert, fragment }), resources: { uniforms: { ... } } })`, update GLSL to `uTexture` / `in vec2 vTextureCoord` / `out vec4 finalColor` / `texture(...)`, and read/write via `filter.resources.uniforms.uniforms`.
     - If any specific `pixi-filters@6.1.5` filter dropped or renamed a parameter with no direct v8 equivalent, remove that unsupported parameter/effect cleanly rather than emulating it.

2. **`Extensions/BBText/`:**
   - Delete `Extensions/BBText/pixi-multistyle-text/` and remove its include from `Extensions/BBText/JsExtension.js`.
   - Implement BBCode rendering natively using PixiJS v8's `PIXI.Text` with `TextStyle.tagStyles`:
     - Parse GDevelop BBCode tags (`[b]`, `[i]`, `[color=...]`, `[outline=...]`, `[font=...]`, `[shadow=...]`, `[size=...]`, `[spacing=...]`, `[align=...]`) into sanitized XML tags (`<tag>...</tag>`) paired with a per-instance `tagStyles` map, escaping `<`, `>`, `&` in plain text.
     - Validate color strings with `new PIXI.Color(...)` before adding style entries so malformed user tags never crash rendering.
     - Note: only tags/properties natively honored by Pixi v8 `TextStyle.tagStyles` apply—no custom canvas multi-pass layout layer. Update both `Extensions/BBText/bbtextruntimeobject-pixi-renderer.ts` and `Extensions/BBText/JsExtension.js` (`registerInstanceRenderers`).

3. **`Extensions/ParticleSystem/`:**
   - Remove `Extensions/ParticleSystem/pixi-particles-pixi-renderer.min.js` (`@pixi/particle-emitter` v5 for Pixi v7) and `pixi-particles-pixi-renderer.d.ts`, and remove the include from `Extensions/ParticleSystem/JsExtension.cpp` (then rebuild `libGD.js`).
   - Implement a clean, self-contained TypeScript particle emitter engine inside `Extensions/ParticleSystem/` built on PixiJS v8 (`PIXI.ParticleContainer<PIXI.Particle>` + `PIXI.Particle` pool with `dynamicProperties: { position: true, rotation: true, vertex: true, color: true }` and container `blendMode: 'normal' | 'add'`).
   - Preserve GDevelop's runtime behavior API (`update(dt)`, `emit`, `particleCount`, `maxParticles`, `cleanup()`, emitter cone/circle spawn, start/end alpha, size, color interpolation, gravity/acceleration, rotation, tank/flow lifetime, `jumpEmitterForwardInTime`) directly in native Pixi v8 without v7 shims.

4. **`Extensions/PrimitiveDrawing/`:**
   - Remove `Extensions/PrimitiveDrawing/pixi-graphics-extras/` and remove its include from `Extensions/PrimitiveDrawing/JsExtension.cpp` (then rebuild `libGD.js`).
   - Rewrite `Extensions/PrimitiveDrawing/shapepainterruntimeobject-pixi-renderer.ts` to use PixiJS v8 `PIXI.Graphics` shape-then-style methods (`rect`, `circle`, `ellipse`, `poly`, `roundRect`, `filletRect`, `chamferRect`, `regularPoly`, `star`, `moveTo`/`lineTo`/`bezierCurveTo`/`quadraticCurveTo`/`arc`, and `circle().cut()` / `arc()` for `drawTorus`).

5. **`Extensions/Lighting/`:**
   - Migrate `Extensions/Lighting/lightruntimeobject-pixi-renderer.ts`:
     - `PIXI.isWebGLSupported()` instead of `PIXI.utils.isWebGLSupported()`.
     - `PIXI.Shader.from({ gl: { vertex, fragment }, resources: ... })` with v8 uniforms (`uProjectionMatrix`, `uWorldTransformMatrix`, `uTransformMatrix`, `uColor`, `uWorldColorAlpha`), vertex attribute `aPosition`, and `uTexture: texture.source` + `uSampler: texture.source.style`.
     - `PIXI.Geometry` (`attributes: { aPosition: buffer }`, `indexBuffer`) and `new PIXI.Mesh({ geometry, shader })`, `blendMode = 'add'`.

6. **`Extensions/Spine/`:**
   - Replace `Extensions/Spine/spine-pixi-v7/` with `Extensions/Spine/spine-pixi-v8/` (`@esotericsoftware/spine-pixi-v8@^4.3.13`).
   - Update `Extensions/Spine/JsExtension.js`, `pixi-spine-atlas-manager.ts`, `pixi-spine-manager.ts`, and `spineruntimeobject-pixi-renderer.ts` directly to `@esotericsoftware/spine-pixi-v8` 4.3 + Pixi v8 (`TextureSource` sharing, `Bounds.rectangle`, `onRender` / Spine 4.3 APIs), with zero 4.2 compatibility fallback.

7. **Remaining 2D Object Extensions (`TextObject`, `BitmapText`, `PanelSpriteObject`, `TiledSpriteObject`, `Video`, `TileMap`, `ExampleJsExtension`):**
   - **`TextObject`:** `new PIXI.Text({ text, style })`, `PIXI.FillGradient` for gradients (`textureSpace: 'local'`), `{ color, width, join }` for `stroke`, `{ color, alpha, blur, angle, distance }` for `dropShadow`, synchronous metrics via `text.width` / `text.height` (removing `_text.dirty`, `localStyleID`, `updateText(true)`).
   - **`BitmapText`:** `new PIXI.BitmapText({ text, style: { fontFamily, fontSize, align, wordWrap, wordWrapWidth } })`, replacing `fontName` / `maxWidth` / `textWidth` / `textHeight` / `dirty`.
   - **`PanelSpriteObject`:** `new PIXI.Texture({ source, frame })`, replace `cacheAsBitmap` and private `_initCachedDisplayObject` / `_cacheData` hooks with native `this._spritesContainer.cacheAsTexture(true)` + `updateCacheTexture()` (no private Pixi internal patching).
   - **`TiledSpriteObject`:** `new PIXI.TilingSprite({ texture, width: 1024, height: 1024 })` and `new PIXI.Color(tint).toRgbArray()`.
   - **`Video`:** Read `HTMLVideoElement` from `texture.source.resource`, readiness from `texture.source.width > 0`.
   - **`TileMap`:** Update `tilemapruntimeobject-pixi-renderer.ts`, `TileMapRuntimeManager.ts`, `TileMapCollisionMaskRenderer.ts`, and `JsExtension.js` (remove legacy `ExtensionType.RendererPlugin` plugin registration, update `Graphics` and `Texture` calls to v8).
   - **`ExampleJsExtension`:** Update `dummyruntimeobject-pixi-renderer.ts` (`new PIXI.Text({ text, style })`) and `dummyeffect.ts`.

8. **C++ Rebuild (`GDevelop.js`):**
   - Update `Extensions/PrimitiveDrawing/JsExtension.cpp` and `Extensions/ParticleSystem/JsExtension.cpp` (and `GDJS/GDJS/IDE/ExporterHelper.cpp` if needed).
   - Build `GDevelop.js` locally using `C:\emsdk` (`node GDevelop.js/scripts/build.js`) and import via `newIDE/app/scripts/import-libGD.js`.

---

## 6. `newIDE/app` Migration, Error Handling, and Verification Strategy

### 6.1 `newIDE/app` Changes
- **Imports & Bundling:** Replace all `'pixi.js-legacy'` imports across `newIDE/app/src/` (~30 files) and `src/types/global-augmentations.d.ts` with `'pixi.js'`. Update `ObjectsRenderingService.ts` (`global.PIXI = PIXI`, `requireModule` `allowedModules` exposing `'pixi.js': PIXI` only).
- **Async `InstancesEditor` Initialization (`newIDE/app/src/InstancesEditor/index.tsx`):**
  - Remove `THREE.WebGLRenderer` shared-context creation.
  - Initialize `this.pixiRenderer` asynchronously via `PIXI.autoDetectRenderer({ preference: ['webgl'], width: initialWidth, height: initialHeight, preserveDrawingBuffer: true, antialias: false, clearBeforeRender: false, backgroundAlpha: 0 })`.
  - Guard against React unmount during async init (`if (this._unmounted) { renderer.destroy(); return; }`), defer `InstancesRenderer` / `PIXITicker` / wheel / pointer bindings cleanly until `this.pixiRenderer` is ready, and catch initialization failures into `this.state.renderingError`.
- **Resource Loading (`PixiResourcesLoader.ts`, `TestPixiResourcesLoader.ts`):**
  - Migrate `BaseTexture` -> `TextureSource`, `SCALE_MODES` -> `'nearest' | 'linear'`, `Texture.from` -> explicit `Image` / `ImageSource` / `Assets.load` caching, `BitmapFont.install`, and `@esotericsoftware/spine-pixi-v8`.
- **Editor Graphics, Text, Events & Renderers:**
  - `InstancesEditor/*` (`Background.ts`, `ClickInterceptor.ts`, `Grid.ts`, `HiddenInstancesDecorations.ts`, `HighlightedInstance.ts`, `ProfilerBar.ts`, `SelectedInstances.ts`, `SelectionRectangle.ts`, `TileMapPaintingPreview.ts`, `WindowBorder.ts`, `WindowMask.ts`, `LayerRenderer.ts`, `InstancesRenderer/index.ts`, `PixiDoubleClickEvent.ts`):
    - Migrate `Graphics` to shape-then-style (`rect().fill()`, `circle().stroke()`, etc.).
    - Migrate `Text` to `new PIXI.Text({ text, style })`.
    - Migrate `interactive = true` / `buttonMode = true` to `eventMode = 'static'` / `cursor = 'pointer'`.
    - Migrate `getBounds()` calls expecting `Rectangle` to `getBounds().rectangle`.
    - Migrate `LayerRenderer.ts` to pure Pixi v8 (`RenderTexture`, `renderer.render({ container, target })`), removing `_glTextures` / Three texture sharing.
  - `ObjectsRendering/Renderers/*` (`RenderedSpriteInstance`, `RenderedTiledSpriteInstance`, `RenderedPanelSpriteInstance`, `RenderedTextInstance`, `RenderedShapePainterInstance`, `RenderedParticleEmitterInstance`, `RenderedIconInstance`, `RenderedCustomObjectInstance`, `LegacyRenderedCustomObjectInstance`, `RenderedUnknownInstance`):
    - Update `NineSlicePlane` -> `NineSliceSprite`, `Graphics` -> v8 API, `cacheAsBitmap` -> `cacheAsTexture`, `Text` -> options object, `Texture` -> `TextureSource`, numeric blend modes -> string helper.
  - `Utils/PixiSimpleGesture/pan.ts` & `Utils/PIXITicker.ts`:
    - Update `FederatedPointerEvent` access (`e.nativeEvent`, `e.isPrimary` instead of `e.data.*`), and `Ticker` listener signature `(ticker: PIXI.Ticker) => ...` (`ticker.deltaTime` / `ticker.deltaMS`).

### 6.2 Error Handling
- Guard all async renderer/canvas init paths against component unmount/disposal before `await` resolves (`_disposed` in `GDJS`, `_unmounted` in `InstancesEditor`).
- Surface WebGL initialization failures cleanly via `InstancesEditor` error boundary (`renderingError` state) and GDJS logger instead of crashing silently on undefined `renderer`.
- Wrap BBCode color parsing (`new PIXI.Color(...)`) in `BBText` so invalid user tags warn and fall back cleanly without breaking scene rendering.

### 6.3 Verification & Testing Plan
Every layer of Sub-Project 1 must pass without skipped assertions or relaxed checks:
1. **Build & Type Checking:**
   - `SharedLibs/TileMapHelper`: `npm run tsc` and `npm run build`
   - `GDevelop.js`: local Emscripten build + `npm run check-types` + `newIDE/app` `import-libGD.js`
   - `GDJS`: `npm run check-types` (`tsc`) and `npm run build` (`esbuild`)
   - `newIDE/app`: `npm run check-types` (`tsc --noEmit`), `npm run lint`, and `npm run build` (`vite build`)
2. **Unit & Browser Tests:**
   - `newIDE/app`: `npm test` (Jest suite including `BitmapTextRenderer.test.ts` updated for Pixi v8)
   - `GDJS/tests`: Karma 2D & extension suites under `ChromeHeadlessNoSandbox` (WebGL SwiftShader), including `rendering-snapshots` for 2D scenes/effects/objects (updating/verifying any intentional v8 visual shifts explicitly, while temporarily excluding or scoping out only Three.js-dependent 3D tests until Sub-Project 2).
3. **End-to-End Smoke Verification:**
   - `newIDE` Playwright E2E tests (`newIDE/e2e-tests`) verifying editor load, scene canvas rendering (`InstancesEditor`), and preview launch in browser.
