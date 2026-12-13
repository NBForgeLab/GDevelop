# Pixi 3D quality and performance implementation plan

13 December 2026 • GDJS • PixiJS 8.23.0 • @pixi/3d 0.1.0

## Goal

Deliver the best validated image at the lowest measured cost for that image. Preserve the author's output, including motion, transparency and the native scene resolution. Accept an engine optimization only when quality is unchanged or improved. Count reduced quality solely as an explicit player choice in a separate settings experiment. Never downgrade based on vendor, a benchmark, an FPS target or a slow frame. Keep hardware measurements for diagnosis. An unsupported request must be reported with the actual active setting and a safe way to return to the last working configuration.

## Revised priorities — quality first

### 1. Establish a quality reference before optimizing

The courtyard is a controlled reference. New SSAO effects now use High (16 samples) at inherited resolution. The courtyard retains Medium (12), the effect microbenchmark explicitly requests Performance (4), and Ultra uses 32. New project lights request medium shadow quality. The extension and native Bloom default to a 0.5 scale for the largest blur level. That scale describes an internal buffer. It does not halve the scene resolution. Compare full-scale AO at 12, 16 and 32 samples, and shadow maps at high and ultra. Examine Bloom at matched apparent halo size, energy and exposure. Record texture sizes, effective sample counts and memory. Fix confirmed defects in the reference before ranking speed. Do not assume the largest value always looks best.

### 2. Diagnose cost at identical quality

* On each device compare native Pixi, a GDJS layer with identical resources and passes, and the exported playable scene. Keep the same renderer, visible geometry, camera history, physical buffer, antialiasing, shader variants, effect order and power conditions. Confirm image parity before interpreting deltas. Use the same timing boundaries for each comparison and separately instrument gameplay.
* Isolate CPU simulation, submission, GPU passes, presentation, compilation, allocation and stalls. Compare a stable scene, repeated writes of the same value and actual changes. Inspect graph rebuilds, idle effects, redundant passes and invalidated shadow maps. Do not reuse cached work across changed inputs. Measure cold start, warmed p50/p95/p99, worst frames and resource growth.
* A reproducible gap suggests where to investigate. Attribute it to code only after tracing and a controlled change. Similar times across implementations can also reflect shared shader inefficiency. Test GPU work against pixel count and geometry independently in the lab. Require profiling evidence of saturation before calling a workload hardware-limited. No result from a slower adapter sets a ceiling for other devices.
* Gate changes on reference captures, contact regions, thin edges, transparency, HUD and tracked motion in both directions. Require repeatable gains outside noise with no visual regression. Document intentional image improvements separately. Never score a reduction in samples, resolution or features as a renderer speedup.

### 3. Expose local player controls through events

**Existing behavior.** The editor already supplies typed number, string and boolean effect actions, an enable action and an enabled condition. The layer property field lists metadata keys. AO quality uses case-sensitive choices. Directional shadow quality and filtering resolve per view, with the last enabled owner winning. Shadow casting belongs to each light. The editor and runtime both expose ultra. Literal layer and effect names now support typed parameter lists and localized choices. Layer network snapshots include AO samples and light shadow settings.

**Progress** — See the [settings audit](native-settings-audit.md) for the implemented authoring controls, event tests and pass lifecycle. Player-local overrides, persistence and device recovery remain separate work.

1. Keep the tested effect metadata and actions for authoring. Separate quality from art controls such as intensity, color, bias and threshold. Expose only meaningful settings for each effect.
2. Give each game a local graphics profile. Resolve an explicit player choice over the live author settings without mutating scene data. Scope shadow map quality and filtering to the view, shadow casting to the light and AO quality to the effect instance. Preserve scripted visibility, so permitting shadows never turns on a light or effect the scene intentionally disabled. Reapply settings on scene transitions and context recovery. Keep overrides out of multiplayer snapshots.
3. Add Event Sheet actions for staging a preset or single setting, applying, reverting, resetting and saving locally. Provide expressions for current, pending and effective values and conditions for availability, changes and apply failure. Support project defaults, named presets and Custom. A manual change must preserve unrelated fields. The game controls its menu and decides which optional settings to offer.
4. Apply related changes together once at a frame boundary. Skip identical writes. Update mutable uniforms in place. Replace only affected passes for construction-only options, preserving order, enable state, animated parameters and ownership. Validate resource limits, retain the previous working configuration on failure and release obsolete resources. Persist only a confirmed working selection.
5. Verify authoring, event code generation, preview and export. Test two players with different settings during network sync, two lights on one layer, independent layers, disabled effects, unsupported requests, restoration after device loss, corrupted saves and repeated toggles. Assert zero redundant allocations on repeated Apply and stable resource use after cycling. Test actual rendered changes, not just stored values.

The existing P1 optical investigations and P2 instrumentation below feed steps 1 and 2. Reduced settings remain comparison controls for step 3 only. See [Pixi View3D](https://3d.pixijs.download/release/docs/scene.View3D.html), [Unreal scalability groups](https://dev.epicgames.com/documentation/unreal-engine/scalability-reference-for-unreal-engine) and [player settings](https://dev.epicgames.com/documentation/unreal-engine/API/Runtime/Engine/UGameUserSettings).

The earlier 1080p quick run on 100 boxes put the combined stack at 9.49 ms on Vega 10 and 4.69 ms on GTX 1650. SSAO alone took 6.92 and 3.15 ms including scene rendering. The test used 4 samples. Treat those figures as leads. The studio uses 12 samples and different scene geometry. Never compare those times as a before/after pair.

## Current evidence and next decision

The two GPU runs on this machine used a Vega 10 and a GTX 1650 under Chrome 159 on Windows. P0 now has Node fault injection, a separate offline verifier, visual controls and an initial timing matrix. P1 has initial SSAO data. The scene is procedural and the current timing path omits game logic. These timings do not justify automatically lowering any setting. The new SSAO default follows the native sample count.

| 1080p courtyard | Vega 10 GPU ms | GTX 1650 GPU ms | Largest RGB delta across both cards |
| --- | ---: | ---: | ---: |
| Full resolution, 12 samples plus Bloom | 16.51 | 5.42 | 0 on repeat |
| Full resolution, 8 samples | 15.72 | 5.20 | 18 |
| 75% linear AO resolution | 14.23 | 4.54 | 29 |
| 50% linear AO resolution | 12.62 | 3.22 | 41 |
| Scene normals | 12.32 | 4.91 | 170 |

Each timing is the median of three 48-frame trial medians after 12 paced warm-up frames. The reference trial medians span 16.47–18.84 ms and 4.47–5.81 ms respectively. The smaller gains overlap ordinary variation. Repeated reference and separate native controls agreed exactly over nine poses at both sizes on both adapters. This establishes configuration parity only. The 100 ms gap diagnostic flagged 32 of 96 original burst warm-up trials and none of the 96 paced trials. Keep both series. The difference does not establish a single cause.

**Next experiment** — Inspect the faint pattern at the ring contact in the full-resolution image. Hold lighting, exposure, geometry and camera constant. Toggle AO and shadow casting independently in a two-by-two design. Include a flat receiver without texture and one with calibrated roughness. Repeat at subpixel offsets. Inspect whether the pattern tracks screen pixels, surface coordinates or the shadow map. Measure the AO sampling and blur stages before proposing a shader change. An eight-sample trial preserved more of the reference than reduced resolution but needs sustained measurements and visual review. Keep reduced resolutions and alternate inputs opt-in.

## P0 — Make regressions and measurements trustworthy

1. Test the harness against known failures before measuring the engine. Cover even-length medians, p95, non-finite numbers, timer disjoint events, unfinished queries, exceptions, context loss, empty frames, alpha-only errors and small localized errors. Run on Node without a GPU.
2. Preserve the raw CPU, GPU and frame-interval series. Include device, drawing buffer, timer coverage, pixel ratio, context antialiasing, camera path, effective AO controls, enabled effects, test version and run order. Exclude readback, PNG encoding, logging and diagnostic hooks from timed frames. Poll GPU queries asynchronously and reject partial results for decisions. Do not sum CPU, GPU and frame times.
3. Make comparisons reproducible. Use a deterministic camera trajectory on identical geometry with near, middle and far shadow coverage. Require the full-resolution adapter to agree with a separately constructed native control. Require a stable repeat and visible changes when each effect is removed. Keep the opaque, transparent, HUD, low-alpha and WebGPU chart tests.
4. Measure local as well as average error. A result with a high global similarity can lose a contact shadow or thin railing. Inspect paired crops, worst tiles, high-error pixels, alpha and change in error between frames. A temporal residual at fixed screen coordinates is a diagnostic. It cannot establish perceptual stability or motion-compensated accuracy.

**Exit** — Harness fault tests pass. Quick runs on both real adapters pass at the declared dimensions. Include a failing control test and prove it detects an injected defect. Do not refresh image references to hide a failure.

## P1 — Characterize SSAO, then Bloom

* Reuse the textured courtyard with tiled ground, posts, emissive ring and three shadow cascades. Compare identical camera paths for direct lighting, AO, Bloom, combined and isolated candidates. Render separate visual probes and timing runs. Test AO at full scale, 0.75 and 0.5 with fixed samples. Compare a lower sample count at full scale. Only AO changes in those pairs. The main scene, Bloom and HUD stay at their original resolution.
* Keep scene normals explicitly opt-in and extend measurements across backends. In the [pinned SSAO implementation](https://github.com/pixijs/3d/blob/v0.1.0/src/extras/post-processing/effects/SsaoEffect.ts) resolution and sceneNormals are fixed at construction. Scene normals add an attachment and disable view MSAA on this WebGL path. Check silhouettes, material seams, specular highlights, thin objects and the real number of samples.
* Next isolate Bloom on small intense emissive objects and dim wide halos. Sweep threshold, radius and available mip settings individually. Match exposure and raw HDR input. Include near-black, white, alpha-zero glow and mixed layers. Inspect shimmer during subpixel movement. Measure the first pre-tone-mapping pass separately from the incremental effect.
* Run sustained alternating trials at 720p and 1080p. Start with 120 warm-up frames and 600 measured frames for five rounds. Repeat on two sessions with reversed initial order, the same power mode and stable thermal conditions. Report per-round medians, p95, frame budget misses, valid query count and variability. Re-run any variant whose gain falls within run-to-run noise. Retain the original when evidence is ambiguous.

**Exit** — A default change needs repeatable benefits on target hardware, matching output for equivalence claims, no new temporal artifacts, and no resource growth. For a proposed 60 Hz target the entire frame has 16.67 ms including gameplay, UI and presentation. An isolated pass meeting that number is insufficient.

## P2 — Frame pacing, resources and integration

1. In a separate instrumented run count draw calls, render-target allocations, shader compilation and graph reconstruction. Compare first use, warm reuse, resize, reordering, toggles and uniform animation. Track owned allocations versus pool high-water marks. Distinguish estimated texture bytes from measured VRAM. Verify release over repeated scene unloads and renderer recreation.
2. Add an end-to-end GDJS project with animated skinned glTF, transparent cutouts, normal maps, multiple material sources, occluded objects, a 2D overlay and picking. Test load, scene transition, device recovery, editor preview and packaged export. Use local, versioned assets with provenance and fixed seeds.
3. Track stable world-space receiver points through shadow splits in both directions and test subpixel camera motion. Compare against a matched unshadowed control. Reject shadow popping, detached contacts and unstable silhouettes. Run DPR 1, 1.5 and 2 and a physical phone with memory and thermal monitoring.
4. Establish two CI tiers. Run deterministic Node and software chart tests per change. Run hardware smoke checks on labeled runners and longer performance trials on a schedule. Preserve failed frames, exact commands, package versions and device metadata even when tests fail. Never auto-approve a baseline. Block missing expected tests and distinguish unavailable hardware from a pass.

## P3 — Native feature qualification

After P0–P2, qualify material inputs and HDR environments, lighting limits, Sprite3D and full WebGPU parity independently. Require authoring, save/load, export, picking, device loss and fallback evidence. Keep WebGL available. Coordinate changes, physics remapping and mixed-layer redesign require separate approval before any breaking engine change.

## Quality risks and stop conditions

| Candidate | What can get worse | Decision |
| --- | --- | --- |
| AO resolution below one texel per logical pixel | Lost joints, halos, detached shadows, crawling edges | Experiment only. Compare full-size images in motion. |
| Fewer AO samples or increased blur | Grain or smeared contact detail | Change one variable per trial. Keep the full-quality preset. |
| Scene normals on WebGL | Jagged edges from lost MSAA and extra bandwidth | Separate feature experiment. |
| Reduced Bloom mip chain or altered threshold | Dim halos disappear, halo width changes, small lights flicker | Preserve HDR and use the same exposure and source pixels. |
| Skipping neutral effects or combining color passes | Changed tone path, intermediate clipping, alpha and pass order | Require raw pixel parity and reversible ordering. |
| Lower scene resolution or shadow map size | Softer details, aliasing, HUD blur and unstable contacts | No global reduction. Evaluate only as an explicit user option. |
| Higher shadow resolution, HDR or extra attachments | Memory spikes and frame stalls on integrated GPUs | Measure actual allocations and device limits first. |
| Upgrading Pixi or the test stack | Different shaders, caching, browser flags and invalid comparisons | Isolate upgrades, pin versions and rerun the unchanged matrix on both sides. |

## Rollback and evidence

Test-only tools live under GDJS/tests/render-quality. Keep them independent of production build and runtime defaults. Record the commands, actual run sizes, absent platforms and any unmet gate in the accompanying run report. Never treat the completion of a quick profile as sustained hardware qualification.
