# Pixi 3D rendering checks

## Scene ownership checks

Build libGD.js in Binaries/embuild and build GDJS before running the exported-game check from the repository root. It needs Node 22 or newer and Chrome. Set CHROME_BIN if the default executable is unavailable.

```powershell
node GDJS/tests/render-quality/export-smoke.cjs
$env:GDJS_TEST_DPR = '2'
node GDJS/tests/render-quality/export-smoke.cjs
Remove-Item Env:GDJS_TEST_DPR
```

The fixture uses a scene with two empty spatial groups, a sun and a HUD. It intentionally has no 3D object definitions. The exporter must still include the 3D runtime. The test serves its temporary output on loopback, probes the live game after startup and checks independent effective and authored lighting values and explicit Storage restoration.

The test repeats scene creation and unload eight times. A flat mesh added by the probe must produce the same exact center pixel before and after WebGL context loss. Separate Chrome launches check each DPR.

From GDJS/tests, run the following command once per hardware adapter. Replace the sample adapter LUID with the value for the current session. Use full instead of quick for longer trials.

```powershell
node node_modules/karma/bin/karma start render-quality/karma.conf.js --single-run --group-profile quick --both-sizes --hardware-gpu NVIDIA --adapter-luid 0,12345
```

See [hardware results](shared-world-results.md) for the test conditions and scope.

## Runtime checks

Run in PowerShell from the repository root with dependencies installed in GDJS and GDJS/tests. These tests use the built runtime, including the extension scripts. No command here updates snapshot references.

```powershell
Push-Location GDJS
node scripts/build.js
npm.cmd run check-types
Set-Location tests
node render-quality/without-3d.cjs
node node_modules/karma/bin/karma start --browsers ChromeHeadlessNoSandbox --single-run --pixiMigration --grep 'Pixi migration|Rendering snapshots|Scene3D::DirectionalLight|gdjs.Model3DRuntimeObject|gdjs.scene3d.camera|gdjs.Physics(Car|Character)?3DRuntimeBehavior|2D effects|3D post-processing|findHighestFloorAndMoveOnTop'
node node_modules/karma/bin/karma start render-quality/karma.conf.js --single-run
Pop-Location
```

Each studio run prints its unique temporary directory. Keep the captures and log together. Run one Karma process at a time because the parent test configuration resets the regular results directory.

For editor gizmos and scene surface queries, run the Playwright tests in `newIDE/e2e-tests` against the development editor.

```powershell
Push-Location newIDE/e2e-tests
node node_modules/@playwright/test/cli.js test editor-3d-gizmo.spec.js editor-surfaces.spec.js
Pop-Location
```

## Editor and runtime property audit

Install the editor test dependencies under newIDE/app, including libGD.js-for-tests-only. After building GDJS, run the following from GDJS/tests.

```powershell
node node_modules/karma/bin/karma start render-quality/karma.conf.js --single-run --property-audit
```

The [settings audit](native-settings-audit.md) records the coverage and limitations. The browser receives the properties returned by the editor extension declarations. The tests change numeric values through events and restore them, exercise choices, booleans and colors, and check resource ownership. Add a specific non-default probe when an effect requires an integer, a restricted range or a particular unit. Update the count guards only after reviewing a new effect.

## What to look for

* The courtyard event series compares the same camera before and after changes to shadow casting, shadow quality, filtering, SSAO and Bloom. Compare restored frames to the original on the same adapter. The courtyard uses 12 AO samples. New editor effects use 16 and the separate effect benchmark requests 4.
* The chart also checks CRT and Old Film with a half-transparent green panel, zero outside coverage and seeded grain on both shader backends.

* The gallery separates contact shadows, glazed highlights, subtle color gradients and fine repeating textures. The calibration scene separates metallic and dielectric reflections, roughness and the gray ramp. The courtyard checks hard edges, foliage and sun shadows as the camera moves through the three cascades. Its three frames sample movement and cannot establish frame-to-frame stability on their own.
* Compare `preset-control`, `preset-balanced` and `preset-daylight` with the matching `graded-*` series. These comparisons preserve each fixture's art direction. The control uses 1.2 / 0.35 with no tone curve. Balanced uses 1.65 / 0.45 and daylight uses 2.75 / 0.70, both with ACES. Only one intensity changes from balanced in `preset-sun-only` and `preset-sky-only`.
* The separate `project` and `project-ambient` images use GDJS light effects with the new project settings, adapted for the Y-up test assets. The editor preview uses the same default colors and power. It does not simulate the complete effects and shadow stack.
* Compare `light` with `no-shadow`, `depth-bias`, `normal-bias` and `contact`. Inspect thin occluders and the shadow under each object at full resolution. Inspect `ao`, `base` (AO and Bloom), `neutral`, `contrast`, `hue` and `both` separately. The neutral passes must preserve the base image to within two RGB codes.
* The unlit RGBA chart tests 16 colors and coverages and a 256-step gray ramp in eight configurations, including both pass orders. Its CPU reference allows two RGB codes of rounding and requires exact alpha. Neutral and hue or saturation alone preserve all 256 levels. At maximum contrast the exact output for gray input i is `clamp(2*i - 127.5, 0, 255)`. Check each level to within half a code. Depending on how 0.5 and 254.5 round, the ramp retains 128 to 130 levels. The migration suite separately reads a zero-alpha additive bloom halo and a low-coverage background before and after compositing over black and white.
* The native capability test exercises a point light, a spotlight with and without shadows, PBR surface inputs and a sprite with asymmetric color and transparency. It establishes what the bundled API can render. Authoring tools, serialization and export need separate tests.

## Optional checks

Append one option to the studio Karma command.

| Option | Output |
| --- | --- |
| `--webgpu-probe` | Compiles an in-memory bundle with the additional WebGPU backend. Runs the same RGBA chart and content-relative grain probes on a Pixi WebGPU renderer and reads one row of the native texture. The normal game canvas remains WebGL. |
| `--webgpu-probe --software-gpu` | Selects SwiftShader in an isolated test Chrome process with experimental WebGPU enabled. Only use for trusted local tests. |
| `--cube-profile quick` | Compares per-face vertex colors against the production material path. Includes a Basic control and four lit scenes. Compares the two images before timing. |
| `--effect-profile quick` | Measures the direct path, one and two neutral passes, Bloom, SSAO, the combined stack, animated hue and per-frame toggling. |

Both profiles write `timings.jsonl`. Quick runs warm up for 8 frames, measure 24 and alternate order for 3 rounds. The white cube case is a single context measurement. Replace `quick` with `full` for 120 warm-up frames, 600 measured frames and 5 rounds at 720p and 1080p. The full cube matrix crosses 100 and 1,000 instances, two visibility ratios, zero, one or six tiled faces and shadows off or on. Full runs can take hours with software rendering.

CPU timing includes the game step and render submission. Frame intervals include browser scheduling. GPU timings require disjoint timer queries and are null when unavailable. A null value never means zero cost. Pixel reads and PNG encoding stay outside the timed loop. Compare medians and p95 at identical backing sizes and device settings. Confirm gains on the target phone and GPU before choosing a quality tier.

## Moving courtyard and result integrity

See [the implementation plan](implementation-plan.md) for quality risks and promotion criteria. From GDJS/tests, run the two Node suites, then run each Karma profile separately. Define `$gpu` as in Hardware selection below. Replace the directory placeholders with the two printed output paths.

```powershell
node --test render-quality/metrics.test.cjs render-quality/check-courtyard.test.cjs
node node_modules/karma/bin/karma start render-quality/karma.conf.js --single-run @gpu --courtyard audit --both-sizes
node node_modules/karma/bin/karma start render-quality/karma.conf.js --single-run @gpu --courtyard quick --both-sizes
node render-quality/check-courtyard.cjs --require-gpu --max-gap-ms=100 "<audit directory>" "<timing directory>"
```

The audit renders nine target depths on each camera path, including close pairs around the two nominal shadow splits. The direct, Bloom-only and AO-only controls must change the result. The repeated reference and independently created native AO must stay within two RGB codes. All cases require exact alpha. The reference combines 12-sample AO and Bloom. The other cases alter only AO resolution, sample count or scene normals. The scene-normal option can also change view antialiasing. The logged `msaa` value describes the canvas context only. Verify intermediate targets separately.

`comparisons.jsonl` records the largest absolute RGB channel difference per pixel, its frame mean and maximum, pixels above two codes and the worst 32 by 32 tile in top-left coordinates. Temporal values compare signed errors at fixed screen coordinates across adjacent poses. They include motion and cannot establish flicker by themselves. Only the central pose is saved as PNG. Review at native scale. A changed pixel is evidence of a difference, not a quality verdict.

The separate quick timing run uses 12 warm-up frames and 48 measured frames for three alternating rounds. The full profile uses 120 and 600 for five rounds at both sizes. Each trial covers the same camera cycle. CPU time covers camera movement and Pixi submission without the GDJS game step. GPU time covers the whole submitted view. Frame intervals come from animation callbacks. No image reads occur during timing. `timings.jsonl` stores raw series, the arithmetic median of the central pair for even counts, nearest-rank p95 and query coverage. A missing or disjoint query invalidates the GPU score for that trial.

Run the checker on clean, separate directories. It validates manifest and row counts, variants, devices, order, query totals, recalculated statistics, PNG headers, dimensions and end markers. The strict flag requires hardware selection and complete queries for timed runs. An audit never issues queries. The checker does not decode PNG contents. Browser assertions operate on the original RGBA buffers.

The optional gap check above flags any GPU sample or animation callback interval over 100 ms. It reports affected trials and exits with failure, preserving all measurements. This is a diagnostic threshold for this hardware investigation. Set it explicitly to suit the target. A stalled run may indicate a genuine problem or an interruption. Keep it, repeat the whole matrix and investigate before attributing the cause. Never discard individual slow frames. The current warm-up submits one frame per animation callback. Keep older burst-mode measurements in separate reports.

## Hardware selection

The installed Karma ChromeHeadless launcher appends `--disable-gpu`. For hardware measurements add `--hardware-gpu` followed by an expected vendor or model substring. This uses Chrome with a temporary profile in headless mode. Each WebGL fixture checks the renderer reported by its actual context. The WebGPU chart checks the adapter vendor, so use a vendor name there. A software fallback or a different vendor fails the run.

On Windows with multiple GPUs, read the current DirectX adapter identifiers in PowerShell. Recheck them after a reboot. The values can change.

```powershell
Get-ChildItem 'HKLM:\SOFTWARE\Microsoft\DirectX' |
  ForEach-Object { Get-ItemProperty -LiteralPath $_.PSPath } |
  Where-Object { $_.Description -and $_.AdapterLuid } |
  Select-Object Description, @{ Name = 'Luid'; Expression = {
    '{0},{1}' -f ($_.AdapterLuid -shr 32), ($_.AdapterLuid -band 4294967295L)
  }}
```

In GDJS/tests, substitute the current decimal high,low pair for the example below. Chromium uses it for [ANGLE adapter selection](https://chromium.googlesource.com/chromium/src/+/main/ui/gl/gl_display.cc). The flag applies only to the test process. Omit it to test the default device.

```powershell
$gpu = @('--hardware-gpu', 'NVIDIA', '--adapter-luid', '0,12345')
node node_modules/karma/bin/karma start render-quality/karma.conf.js --single-run @gpu --cube-profile quick --both-sizes
node node_modules/karma/bin/karma start render-quality/karma.conf.js --single-run @gpu --effect-profile quick --both-sizes
node node_modules/karma/bin/karma start render-quality/karma.conf.js --single-run @gpu
node node_modules/karma/bin/karma start render-quality/karma.conf.js --single-run @gpu --webgpu-probe
```

The `--both-sizes` flag adds 1080p to the quick profiles. Record the device string, physical drawing buffer dimensions and valid GPU query count in each result. Keep the machine on the same power plan and avoid other GPU work while profiling.

## Rendering contract

Hue uses degrees and saturation and contrast use a bounded gain of one plus the control. Brightness precedes contrast about mid-gray. Both shaders operate on premultiplied color after tone mapping, preserving additive light even at zero alpha. Changing the gain curve requires updating the CPU chart and inspecting clips at both endpoints.

The last enabled owner of each setting wins within a layer. Explicit exposure takes precedence over tone mapping exposure. A hemisphere takes precedence over a skybox for illumination while the skybox can still supply the background. The view's previous values return when the last owner leaves. Depth bias is normalized, normal bias is in scene pixels. Zero requests the automatic setting for each.

Keep lighting preset changes separate from shader math, shadow units and effect lifetime. To retune new projects, change the editor preset and verify the runtime fixture and project creation tests. To roll back a rendering change, restore its implementation and behavioral tests together and re-evaluate only the affected image pairs. The WebGPU test build never writes the production bundle.
