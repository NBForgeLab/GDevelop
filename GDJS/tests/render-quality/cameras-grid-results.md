# Camera, grid and shadow verification on Windows

## Baseline, 2026-12-14

Working tree pixi-vite-v8-4 at f71039bd25641d5e86c9aec4ed72ef3b39bae9c0. Pre-existing 130 tracked changes and untracked work retained. No AGENTS.md found. Node v24.15.0, Chrome 159, pixi.js 8.23.0, @pixi/3d 0.1.0. Checked local Camera3D.computeProjection and View3D.camera against the release API. The vertical FOV is in degrees. Orthographic size is the half-width at unit zoom.

Evidence paths below are relative to the Windows temporary directory. No snapshot references updated. No Android commands.

~~~powershell
git status -sb
git rev-parse HEAD
git diff --stat
rg --files -g AGENTS.md
Push-Location GDJS/tests
node render-quality/without-3d.cjs
node node_modules/karma/bin/karma start render-quality/karma.conf.js --single-run
node node_modules/karma/bin/karma start --browsers ChromeHeadlessNoSandbox --single-run --port 9986 --pixiMigration --grep 'Pixi migration|Rendering snapshots|DirectionalLight|scene3d.camera|transformGizmo3D|SceneCamera|WorldGrid|gdjs.Layer'
node node_modules/karma/bin/karma start render-quality/karma.conf.js --single-run --group-profile quick --both-sizes --hardware-gpu NVIDIA --adapter-luid 0,64275
node node_modules/karma/bin/karma start render-quality/karma.conf.js --single-run --group-profile quick --both-sizes --hardware-gpu AMD --adapter-luid 0,58524
Pop-Location
foreach ($dpr in 1,2) {
  $env:GDJS_TEST_DPR="$dpr"
  node GDJS/tests/render-quality/export-smoke.cjs
  if ($LASTEXITCODE) { throw "Failed at DPR $dpr" }
}
Remove-Item Env:GDJS_TEST_DPR
$d="$env:TEMP/gd-cam-export"
node "$d/driver.cjs"
python "$d/analyze.py"
~~~

13 empty filters without Pixi 3D, studio 5/5, focused tests 163/163. Logs in gd-cam-base, captures in gdjs-studio-MQhwBY. Courtyard and calibration neutral difference zero. Both export checks passed including eight unloads and context restoration. The supplementary driver uses exported lights, fog and Bloom with geometry, motion and HUD injected at runtime. See gd-cam-export/dpr1 and dpr2 for matrices, settings, empty and control frames and 24 moving frames. No pixel differences across DPR at the same 1280×720 drawing buffer on GTX 1650. HUD interior remained stable. The driver creates a new temporary export. Use a separate copy of the scripts to preserve baseline images.

### Group controls

Actual D3D11 contexts verified. 100 objects, DPR 1, 4 samples, medium PCF, 40 warm-up and 120 measured frames per trial. Three trials per cell. Nearest-rank median/p95/p99 in ms. All 36 trials had zero maximum channel difference. These are diagnostic runs during other preflight activity. Repeat in isolation before drawing performance conclusions.

| Adapter and timings.jsonl folder | Width | Groups | CPU | GPU | Frame interval |
|---|---:|---:|---|---|---|
| GTX 1650 gdjs-studio-q0YtdM | 1280 | 1 | 0.70/2.70/3.60 | 0.54/4.19/5.09 | 10.00/10.10/10.20 |
| GTX 1650 | 1280 | 4 | 0.90/2.60/4.00 | 0.57/1.63/5.39 | 10.00/10.10/10.20 |
| GTX 1650 | 1280 | 16 | 0.80/1.90/3.70 | 0.25/0.69/4.64 | 10.00/10.10/10.20 |
| GTX 1650 | 1920 | 1 | 0.90/2.30/4.20 | 0.51/2.65/5.15 | 10.00/10.10/10.30 |
| GTX 1650 | 1920 | 4 | 0.90/2.00/2.90 | 0.96/4.09/6.11 | 10.00/10.10/10.30 |
| GTX 1650 | 1920 | 16 | 0.90/2.40/3.50 | 1.06/2.52/5.86 | 10.00/10.20/10.30 |
| Vega 10 gdjs-studio-FdVMs0 | 1280 | 1 | 0.80/3.50/5.10 | 2.49/2.52/6.67 | 10.00/10.10/10.30 |
| Vega 10 | 1280 | 4 | 1.30/3.50/5.40 | 2.50/2.52/6.00 | 10.00/10.20/10.40 |
| Vega 10 | 1280 | 16 | 0.90/2.80/4.20 | 2.49/2.52/6.30 | 10.00/10.20/10.30 |
| Vega 10 | 1920 | 1 | 1.30/3.70/6.90 | 3.66/4.43/8.42 | 10.00/10.20/10.50 |
| Vega 10 | 1920 | 4 | 1.10/3.00/6.10 | 3.67/4.22/4.45 | 10.00/10.20/10.30 |
| Vega 10 | 1920 | 16 | 1.10/3.80/8.30 | 3.70/4.43/7.10 | 10.00/10.20/10.40 |

### Editor control

~~~powershell
Set-Location newIDE/e2e-tests
$d="$env:TEMP/gd-cam-editor"
$env:NODE_PATH="$PWD/node_modules;$(Resolve-Path ../app)/node_modules"
$env:GDEVELOP_TEST_BROWSER_CHANNEL='chrome'
node node_modules/@playwright/test/cli.js test -c "$d/playwright.config.js" --project=web --workers=1 --output "$d/results"
~~~

Two web previews passed on a private Test Pixi v8 copy. The instrumented gizmo test lost selection before dragging. See gd-cam-editor/results for video, matrices and trace. This fixture differs from the injected export fixture. An intermediate retry during the native rebuild failed with a missing SceneCamera3D constructor because the old exporter still listed the previous runtime scripts.

## Stage 1 gate, 2026-12-15

~~~powershell
Set-Location GDJS/tests
node node_modules/karma/bin/karma start --browsers ChromeHeadlessNoSandbox --single-run --port 9986 --pixiMigration --grep 'SceneCamera keeps'
~~~

The new failing case recorded zoom 2.715990257669732 after setting Z to 120 at 45 degrees (gd-cam-base/red.log). After separating zoom, the first rerun found an independent picking error on a vertical camera. The result was 68 instead of 35.2604 (green.log). Routing spatial picking and projection through the camera passed the round trip, editor binding, disposal and 100 A/B/A cycles (roundtrip.log). The focused command above then passed 164/164 (regression.log). Identity checks cover retained poses, cameras and view. They do not measure general heap churn.

The top-down editor regression failed first (nav-red.log). The editor now retains separate orbit and top-down state with its own clip range and uses the visible spatial layer when the base is 2D. A camera cut selects a warmed native camera, retaining a single view. The projection revision changes on viewport or world-scale changes. Runtime 2D zoom retains its previous Z conversion. In the editor, orbit distance is controlled separately from optical zoom.

~~~powershell
& C:/emsdk/emsdk_env.ps1
Push-Location GDevelop.js
./ninja/ninja.exe -C ../Binaries/embuild -j 4 libGD.js
node scripts/copy-to-newIDE.js
Pop-Location
Push-Location GDJS
node scripts/build.js
npm.cmd run check-types
Set-Location tests
node node_modules/karma/bin/karma start --browsers ChromeHeadlessNoSandbox --single-run --port 9986 --pixiMigration --grep 'SceneCamera restores orbit'
node node_modules/karma/bin/karma start --browsers ChromeHeadlessNoSandbox --single-run --port 9986 --pixiMigration --grep 'Pixi migration|Rendering snapshots|DirectionalLight|scene3d.camera|transformGizmo3D|SceneCamera|WorldGrid|gdjs.Layer'
Pop-Location
Push-Location newIDE/e2e-tests
$d="$env:TEMP/gd-cam-editor"
$env:NODE_PATH="$PWD/node_modules;$(Resolve-Path ../app)/node_modules"
$env:GDEVELOP_TEST_BROWSER_CHANNEL='chrome'
node node_modules/@playwright/test/cli.js test -c "$d/original.config.js" tests/editor-3d-gizmo.spec.js tests/editor-3d-preview.spec.js --project=web --workers=1 --output "$d/stage1"
node node_modules/@playwright/test/cli.js test -c "$d/original.config.js" tests/editor-3d-gizmo.spec.js --project=web --workers=1 --output "$d/gizmo-2"
Pop-Location
$d="$env:TEMP/gd-cam-cuts"
node "$d/driver.cjs"
python "$d/analyze.py"
~~~

The rebuilt exporter passed the two DPR commands above, including explicit XYZ, optical zoom and FOV. Web previews passed 2/2. The first gizmo drag reported zero movement. Its locator targeted the object definition. Selecting the named instance gridcell and waiting for the gizmo passed the original drag, rotation, scale and undo assertions (gizmo-2.log). Type check passed and 167/167 focused tests passed (cuts-final.log). No skipped cases in these targeted commands.

The supplemental export captured 24 moving frames and two controls per DPR. All 52 PNG files matched the corresponding baseline byte for byte. Inspection of frame 06 shows opposing shadow directions, fog depth, a glossy highlight and a legible HUD. Captures, settings and scripts in gd-cam-cuts. The 60-frame CPU samples ran alongside builds, so no rendering speedup is inferred.

After 20,000 cuts to warm up, Chrome HeapProfiler sampled 100,000 cuts per DPR at a 128-byte interval, including collected objects. Initial gd-cam-stage1 profiles attributed about 1.2 MB to applyCamera at each DPR. With projection reuse gd-cam-cuts/dpr1 and dpr2/profile.json showed no samples in the switch implementation. DPR 2 showed 132 bytes in the measurement wrapper. Timings were 12.4 and 12.3 ms for 100,000 cuts excluding drawing, down from 99.9 and 84.4 ms with projection reapplication. Sampling cannot prove the absence of every allocation.

## Stage 2 gate

The libGD test failed at first.setPose before native changes (gd-cam-base/pose-red.log). The runtime red test observed 240 instead of 23 and accepted a duplicate ID. Creation tests initially lacked getX and exposed a linked empty environment being populated with four effects. The editor history test first lacked the camera module, then lacked native snapshot methods.

~~~powershell
& C:/emsdk/emsdk_env.ps1
Push-Location GDevelop.js
node node_modules/jest/bin/jest.js --runInBand --runTestsByPath __tests__/SceneEnvironment.js
node update-bindings.js
./ninja/ninja.exe -C ../Binaries/embuild -j 4 libGD.js
node scripts/generate-dts.mjs
Pop-Location
Push-Location GDJS
node scripts/build.js
npm.cmd run check-types
Set-Location tests
node node_modules/karma/bin/karma start --browsers ChromeHeadlessNoSandbox --single-run --port 9986 --pixiMigration --grep 'SceneCamera authored'
node node_modules/karma/bin/karma start --browsers ChromeHeadlessNoSandbox --single-run --port 9986 --pixiMigration --grep 'SceneCamera|projection edits|keeps one environment|scene3d.camera|HotReloader'
node node_modules/karma/bin/karma start --browsers ChromeHeadlessNoSandbox --single-run --port 9986 --pixiMigration
node node_modules/karma/bin/karma start --browsers ChromeHeadlessNoSandbox --single-run --port 9986 --pixiMigration --grep 'SceneCamera|projection edits|keeps one environment|scene3d.camera|HotReloader|should delete and detect presence of a field from Firestore'
Pop-Location
Push-Location newIDE/app
node node_modules/jest/bin/jest.js --runInBand --runTestsByPath src/SceneEditor/SceneCameraLocks.spec.ts
node --max-old-space-size=10500 node_modules/typescript/bin/tsc --noEmit --project tsconfig.json
Pop-Location
~~~

GDJS and IDE type checks passed. Runtime targeted tests passed 40/40. Full Karma recorded 1,759 passes, 12 skipped and a 5 s Firestore timeout (phase2-full.log). Extra single-coordinate reload coverage reproduced a gameplay Y override of 77 being reset to 4. Changed the merge to respect unedited coordinates. After rebuilding, all 41 targeted cases including the Firestore case passed at the unchanged timeout (second-focus.log). Local lock preference test passed after the initial missing module failure. Locks are per editor profile, project and scene name so duplicate scenes can share IDs. Renaming a scene from the project manager transfers the local locks, and deleting scenes removes their entries. The two preference tests passed after reproducing the missing rename operation (remap-red.log and remap.log).

### Final binding and persistence checks, 2026-12-15

~~~powershell
& "$env:TEMP/gd-cam-base/relink.ps1"
Push-Location newIDE/app
node node_modules/jest/bin/jest.js --runInBand SceneCamera EnvironmentHistory CreateProject LayerEffectProperties ChangeScenePropertiesLayersEffectsGroups ViewPosition CreateScene
node --max-old-space-size=10500 node_modules/typescript/bin/tsc --noEmit --project tsconfig.json
Pop-Location
Push-Location GDJS
node scripts/build.js
npm.cmd run check-types
Set-Location tests
node render-quality/without-3d.cjs
npm.cmd run test:rendering-snapshots -- --port 9986
node node_modules/karma/bin/karma start --browsers ChromeHeadlessNoSandbox --single-run --port 9986 --pixiMigration --grep 'SceneCamera|projection edits|keeps one environment|scene3d.camera|HotReloader|gdjs.Layer|transformGizmo3D'
node node_modules/karma/bin/karma start --browsers ChromeHeadlessNoSandbox --single-run --port 9986 --pixiMigration --grep 'Firebase authentication|should delete and detect presence of a field from Firestore'
Pop-Location
foreach ($dpr in 1,2) { $env:GDJS_TEST_DPR="$dpr"; node GDJS/tests/render-quality/export-smoke.cjs }
Push-Location newIDE/e2e-tests
$d="$env:TEMP/gd-cam-editor"
$env:NODE_PATH="$PWD/node_modules;$(Resolve-Path ../app)/node_modules"
$env:GDEVELOP_TEST_BROWSER_CHANNEL="chrome"
foreach ($p in 'electron','web') { node node_modules/@playwright/test/cli.js test -c "$d/original.config.js" tests/editor.spec.js --grep "creates a 3D scene" --project=$p --workers=1 --output "$d/cam-persist-$p" }
Pop-Location
~~~

The resumed Emscripten link used ninja -C ../Binaries/embuild -j 4 libGD.js, generate-dts.mjs and copy-to-newIDE.js. SHA256 matched across build, editor and tests. Native binding suites SceneEnvironment, GDJS, Serializer and Core passed 278/278, editor suites 60/60. Both type checks passed. The nonfinite setter test first read Infinity instead of 23. Finite guards now cover all position and rotation setters. Focused runtime passed 104/104, rendering references 16/16, 2D-only startup 13 filters. The full repeat had 1,759 passes, 12 skipped and one Firebase password timeout. Both previously failing cases passed in the focused group of eight with unchanged timeouts. See %TEMP%/gd-cam-base/{phase2-repeat,firebase-retest,finite-green,phase2-snapshots,phase2-native-tests,ide-jest2,phase2-export-1,phase2-export-2}.log.

Both exported DPR runs verified authored data, switching, eight unloads, storage and WebGL restoration. Electron passed with an imported second camera, actual restart, linked environment detach and complete camera JSON equality on resave (%TEMP%/gd-cam-editor/cam-persist.log). The web fixture covers creation, preview, sharing and detach only.

Web passed in 55 s (%TEMP%/gd-cam-editor/cam-persist-web.log).

## Stage 3 gate

~~~powershell
Push-Location GDJS
node scripts/build.js
npm.cmd run check-types
Set-Location tests
node node_modules/karma/bin/karma start --browsers ChromeHeadlessNoSandbox --single-run --port 9986 --pixiMigration --grep 'gates two suns|manual zero offsets'
node node_modules/karma/bin/karma start --browsers ChromeHeadlessNoSandbox --single-run --port 9986 --pixiMigration --grep 'Scene3D::DirectionalLight|SceneView3D|environment settings'
node node_modules/karma/bin/karma start --browsers ChromeHeadlessNoSandbox --single-run --port 9986 --pixiMigration --grep 'DirectionalLight|shadow settings|environment|exposure|HotReloader|2D sprite colors'
Pop-Location
Push-Location newIDE/app
node node_modules/jest/bin/jest.js --runInBand SceneShadowProperties LayerEffectProperties CreateProject EnvironmentHistory
node --max-old-space-size=10500 node_modules/typescript/bin/tsc --noEmit --project tsconfig.json
Pop-Location
foreach ($dpr in 1,2) { $env:GDJS_TEST_DPR="$dpr"; node GDJS/tests/render-quality/export-smoke.cjs }
$d="$env:TEMP/gd-shadow-gate"
node "$d/driver.cjs"
python "$d/compare.py"
python "$d/analyze.py"
~~~

The first runtime probe failed both assertions. A disabled world still cast shadows and manual zero became 0.001. The first fix delayed a light event until prerender, triggering an existing synchronous assertion. After restoring immediate light updates, 20/20 directional tests and 64/64 broader cases passed. Chrome reported slow shutdown after the latter suite. The 257-caster Pixi warning is expected and the transform tracker test passed. The editor first offered manual insertion when no owner existed. After reserving the section, all 14 Jest tests passed including linked restore, detach and event descriptors. Corrected TS2339 on nameless schema buttons, then both type checks passed. See %TEMP%/gd-cam-base/{shadow-red,shadow-green,shadow-green2,shadow-regress,shadow-ui-red,shadow-ui-linked,ide-shadow2,shadow-types}.log.

Export smoke passed both DPR values with independent shadow event overrides, eight unloads and WebGL recovery. Playwright used the stage 2 invocation with output shadow-web and shadow-electron. Web passed including Space on the switch, counts, link focus and hidden fields.

The private driver uses the original geometry, animation and camera path plus one explicit settings owner. WebGL2 framebufferTextureLayer calls and depth clears isolated to one explicit render after each animation tick measured 6/6/0/3/1/1/6 slices for on, 100 identical writes, off, one sun, camera box, caster fit and both restored. The 1024 map array was reused with no new GL textures and deleted on unload. Both runs used ANGLE GTX 1650, CSS DPR 1 and 2, fixed 1280×720 drawing buffer. Across 52 original PNGs including 48 moving frames there were zero file changes. Off changed 77,465 pixels with zero changes to the HUD interior. Both restored matched exactly. The first HUD crop incorrectly multiplied drawing-buffer pixels by CSS DPR. Correcting the measurement to the fixed buffer resolved the discrepancy. Comparison sheets and GL traces are in %TEMP%/gd-shadow-gate/{comparison1.png,comparison2.png,dpr1/results.json,dpr2/results.json}. Frame times were collected under concurrent compiler load and are excluded from performance qualification.

Electron initially timed out before the home tab appeared. After starting node server.mjs from %TEMP%/gd-cam-editor and opening localhost:3000 in Chrome, the same Electron test with GDEVELOP_DEV_SERVER_URL=http://localhost:3000 passed in 2.8 minutes with unchanged timeouts (shadow-electron-warm.log), including save, restart and detach. Motion samples at frames 0/6/12/18 are in %TEMP%/gd-shadow-gate/motion.png.

## Stage 4 gate

~~~powershell
$d="$env:TEMP/gd-cam-base"
pwsh -NoProfile -File "$d/gridlink.ps1"
Push-Location GDJS
node scripts/build.js
foreach($f in 'InGameEditor.tsx','WorldGrid3D.ts') {
  $js=[IO.Path]::ChangeExtension($f,'js')
  node node_modules/esbuild/bin/esbuild "Runtime/InGameEditor/$f" --sourcemap --minify "--outfile=../newIDE/app/resources/GDJS/Runtime/InGameEditor/$js"
}
npm.cmd run check-types
Set-Location tests
node node_modules/karma/bin/karma start --browsers ChromeHeadlessNoSandbox --single-run --port 9986 --pixiMigration --grep 'WorldGrid'
node node_modules/karma/bin/karma start --browsers ChromeHeadlessNoSandbox --single-run --port 9986 --pixiMigration --grep 'WorldGrid|transformGizmo3D|SceneCamera'
Pop-Location
Push-Location newIDE/app
node --max-old-space-size=10500 node_modules/typescript/bin/tsc --noEmit --project tsconfig.json
node node_modules/jest/bin/jest.js --runInBand WorldGrid ViewPosition CreateProject GridHelpers
Pop-Location
$d="$env:TEMP/gd-grid"
foreach ($gpu in '0,66619','0,58975') {node "$d/driver.cjs" $gpu}
python "$d/final.py"
~~~

Initial test caught the game rectangle on first spatial draw (grid-red.log). The mask check previously depended on an existing helper. For 2D mode with a HUD above a 3D world, choose the top visible spatial layer for the 3D bounds helpers. Model editing retains its explicit inner area. A dedicated overlay pass is sorted after authored grading, outside scene traversal and picking. No per-frame mesh changes. Translation snapping and the contextual drag mesh retain independent spacing from adaptive subdivisions.

Pixi 0.1.0 places the effect function in the GLSL vertex header too. The first fwidth shader failed to compile. Differentiating the ray/plane intersection analytically supports both projections. Moving the depth rejection earlier initially put the fade before two local variables. Console error assertions now catch shader errors even if the pass is present. Final focused run passed 13/13 with no shader errors (grid-green4.log). The earlier type check found private test access, a potentially missing pass and an unused shader variable. Corrected those cases.

The disposable exported geometry fixture loaded the new editor module explicitly via Playwright, using the previous matching libGD test pair while the new native editor exporter linked. The first attempt to read the in-progress build failed wasm import validation. The initial geometry prototype used native units under the scaled root and was discarded. Corrected geometry uses game units, adaptive spacing, camera-relative recentering, one reused line-list and depth testing. Compare %TEMP%/gd-grid/final/{0,66619,0,58975}/dpr{1,2}/sheet.png and results.json. The procedural pass avoids the geometry version's lines on coplanar geometry and visible aliasing at the horizon. Captures include slow pan/zoom, rotation through horizontal, below-plane view, bright and dark backgrounds and orthographic XY/XZ/YZ. The viewport is fixed to a 1280×720 game buffer for both device ratios.

WebGL2 timer query measurements, total GPU milliseconds per explicit render. Each row uses 16 warm-up and 32 recorded frames per mode in fixed order. These are exploratory costs under concurrent build load. Full rotated performance qualification remains open.

| ANGLE D3D11 | DPR | No grid median | Geometry median | Procedural median | Procedural p95 | Procedural p99 |
|---|---:|---:|---:|---:|---:|---:|
| GTX 1650 | 1 | 2.059 | 2.423 | 2.519 | 4.020 | 5.723 |
| GTX 1650 | 2 | 1.809 | 2.341 | 2.549 | 4.265 | 5.218 |
| Vega 10 | 1 | 4.773 | 5.249 | 5.952 | 6.670 | 10.087 |
| Vega 10 | 2 | 4.919 | 5.318 | 5.926 | 6.572 | 6.685 |

The two type checks passed after narrowing the plane selector value and fixing test access. IDE tests 15/15, native 278/278, identical wasm hashes across all three consumers. Both export smoke runs excluded the editor and grid scripts. The 2D-only test registered 13 empty filters. An initial standalone snapshot run failed in teardown with Jolt undefined. Waiting for the registered library loader as in gameplay resolved the race and all 16 references passed unchanged.

The first empty web project had an attached grid effect and a flat background. The installed Pixi WebGL view skips its entire graph without any meshes. Keeping the existing noncasting contextual guide mounted with visibility controlled by dragging allows the graph to run, and detaching removes it. The permanent regression now reads the center 128×128 framebuffer and checks multiple colors with the grid and exactly one when hidden. The menu stays open when a checkbox is clicked. Corrected the initial attempt to reopen it. Web passed with the live settings dialog, cancellation, unchanged snap and no shader errors (grid-web3.log and grid-web3/.../{grid,hidden}.png under %TEMP%/gd-cam-editor). The 13 runtime tests passed again (grid-mounted.log). Orthographic red/green/blue intersections and HUD pixels were checked in motion.py. The p95 mean absolute luma change during the slow move was 6.43 vs 15.15–15.39 in dark scenes and 2.74–2.75 vs 5.74–5.85 in bright scenes for procedural vs geometry. Contrast affects that metric too.

~~~powershell
python "$env:TEMP/gd-grid/motion.py"
Push-Location GDJS/tests
node render-quality/without-3d.cjs
npm.cmd run test:rendering-snapshots -- --port 9986
Pop-Location
foreach ($dpr in 1,2) { $env:GDJS_TEST_DPR="$dpr"; node GDJS/tests/render-quality/export-smoke.cjs }
Push-Location newIDE/e2e-tests
$d="$env:TEMP/gd-cam-editor"
$env:NODE_PATH="$PWD/node_modules;$(Resolve-Path ../app)/node_modules"
$env:GDEVELOP_TEST_BROWSER_CHANNEL="chrome"
$env:GDEVELOP_DEV_SERVER_URL="http://localhost:3000"
node node_modules/@playwright/test/cli.js test -c "$d/original.config.js" tests/editor-3d-grid.spec.js --project=web --workers=1 --output "$d/grid-web3"
Pop-Location
~~~

## Stage 5 gate

- The inspector keeps a selected UUID per tab. Starting camera, editor navigation and preview output are independent. The local lock only affects authoring. An explicit camera ID in the scripting API edits an inactive camera. Omitting it preserves the existing start-camera behavior.
- The camera command tests use the same serialization and deserialization path as scene duplication and clipboard paste. A whole scene retains its internal IDs. Event references resolve within that scene and its associated external events. A copied event by itself keeps its literal ID. If that ID is absent in the destination it must be reported as missing by the event field in stage 8. Never substitute a camera by coincidental name. Replacing event references and removing a camera form one history entry. A changed reference prevents partial restoration.
- Initial failures included an inactive script edit changing the starting lens, an unnamed input, loss of keyboard focus on deletion, an orbit target stuck at X=360 instead of 23, and losing the selected UUID when folding the panel. The follow-up web workflow passed with all of these assertions. The web run downloaded game.json in a ZIP, served the disposable project locally in a fresh browser context and compared camera and layer arrays after a second download. Electron restarted the desktop app and reopened the local project. The portrait case retained three cameras, a single layer, Survey at X=23 with a 72-degree vertical field of view and the third camera as the start.
- Evidence in %TEMP%/gd-cam-editor includes cam5-web3, cam5-focus-web, cam5-reselect-red, cam5-select-web and cam5-electron3. Inspect the camera-list.png files and the disposable JSON. The first narrow row clipped long coordinates. The revised inspector uses full-width fields without rounding stored values. The four Jest suites in %TEMP%/gd-cam-base/cam5-scope.log passed 38 tests.

- cam5-select-electron and cam5-live-web passed including folding and reopening the inspector. The Electron 1920×1032 capture shows the full Z coordinate and the two independent lists. LiveSceneCameras passed a separate test with simulated status notifications for two games, scene changes, an editor and disconnect. This test does not exercise actual gameplay cuts. GDJS and newIDE/app TypeScript checks passed (cam5-live-gd and ide-cam5-live2). No reference images changed.

## Stage 6 gate

- Added a physical-pixel corner test before the implementation (frustum-red.log, missing cameraFrustum3D). The Chrome Karma run covering transformGizmo3D passed 10/10 including near and far corners at 1280×720, 720×1280 and 900×900, zoom 1.7, DPR 1/2, both projections, and the exact and shortened modes. Every projected corner was within one physical pixel. The helper must leave the inactive camera unallocated, preserve object selection and release controls when hidden or locked.
- The standalone Windows Chrome probe in %TEMP%/gd-camera6 attached the compiled helper to a disposable exported world with a test editor adapter. It measured 30×26 CSS pixels for an icon at both DPRs. A 40-pixel upward lens gesture gave 45° to 55°. Escape produced no change message. A 60-pixel X drag moved X from 640 to 680.64438 while Y and Z were unchanged. A quarter turn incorrectly returned zero before aligning the three rings to Pixi's XZ torus. probe6.log records 89.99999999999993 degrees around Z at both DPRs. Screenshots under final/0,66619 include handles, moved, rotation and ortho. These tests measure interaction, not adapter performance.
- The production editor initially lost camera selection when returning to the same scene tab, and overlapping icons intercepted clicks. The bridge now retains the selection for that target, and coincident icons use separate buttons with leader lines. cam6-web4 and cam6-electron passed real pointer picking, rotate, lens, cancel, move, undo, lock and visibility. Electron also saved a lens drag, restarted, reopened and verified the 55° value and original starting camera. Screenshots are under %TEMP%/gd-cam-editor. The native library passed 278 tests. Both DPR exports excluded the helper script and passed unload and restoration. The empty standalone game skipped the world pass as expected. The empty editor's screenshots show the transform handles.
- The model regression initially read X before the editor consumed its input. An instrumented repeat showed X increasing from 392 to 504 with snapping disabled. The shared mouse test now waits for the editor post-step callback before release. No expected dimensions or limits were relaxed. The final cam6-box3 run passed in 34.9 s. Static helpers cache the view and projection and avoid reprojecting unchanged icons. GPU and frame-time qualification remains in stage 10.

~~~powershell
# Run from GDJS/tests
node node_modules/karma/bin/karma start --browsers ChromeHeadlessNoSandbox --single-run --port 9986 --pixiMigration --grep "transformGizmo3D"
# From newIDE/e2e-tests using the same server and environment as stage 4
node node_modules/@playwright/test/cli.js test -c "$d/original.config.js" tests/editor-3d-cameras.spec.js --project=web --workers=1 --grep "pick a camera"
node node_modules/@playwright/test/cli.js test -c "$d/original.config.js" tests/editor-3d-cameras.spec.js --project=electron --workers=1 --grep "pick a camera"
node node_modules/@playwright/test/cli.js test -c "$d/original.config.js" tests/editor-3d-gizmo.spec.js --project=web --workers=1
~~~

## 7. Look Through and Pilot

- CameraNavigation3D failed before implementation and passed after it. The full transformGizmo3D group passed 11/11, including eight enter/exit cycles. Both TypeScript checks and 278 native binding tests passed.
- Playwright editor-3d-cameras.spec.js --grep "look through" passed in Chrome (22.0 s) and Electron (36.5 s). Inspected through.png and pilot.png. Verified keyboard and pointer motion, unchanged start, cancellation, apply, one undo, numeric focus loss and lock. Pilot persistence here covers the authored pose after Apply. Save and process restart for the shared edit path were exercised in stage 6.
- A disposable export probe compared three colored landmarks against the navigation frame, using the exported world with helpers excluded. At 1280×720 and 720×1280, perspective and orthographic, maximum per-axis difference after scaling was 0.59 px. The probe measured framing independently of UI input.

## 8. Camera events

- The first four tests failed on missing blend and position. A separate legacy setter regression reproduced X 2500 instead of 42. The final focused Chrome run passed 44/44 including 6 director tests. Both type checks, GDJS build, editor Jest SceneCamera and ParameterMetadataTools (16/16), and export-smoke.cjs at both DPRs passed.
- Use the camera selector for rename-safe UUIDs. An expression returns the ID or "name:" plus an exact name. Missing literals show an invalid field and missing runtime targets are ignored with a diagnostic. Follow uses world offsets. Attach rotates the offset with the renderer pivot, independent of orientation tracking. The target is a picked object, never a camera or a new parent. There is no camera parenting graph. Frustum inclusion tests the pivot, ignoring occlusion. Manual XYZ or rotation controls take over that channel. Detach releases position and Stop releases both.
- Scaled seconds drive linear or smoothstep interpolation to a live destination. The source ID stays active during the blend. View expressions sample the interpolated pose. Projection changes at the end. A positive blend to the same target continues. A zero-duration blend completes immediately. A cut cancels completion. Completion is observable for one event tick. The camera director is local. Existing explicit syncLayers snapshots are unchanged. No multiplayer transport was tested.
- The exported CameraDemo contains actual generated actions with UUIDs and a computed name, a moving player, first-person and chase offsets, and a security camera. Checked one renderer submission per frame, unchanged HUD XY, one completion, and stable world identity. Inspected 12 frames in %TEMP%/gd-cam-base/motion8.png and %TEMP%/gdjs-export-rVTr05/frame0.png through frame11.png. The white texture and blue tint replaced the initial missing-material color. The shadow follows the moving box with no blank frames in this sequence. These counts do not measure GPU time.

~~~powershell
# GDJS/tests
node node_modules/karma/bin/karma start --browsers ChromeHeadlessNoSandbox --single-run --port 9986 --pixiMigration --grep "Scene camera director|scene3d.camera|SceneCamera|DirectionalLight|transformGizmo3D"
# newIDE/app
node node_modules/jest/bin/jest.js --runInBand SceneCamera ParameterMetadataTools
# repository root
foreach ($dpr in 1,2) { $env:GDJS_TEST_DPR="$dpr"; node GDJS/tests/render-quality/export-smoke.cjs }
~~~

## 9. Additional camera prototype, Windows Chrome, 2026-12-16

The live inspector preview remains **unaccepted**. Run these commands from the repository root after building GDJS. The first checks the probe controls. The second is the failing parity test for the installed public MeshPass path.

~~~powershell
node GDJS/tests/render-quality/camera-preview-probe.cjs
node GDJS/tests/render-quality/camera-preview-probe.cjs --require-parity
~~~

- Using the shipped bundles in a fresh WebGL Chrome page at 640×360, reversing the feed changed 10,188 feed pixels and zero main pixels. A rear box contributed zero pixels until the reverse view exposed 2,537. Halving the texture width doubled the horizontal projection coefficient and left the main coefficient unchanged. Opening, resizing and closing produced zero main RGB changes over 3 levels per channel.
- A translucent box affected 5,094 main pixels. Opaque-only captured zero of those changes. An additional distance-sorted transparent MeshPass changed 5,094 pixels. This count alone does not establish matching compositing, transmission or refraction.
- At the unique 320×360 feed viewport, WebGL reported four samples for a floating 16-bit draw followed by an 8-bit draw for the standard texture. The explicit rgba16float target produced a four-sample floating 16-bit draw. This measures attachments on the test browser only. No adapter identity or cross-device performance is inferred.
- Enabling Bloom changed 73,972 main pixels and zero feed pixels. The independent exported-world probe at 1280×720 also changed 167,200 main pixels while base-feed.png and bloom-feed.png had identical SHA-256 hashes. See %TEMP%/gd-camera9/compare.png, recheck.cjs, recheck.log and parity.log. The exported probe compares the change within each output, since canvas composition includes a background and overlay.
- A disposable second View3D constructed with the original root moved ownership of the cube from the original view to the second. In the live export, the next main render failed with “Camera3D is no longer in the View3D scene graph”. The isolated probe performs this operation last and closes the entire context.
- [Camera3D.renderTexture](https://3d.pixijs.download/release/docs/scene.Camera3D.html) documents the post-effect limitation. In the installed package the additional camera depth target is internal to RenderGraph. DirectionalLight cameraBox currently fits the primary camera. A custom graph would need independent depth, shadow fitting, effect resources and history, as well as explicit exclusion of editor helpers. No vendor internals were changed. No preview code is enabled in the editor or export.
- Pending approval for wider rendering work. No claims of SSAO, shadow or temporal parity, resource stability over repeated cycles, or preview performance. Final qualification remains pending.
