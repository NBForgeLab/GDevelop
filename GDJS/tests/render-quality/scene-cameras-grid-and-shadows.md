# 3D cameras, world grid and shadow authoring implementation plan

Approved scope • 2026-12-14 • Windows and web

> Execute with the executing-plans skill, in order. Use the PixiJS v8, PixiJS 3D and Playwright skills where applicable. The user chose a fresh local Codex chat for execution. Report to the user in Arabic.

**Goal** — Give a designer direct control over scene cameras, shadows and the 3D workspace, from scene creation through exported gameplay.

**Architecture** — The scene owns camera definitions and their start ID. Each runtime instance owns poses, controllers, transitions and the active ID. A single Pixi View3D renders the spatial world through the selected camera. Editor navigation, selection, guides and optional preview have independent lifetimes. The shared environment owns lighting and view settings, never a scene camera.

**Stack** — GDCore C++, libGD Emscripten bindings, GDJS TypeScript, PixiJS 8 with @pixi/3d, React, Jest, Karma, Playwright, Chrome and Electron.

## Working agreement and preflight

- [ ] Use the current local working tree at D:\GitHub-repo\GDevelop. Run `git status -sb`, `git rev-parse HEAD`, `git diff --stat`, inspect untracked files and applicable AGENTS.md. At planning time the branch was pixi-vite-v8-4 with HEAD f71039bd25 and substantial uncommitted implementation. The working tree is the baseline. Preserve existing work. Do not reset, clean, switch branches, or commit unrelated work. Keep project fixtures private copies. No Android work, including device discovery, until separately approved.
- [ ] Read GDJS/tests/render-quality/{scene-environment-and-render-views.md,shared-world-results.md,README.md}. Recheck pinned package versions, public declarations and native implementations before coding. Consult [Camera3D](https://3d.pixijs.download/release/docs/scene.Camera3D.html), [View3D](https://3d.pixijs.download/release/docs/scene.View3D.html), [DirectionalLight](https://3d.pixijs.download/release/docs/scene.DirectionalLight.html) and [PixiJS guides](https://pixijs.com/8.x/guides). Verify release docs against the installed package. Avoid private Pixi internals, vendor patches and three.js assumptions.
- [ ] Capture the current editor and exported work on a fixed test scene before changing it. Include foreground and distant geometry, textured matte and glossy objects, two differently angled suns, animated casters, fog, post-processing, a separate 2D HUD, empty scenes and a 2D-only control. Save input, camera matrices, settings, screenshots, motion sequences, timings and adapter IDs outside source control. Use the existing studio and group benchmark as controls. Record existing failures separately.
- [ ] For every stage below first write a test that exposes the missing behavior and confirm the reason for failure. Implement the production path, run the focused tests and affected regression suites, inspect relevant images and motion. Log exact commands, outcomes, skipped cases, evidence paths and cost changes in GDJS/tests/render-quality/cameras-grid-results.md. Check off a stage only after its gate passes. Fix failures at source and rerun. Do not mask errors, relax assertions, overwrite references to pass, or reduce quality. Run one Karma process at a time. Ask first if a newly discovered change could break unrelated engine features or rendering broadly.

## 1. Separate editor navigation, authored poses and runtime cameras

**Touch** GDJS/Runtime/{layer.ts,runtimelayer.ts,runtimescene.ts}, GDJS/Runtime/pixi-renderers/{layer-pixi-renderer.ts,runtimescene-pixi-renderer.ts}, GDJS/Runtime/InGameEditor/InGameEditor.tsx, Extensions/3D/Scene3DTools.ts. Add GDJS/Runtime/scene-camera3d.ts for camera state and projection policy. Wire source inclusion into build/export following existing GDJS conventions. Test GDJS/tests/pixi-migration/rendering.js and Extensions/3D/tests/Scene3DTools.spec.js.

- [x] Trace all callers of deriveZFromZoom, cameraPose3D, cameraIndex, applyCamera, resize, picking, hot reload and layer follow. Inventory the camera actions already exposed. Establish one scene-level source of truth and one conversion boundary for axis signs, units, angle order and world scale. Avoid maintaining independent mutable copies in each layer and renderer.
- [x] Define explicit position and orientation, vertical perspective FOV, orthographic extent, near/far and optical zoom. Specify extent units and aspect handling. Use an explicit fit-to-game-area command when needed for initial framing. Once placed, changing FOV, zoom, resolution, DPR or active layer must not move the camera. Keep 2D camera math independent. Resolve existing spatial actions through a single adapter. Remove ignored camera arguments from new APIs.
- [x] Preserve the existing one-view invariant across group changes. The editor navigates with a dedicated camera, with an explicit binding for the current render. Free/orbit navigation must leave authored and runtime game poses untouched. Keep editor helper code out of the player build. Test reload, removing the last spatial group, undo and disposal.
- [x] **Gate** Verify a camera at (23, -8, 120) retains its position through 45° to 72° FOV, zoom, resize, portrait, orthographic round trip and DPR 1/2. Verify projection and picking agree on a known target. Switch A→B→A 100 times, assert restored independent poses, identical view identity, no repeated allocations after warmup, zero views for pure 2D. Re-run 2D camera and gizmo controls.

## 2. Persist the complete scene camera model

**Touch** Core/GDCore/Project/Layout.{h,cpp}, GDevelop.js/Bindings/Bindings.idl, GDevelop.js/__tests__/SceneEnvironment.js, GDJS/Runtime/{types/project-data.d.ts,runtimescene.ts,debugger-client/hot-reloader.ts}, newIDE/app/src/{ProjectCreation/CreateProject.ts,SceneEditor/EnvironmentHistory.ts,SceneEditor/index.tsx}. Add newIDE/app/src/SceneEditor/SceneCameraHistory.ts and matching tests. Confirm the actual SceneCamera3DData declaration with rg.

- [x] Extend existing SceneCamera3D and its bindings. Define a persistent UUID, distinct display name, pose, lens, clipping and starting projection. Store editor-only locks separately. Preserve a camera on adding the first 3D group, prohibit deletion of the last required camera, handle inactive cameras and the no-world lifecycle. Share creation validation across blank scenes, added layers and scripting.
- [x] Enforce finite values, valid orientation, FOV strictly inside (0°,180°), positive extent and zoom, 0 < near < far, unique IDs and valid references. Make creation from current editor pose an explicit choice. Preserve the intended initial framing for newly created scenes. Avoid legacy mixed-layer code.
- [x] Handle clone, duplicate, rename, deletion, referenced IDs, import/export, hot reload and project serialization. Camera duplication generates a fresh ID. Scene copies preserve intra-scene links or remap all references together. Provide a distinct camera history for full list, poses and start ID, with one change per gesture. Never mutate a linked environment on camera undo.
- [x] **Gate** Rebuild all bindings and consuming applications. Round-trip two different poses and lenses through native serialization, libGD, editor, runtime and exported JSON. Verify invalid data rejection, switching, inactive edits, deletion fallback, linked-scene isolation, restore and repeated unload. Confirm runtime state never overwrites authored defaults.

## 3. Clarify shadow ownership and the environment inspector

**Touch** Extensions/3D/{JsExtension.js,ShadowSettings.ts,DirectionalLight.ts,tests/DirectionalLight.spec.js}, GDJS/Runtime/pixi-renderers/runtimescene-pixi-renderer.ts, newIDE/app/src/{SceneEditor/CompactScenePropertiesEditor/index.tsx,LayersList/CompactLayerPropertiesEditor/CompactEffectsListEditor.tsx,EffectsList/EnvironmentEffects.ts,ProjectCreation/CreateProject.ts}. Add SceneEditor/CompactScenePropertiesEditor/SceneShadowProperties.tsx under newIDE/app/src and test alongside it.

- [x] Replace nested Shadows → Scene shadows → Shadows with a single fixed section for a spatial scene. Eliminate manual insertion/removal of the singleton. Define authoritative settings usable by UI, export and events. Keep genuine lights repeatable. Show effective casting light count and links to them. Keep lighting, sky/fog, exposure/tone mapping and ordered post-processing distinct. Present a single unambiguous exposure value and preserve the tested effective look.
- [x] Implement a true global shadow switch. The effective state per light is global enabled AND light enabled AND light casts shadows. Preserve each authored flag and quality choice. Removing a settings filter currently restores Pixi defaults and cannot serve as Off. Verify changes in linked environments and per-player runtime instances. No recompilation or graph rebuild for identical writes. Retain resolution and filtering options and the existing authored defaults.
- [x] Show coverage, bias and casting under each supported light. For cascades show count and distance, distribution only above one cascade. For camera box show box size. For fit-to-casters hide unrelated controls. Separate Automatic and Manual bias with explicit units and valid zero semantics. Keep hidden settings for mode changes. Localize, support keyboard navigation and expose matching event controls.
- [x] **Gate** Test two suns with different flags across off/on, disable a light while globally off, all coverage modes and 256↔257 moving casters. Check actual shadow pass counts, map lifetime, moving shadow pixels and HUD isolation. Test opening projects, sharing, detaching, undo and local preferences. Verify no duplicate singleton or ineffective control in the UI.

## 4. Replace the 3D game rectangle with a world grid

**Touch** GDJS/Runtime/InGameEditor/InGameEditor.tsx, newIDE/app/src/SceneEditor/SetupGridDialog.tsx and newIDE/app/src/Utils/GridHelpers.ts. Add GDJS/Runtime/InGameEditor/WorldGrid3D.ts and newIDE/e2e-tests/tests/editor-3d-grid.spec.js. Register editor-only sources explicitly.

- [x] Trace _updateInnerAreaOutline and _updateWindowMaskOutline, including first draw and mode switches. Remove the generic game-sized ground rectangle in 3D. Keep 2D window framing and meaningful composite-object bounds. Maintain an independent world reference grid and the contextual drag guides. Reuse a common snapping model.
- [x] Compare a depth-tested procedural plane with derivative-based antialiasing against adaptive geometry in the same captures. Select the cleaner stable implementation meeting performance gates. Anchor lines to the world origin with camera-relative precision, major/minor spacing, smooth scale transitions, distance and grazing-angle fades. Account for large coordinates, orthographic views, camera below plane, parallel rays, clear depth, coplanar surfaces and high DPR. Do not rebuild geometry per frame.
- [x] Default XY at Z=0. Expose plane, elevation, origin, RGB axes, opacity, major interval, adaptive display, grid visibility and independent translation XYZ, rotation and scale snap. Keep snap increments stable as displayed subdivisions change. Respect theme contrast. Exclude guides from gameplay, picking, bounds, shadows, fog, SSAO, bloom and grading while respecting scene depth.
- [x] **Gate** Inspect slow pan, zoom, horizon crossing and orbit footage in empty, dark and bright scenes at both DPRs. Verify no swimming lines, flicker, z-fighting, clipping, false hits or snapping changes with visibility. Compare grid cost with both real adapters at equal resolution. Verify toggling 2D↔3D and model editing retains intended outlines and releases helpers.

## 5. Camera management and references

**Touch** newIDE/app/src/SceneEditor/CompactScenePropertiesEditor/{index.tsx,SceneCameraProperties.tsx}, newIDE/app/src/EditorFunctions/index.tsx, newIDE/app/src/SceneEditor/SceneCameraHistory.ts, newIDE/e2e-tests/tests/editor.spec.js. Add newIDE/e2e-tests/tests/editor-3d-cameras.spec.js as the shared workflow suite for stages 5–9.

- [x] Build a localized Cameras list in scene properties. Separate current selection, start camera and live output. Add from current view, add default, duplicate, rename, lock, focus, align to editor, choose start camera, delete and replace references. Provide undo/redo, clear errors, keyboard access and accessible names. Show position, rotation, projection, lens, zoom and clipping with applicable controls only.
- [x] Use stable IDs through the editor selection bridge and scripting schema. Design reference lookup for events, external events, copy/paste and scoped scene duplication. Show affected references before destructive changes. Prevent invalid start IDs, orphaned selection and ambiguous names. Keep locked cameras usable in gameplay.
- [x] **Gate** Use web and Electron to create three cameras, switch start camera, edit an inactive lens, duplicate, rename, cancel deletion, replace references, undo, save, restart, reopen and compare the complete data. Verify editing a camera never changes a linked scene or creates new world groups.

## 6. Camera icons, frusta and manipulation

**Touch** GDJS/Runtime/InGameEditor/InGameEditor.tsx, newIDE/app/src/SceneEditor/index.tsx. Add GDJS/Runtime/InGameEditor/CameraHelpers3D.ts. Extend editor-3d-cameras.spec.js and editor-3d-gizmo.spec.js in newIDE/e2e-tests/tests.

- [x] Generalize selection and TransformGizmo3D targets for scene elements while keeping object-specific constraints. Render readable, screen-sized camera icons, a distinct start marker, direction and selected outline. Expose visibility and lock controls. Support picking through a dedicated helper route, with predictable priority over game objects. No camera scale handle.
- [x] Derive perspective and orthographic frusta from the same projection and game viewport aspect as rendering. Draw near/far geometry, direction and FOV handles, with clearly indicated shortened display for huge far ranges and an exact mode. Implement axis movement, rotation, aim at point, constrained FOV or orthographic extent and snapping. Send one atomic authoring edit on pointer release, restore on Escape or interrupted drag.
- [x] **Gate** Independently project analytical corners back to the viewport edges, within one physical pixel at multiple aspects and DPRs. Drag handles with actual pointer input and verify numerical changes, cancel, undo and reload. Ensure icons stay readable, never appear in exports or camera output, and do not affect object hit tests, selection bounds or shadow fits.

## 7. Look Through and Pilot

**Touch** GDJS/Runtime/InGameEditor/InGameEditor.tsx, newIDE/app/src/SceneEditor/index.tsx and the camera inspector. Add GDJS/Runtime/InGameEditor/CameraNavigation3D.ts. Extend the camera workflow suite.

- [x] Define exclusive navigation states Free/Orbit, Look Through and Pilot. Preserve the editor pose, target, selection and lens on entry. Frame the game aspect and show the mode and camera name. Looking through is read-only. Pilot requires an unlocked target and explicitly captures mouse and keyboard navigation. Avoid feedback when applying inspector edits.
- [x] Allow WASD, mouse and existing speed controls. Support apply, cancel, undo in meaningful gestures, escape and exit on focus loss, scene changes, deletion, reload or lock. Release pointer capture and restore the exact previous editor view. Do not change the start camera by entering either mode.
- [x] **Gate** Compare landmarks and framing with the exported game in perspective and orthographic, portrait and landscape. Check no project mutation while looking, no navigation drift, correct pilot persistence, cancel and undo. Verify focus in numeric fields does not move the camera and repeated entry/exit creates no additional views.

## 8. Event Sheet control and camera transitions

**Touch** Extensions/3D/{JsExtension.js,Scene3DTools.ts,tests/Scene3DTools.spec.js}, GDJS/Runtime/{scene-camera3d.ts,runtimescene.ts,events-tools/cameratools.ts}, newIDE/app/src/EventsSheet/ParameterFields/SceneCameraField.tsx (new) and the existing field registry. Add camera event export cases to GDJS/tests/render-quality/export-smoke.cjs.

- [x] Add a localized 3D Cameras category with a camera picker showing names and storing UUIDs. Support explicitly defined dynamic lookup and diagnostics for missing targets. Keep 2D controls scoped. Validate generated events, literal and expression inputs and reference updates on rename, delete, duplicate and shared events.
- [x] Actions cover cut, blend with duration/easing, set position, rotation, FOV, zoom, projection/extent, look at point or object, follow, attach with offset, stop tracking, detach and reset. Conditions cover active, transitioning, finished once per transition, object inside frustum using documented bounds semantics independent of occlusion. Expressions cover active name/ID, XYZ position and rotation, FOV and normalized progress.
- [x] Define controller authority per camera and channel. Manual updates must not be silently overwritten by tracking. Handle removed targets, parent transforms, cycles, moving destinations, pause/time scale, repeated identical actions, zero duration and interruption from the current evaluated pose. Use elapsed time, shortest-path normalized quaternion SLERP and a stable vertical aim fallback. Document and test a deterministic projection-mode switch for incompatible lenses. Render one world per frame for normal cuts/blends. Reset any history-dependent effects on discontinuities where required.
- [x] **Gate** Compare transitions at 30/60/144 Hz, including 359°→1°, interrupted and zero-length transitions. Verify completion event count and deterministic destination. Build first/third-person and security camera examples through real events, inspect exports and ensure no duplicate render, stale shadows, flashes, unintended network sync or 2D HUD motion.

## 9. Optional live camera preview

**Touch** GDJS/Runtime/InGameEditor/InGameEditor.tsx, GDJS/Runtime/pixi-renderers/runtimescene-pixi-renderer.ts, Extensions/3D/DirectionalLight.ts and the editor camera inspector. Add GDJS/Runtime/InGameEditor/CameraPreview3D.ts. Extend editor-3d-cameras.spec.js and GDJS/tests/render-quality/benchmark.js.

- [ ] Prototype the public Pixi additional-camera pass on the existing world before selecting the implementation. Verify independent projection, depth, culling, viewport, HDR, MSAA, shadow fitting (including cameraBox), post-processing history, resource lifetime and ordering. Check the installed API for graph limitations. Do not swap global state mid-frame, clone the scene or assume a color-only pass matches final output.
- [ ] Provide a closable, pinnable, resizable preview with camera name, game aspect and explicit scope for separate HUD composition. Exclude all editor helpers. Maintain authored shading, shadow, AA and effect quality. Redraw on camera, viewport, lighting, geometry, material, asset or animation changes. Render continuously for time-dependent content. Skip redundant passes for identical output. Release targets on close, reload or context loss.
- [ ] **Gate** Compare preview at matching output size against independent game capture, including opposite-facing cameras, moving casters, transparency, SSAO, bloom and tone mapping. Confirm preview does not alter the main output, selection or timing of game simulation. Measure closed, pinned static and animated cost separately. Require zero extra preview passes when closed and stable resources after repeated open/close. If native constraints block parity, document the repro and resolve the architecture before accepting the feature.

## 10. Full qualification and handoff

- [ ] Re-run the commands below against final built artifacts. Inspect all new and modified public API docs, localization, dark/light themes, keyboard workflows, event serialization, asset dependencies, helper exclusion from export and errors across renderer, browser and Electron. Use disposable projects. A skipped fixture is missing evidence.
- [ ] Repeat preflight on the actual GTX 1650 and Vega 10 at 720p/1080p with verified adapter, DPR, sample count and identical content/settings. Rotate trial order, warm up and collect median/p95/p99 CPU, GPU and frame intervals, draws, passes, target allocations and retained resources across view changes. Compare one and many inactive cameras, 1/4/16 groups, grid and preview toggles. Investigate reproducible regressions outside measured run-to-run variation. Isolate the cost of simultaneously visible outputs from normal gameplay. Never trade fidelity for timing.
- [ ] Review matched stills and motion for silhouette shimmer, exposure changes, incorrect clipping, zoom jumps, stale shadows, order, depth and HUD clarity. Recheck WebGL restoration, DPR changes, eight unloads and pure 2D startup without the 3D bundle. Keep reference images unchanged unless a deliberately approved visual change has separately reviewed evidence.
- [ ] Deliver a concise Arabic report with stage outcomes, user workflows, measurements, limitations and artifact links. Keep Android awaiting explicit approval. No claims beyond measured devices or tested transports.

## Verification commands

PowerShell from the repository root. Check each native exit code and stop the sequence on failure. Use existing build configuration and regenerate declarations and consumers when native APIs change. Confirm current script options before invoking them.

~~~powershell
& C:/emsdk/emsdk_env.ps1
Push-Location GDevelop.js
node update-bindings.js
./ninja/ninja.exe -C ../Binaries/embuild -j 4 libGD.js
node scripts/generate-dts.mjs
node scripts/copy-to-newIDE.js
node node_modules/jest/bin/jest.js --runInBand --runTestsByPath __tests__/SceneEnvironment.js __tests__/GDJS.js __tests__/Serializer.js __tests__/Core.js
Pop-Location
Push-Location GDJS
npm.cmd run check-types
node scripts/build.js
Push-Location tests
node render-quality/without-3d.cjs
node node_modules/karma/bin/karma start --browsers ChromeHeadlessNoSandbox --single-run --port 9986 --pixiMigration --grep 'Pixi migration|Rendering snapshots|DirectionalLight|scene3d.camera|Scene camera director|transformGizmo3D|SceneCamera|WorldGrid'
node node_modules/karma/bin/karma start --browsers ChromeHeadlessNoSandbox --single-run --port 9986 --pixiMigration
npm.cmd run test:rendering-snapshots -- --port 9986
node node_modules/karma/bin/karma start render-quality/karma.conf.js --single-run --property-audit
Pop-Location
Pop-Location
Push-Location newIDE/app
node --max-old-space-size=10500 node_modules/typescript/bin/tsc --noEmit --project tsconfig.json
node node_modules/jest/bin/jest.js --runInBand SceneCamera SceneShadow EnvironmentHistory CreateProject LayerEffectProperties ChangeScenePropertiesLayersEffectsGroups ViewPosition
Pop-Location
Push-Location newIDE/e2e-tests
$env:GDEVELOP_TEST_BROWSER_CHANNEL='chrome'
node node_modules/@playwright/test/cli.js test tests/editor.spec.js tests/editor-3d-cameras.spec.js tests/editor-3d-grid.spec.js tests/editor-3d-gizmo.spec.js tests/editor-3d-preview.spec.js --project=web --workers=1
node node_modules/@playwright/test/cli.js test tests/editor.spec.js tests/editor-3d-cameras.spec.js tests/editor-3d-grid.spec.js --project=electron --workers=1
Pop-Location
foreach ($dpr in 1,2) {
  $env:GDJS_TEST_DPR = "$dpr"
  node GDJS/tests/render-quality/export-smoke.cjs
  if ($LASTEXITCODE) { throw "Export failed at DPR $dpr" }
}
Remove-Item Env:GDJS_TEST_DPR
git -c core.whitespace=cr-at-eol diff --check
~~~

Run only suites that exist at each intermediate gate. At qualification require the new suite names to be collected. Use the hardware-selection instructions in GDJS/tests/render-quality/README.md with freshly verified adapter LUIDs. Preserve the previous settings and test selection in the comparison report. Old totals are context, never an acceptance threshold.
