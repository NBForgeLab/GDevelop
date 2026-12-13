# Pixi graphics settings and renderer audit

13 December 2026 • PixiJS 8.23.0 • @pixi/3d 0.1.0 • pixi-filters 6.1.5

## Scope and evidence

The editor declarations for 12 Scene3D effects (58 properties) and 35 Effects filters (166 properties) were loaded through the test build of libGD.js. The browser checks the resulting descriptors against real GDJS adapters. The [run instructions](README.md) distinguish the property tests, the render studio, the integration tests and performance experiments.

The 224 entries comprise 185 numbers, 9 booleans, 9 choice fields, 13 colors and 8 image references. Numeric checks verify defaults, a distinct write via an event and restoration. Choice tests require distinct synchronized states and a valid default. Boolean tests exercise both states. Color tests check RGB conversion. Resource tests use loaded images and exercise replacement and disposal of 2D map sources. Separate tests cover the six cube faces. Passing these checks does not establish artistic quality or independently verify the pixel response of every property.

### 3D mapping

| Editor effect | Rendering contract and decisions |
| --- | --- |
| AmbientLight | Native ambient light. Color and nonnegative intensity. The runtime fallback matches the effect descriptor at 0.75. |
| DirectionalLight | Color, intensity, orientation and per-light shadow casting. See the shadow controls below. Lighting direction follows the selected GDevelop up axis. |
| HemisphereLight | The native hemisphere environment owns sky and ground colors, orientation and intensity. An active hemisphere takes precedence over the skybox for lighting. |
| Skybox | Six named resource faces drive the background cube and optional environment. Batch related edits before rendering. Cache keys encode the ordered array of names. |
| LinearFog | Native view fog with color and near/far distances in scene pixels. |
| ExponentialFog | The same view slot with color, density and exponential or exponential-squared attenuation. Removing the active owner reveals the previous owner or original fog. |
| Exposure | Separate exposure overrides the exposure supplied by tone mapping while enabled. |
| ToneMapping | None, ACES, Reinhard and Uncharted 2 map to the corresponding native curves. New project lighting uses ACES at exposure 1, a sun at 1.65 and a hemisphere at 0.45. Adding a single effect has its own defaults. |
| SSAO | Native screen-space occlusion. Radius, maxDistance, bias and fade depths are scene distances converted using the current world scale. Intensity, power, blur step, quality, resolution and normal source are separate settings. |
| Bloom | Native HDR pass. Strength maps to intensity. Radius, threshold, pyramid levels and largest-level resolution are distinct. The editor supports 1–12 levels and a positive scale up to 1. Its default is 5 levels at 0.5. This scale affects the blur pyramid only. |
| HueAndSaturation | Project color adjustment after the tone curve. Tested on RGBA patches, gray ramps, mixed layers and opposite pass orders. |
| BrightnessAndContrast | Project display-space adjustment. Neutral settings preserve the tested output. Strong contrast intentionally clips part of the range. |

### Shadow controls

* Shadow map selection belongs to the [Pixi view](https://3d.pixijs.download/release/docs/scene.View3D.html). The last enabled directional owner on a layer supplies quality and filtering. Quality offers low (512), medium (1024), high (2048) and ultra (4096). Filtering offers hard, PCF and PCF High. Changing one affects other shadow users sharing that view.
* Casting, depth bias and normal bias belong to the light. A zero depth-bias setting requests the adapter's 0.001 default. Zero normal bias delegates to Pixi. Positive normal offsets are scene distances.
* Camera coverage uses 1–4 cascades, a split distribution from 0 to 1 and a maximum distance. Defaults are 3, 0.5 and 2000 scene pixels. Fitting casters uses one map. Fixed camera coverage uses a reused native box centered on the current camera with an authored side length. The latter two modes ignore cascade controls.
* A larger map costs memory and more cascades can require more draws. Ultra and PCF High remain deliberate choices. There is no automatic downgrade based on the detected adapter.

### Pass ownership and authoring

[SSAO](https://github.com/pixijs/3d/blob/v0.1.0/src/extras/post-processing/effects/SsaoEffect.ts) starts at High (16 samples). Performance, Low, Medium and Ultra request 4, 8, 12 and 32. Inherited resolution follows the view. Fixed 1, 0.75 and 0.5 values specify texels per logical pixel. A fixed value of 1 can be lower than the native density of a high-DPI view. Scene normals use an additional attachment and disable view MSAA on the tested WebGL path. They are opt-in. Fade is active when the end exceeds the start.

Construction-only changes to SSAO resolution or normals and [Bloom](https://github.com/pixijs/3d/blob/v0.1.0/src/extras/post-processing/effects/BloomEffect.ts) levels or resolution are grouped at pre-render. Disabled passes defer the work. Replacement preserves order, with retired passes released after graph invalidation. Mutable settings update in place. Reverting a failed assignment is separate from handling an asynchronous device loss or out-of-memory condition.

The Event Sheet resolves a literal layer and effect, filters property names by the selected action type and offers localized choices for declared string choices. Dynamic expressions remain editable. Use the layer effect number, string, boolean and enable actions. These modify live scene state and may be synchronized. A persistent player-local settings transaction, override priority across scenes and a multiplayer isolation policy remain in the [implementation plan](implementation-plan.md).

### Intentional identifier and unit changes

| Removed or changed | Current form |
| --- | --- |
| Scene3D::N8AO | Scene3D::SSAO |
| distanceFalloff | maxDistance in scene pixels. Re-evaluate the value for the scene scale. |
| shadowSoftness | shadowFilter with hard, pcf or pcf-high |
| frustumSize | shadowBoxSize with cameraBox coverage for a fixed volume |
| Implicit camera box in incomplete test data | Explicit cameraBox for historical fixed-coverage scenes. New effects use camera cascades. |
| ZoomBlur strength divided by ten | Native strength directly. The authored default is 0.03. |

No legacy identifier translation layer was added. Existing serialized data, event strings and clients using the previous schema would need updating together. GDevelop's orientation convention is retained where it differs from Pixi's Euler order.

## 2D filter findings

* RadialBlur now returns its six readable numeric settings. ColorMap exposes mix in percent and passes the normalized value to Pixi. ZoomBlur uses native units.
* Gaussian blur owns its horizontal and vertical passes. Changing kernels preserves the relevant settings and releases superseded resources. Outline and DropShadow keep their natural margin plus the authored margin. KawaseBlur respects extra padding without overriding a private Pixi method. Full-screen and object boundaries require different treatment.
* Displacement and ColorMap own independent texture sources for their sampler settings. Replacing a map must leave the shared image intact. This isolation can cost a separate GPU upload and storage per active map. The Glitch adapter releases shader bindings before the generated texture and canvas, accounting for the destruction sequence in [pixi-filters](https://github.com/pixijs/filters/blob/main/src/glitch/GlitchFilter.ts).
* CRT and Old Film use [Pixi v8 filter programs](https://pixijs.com/8.x/guides/components/filters) with explicit GLSL and WGSL. Content coordinates use the public sprite mapping. No private filter stack, runtime shader text rewriting or reassignment of apply is needed. Grain can still contribute inside transparent gaps in the content rectangle. Outside it, the input is preserved. Coverage stays unchanged under grain and vignetting. Sepia is evaluated on unassociated color and returned premultiplied.
* The CRT half-coverage regression failed all 4,800 samples before correction. The ten layer transparency cases now pass. The studio also reads uncomposited half-alpha output, verifies zero outside the centered panel and requires a non-constant grain response. Exact noise positions across shader backends are not a portability requirement.
* The remaining filter adapters were included in the metadata checks. Dedicated image and performance tests for all combinations, animation rates and object transforms remain open.

## Validation on this machine

Chrome 159 on Windows identified the NVIDIA GeForce GTX 1650 and AMD Radeon RX Vega 10 in their respective WebGL contexts. The WebGPU probes identified NVIDIA Turing and AMD GCN-5. SwiftShader was run separately.

| Check | Result |
| --- | --- |
| Selected migration, rendering, effects, camera, physics, editor gizmo and platform fixture checks | 320 passed, including 144 platform cases |
| Absence of optional 3D library | All 12 creators returned the intended empty filter |
| TypeScript checks | GDJS and newIDE/app passed |
| Node metrics and independent verifier | 11 passed |
| Editor property, selector, metadata and project creation suites | 9 passed |
| Property audit on WebGL | 47 passed per physical adapter |
| Studio on WebGL | 5 passed and 78 PNGs per physical adapter |
| WebGPU grading and grain probe | Passed on each physical adapter and SwiftShader |

The platform fixtures now instantiate their sprites under test hooks and load a real image. Loading screens with no background no longer request an empty image name. Named missing assets still use the normal error path. Intentional invalid-logo, unknown-effect and constructor-failure tests continue to produce diagnostics.

The courtyard event series used a fixed 1280 × 720 camera. Absolute pixel differences below come from comparing the saved PNGs on the same GPU. They show that a control changed the output. They do not rank image quality or measure time.

| Pair | GTX 1650 | Vega 10 |
| --- | ---: | ---: |
| Reference vs shadows off | 208383 | 208444 |
| Four cascades and PCF High, medium vs ultra | 183544 | 183963 |
| SSAO 12 vs 16 samples | 83912 | 83869 |
| SSAO 16 vs 32 samples | 70906 | 71020 |
| Bloom 5 levels at 0.5 vs 6 at 1 | 103601 | 103615 |
| Restore shadow settings vs reference | 0 | 0 |
| Restore Bloom vs initial Bloom | 0 | 0 |
| Disable added passes vs reference | 0 | 0 |

In the courtyard, the pergola shadows and contacts below the plinth indicate depth. Turning them off flattens the scene. Differences between SSAO sample counts are more local, especially under the plinth and bench. The stronger halo changes the apparent width of the emissive ring. Evaluate close views and motion before selecting a general preset. The neutral grading path had zero maximum channel difference on the gallery, calibration and courtyard fixtures on both adapters.

Five historical comparisons initially changed when omitted shadow coverage selected the new cascade default. The fixtures now request their original fixed volume explicitly. Camera cascades have separate tests and hardware captures. This audit changed neither PNG references nor acceptance tolerances. Seven image files already differed from the Git base before this audit.

## Remaining boundaries

The studio demonstrates native point and spot lighting, PBR inputs and Sprite3D. It does not establish complete editor controls, serialization and export for them. The preview shares lighting defaults and does not reproduce every runtime pass. HDR environment authoring, additional antialiasing controls, full WebGPU game support, device recovery, mobile hardware and sustained gameplay timing remain separate qualification work. No speedup or complete engine-wide removal of legacy code is claimed.