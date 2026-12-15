# Shared 3D world qualification

## Authoring and runtime scope

Choose 2D or 3D when creating a scene. Add a separate 2D layer for a HUD. Select empty space in a scene with a 3D layer to edit the environment. Sharing it creates a named project definition. Check the list of linked scenes before editing that definition. Make an independent copy to change only one scene. The exported game receives resolved values for each scene.

An Event Sheet change applies to the running scene instance. To keep a player's preferences across scenes and launches, write the chosen values to local Storage and reapply them on scene entry. Keep the variables holding those preferences out of multiplayer synchronization. For a shared gameplay change, synchronize the intended value explicitly and apply it on each client. The multiplayer tests use the engine handlers and an in-memory transport, without a remote connection.

## Editor and export checks

The Windows qualification run passed 1,754 browser tests with 12 skipped, 276 libGD tests and 81 focused editor tests. The separate SwiftShader comparison run passed all 16 rendering tests. The latter are also part of the browser suite. Existing reference PNGs were unchanged.

* Electron created a 2D scene with no environment effects. The 3D test saved a linked environment, restarted the editor with the saved file, verified that the linked controls and preview were present, detached the environment and compared all saved effect definitions with the project source.
* The web tests exercised the transform gizmo, live WebGL preview and a 2D sprite on a separate layer with a lit 3D model, fog and bloom. These tests use private copies of the project selected by `GDEVELOP_3D_TEST_PROJECT`. Set `GDEVELOP_TEST_BROWSER_CHANNEL=chrome` to use installed Chrome. Check for skipped tests when the source file is unavailable.
* The exported game smoke test covers two scenes sharing one definition, local Storage, unload cycles and WebGL recovery at DPR 1 and 2.
* The directional light regression test checks the bounds that Pixi uses for shadows when moving, adding or hiding casters across its 256-caster auto-fit limit. It also checks that a stationary world and camera-only movement do not request repeated fits. This test covers regular Mesh3D instances and checks bounds, without a pixel comparison of the moving shadows.

## Grouping benchmark

Measured on Windows with Chrome Headless 159, ANGLE D3D11 and DPR 1. The graphics context identified each adapter. Each comparison used 100 objects, 4 actual samples, medium PCF shadows, no post-processing passes, and 40 animation frames of warm-up per trial. The three trials rotated the group counts. Each table entry gives median / p95 / p99 in milliseconds over 360 measured frames. The animation frame interval is a browser scheduling measurement, not a display latency or FPS guarantee.

| Adapter | Resolution | Groups | CPU | GPU | Frame interval |
| --- | --- | ---: | --- | --- | --- |
| GTX 1650 | 1280×720 | 1 | 0.70/2.20/3.60 | 0.57/3.65/4.54 | 10.00/10.10/10.30 |
| GTX 1650 | 1280×720 | 4 | 0.70/1.20/2.00 | 0.56/2.96/5.35 | 10.00/10.10/10.30 |
| GTX 1650 | 1280×720 | 16 | 0.60/1.10/1.80 | 0.27/3.42/4.75 | 10.00/10.10/10.20 |
| GTX 1650 | 1920×1080 | 1 | 0.60/0.90/1.40 | 0.51/3.56/5.36 | 10.00/10.10/10.10 |
| GTX 1650 | 1920×1080 | 4 | 0.60/1.20/2.50 | 0.50/4.21/5.22 | 10.00/10.10/10.30 |
| GTX 1650 | 1920×1080 | 16 | 0.50/0.80/1.00 | 1.26/3.15/5.31 | 10.00/10.10/10.10 |
| Vega 10 | 1280×720 | 1 | 0.60/2.50/3.30 | 2.48/2.51/6.18 | 10.00/10.10/10.20 |
| Vega 10 | 1280×720 | 4 | 0.70/1.20/1.90 | 2.48/2.50/6.18 | 10.00/10.10/10.30 |
| Vega 10 | 1280×720 | 16 | 0.70/1.10/2.30 | 2.48/2.50/6.12 | 10.00/10.10/10.30 |
| Vega 10 | 1920×1080 | 1 | 0.90/1.60/2.30 | 3.64/4.01/7.13 | 10.00/10.10/10.20 |
| Vega 10 | 1920×1080 | 4 | 0.90/1.30/2.00 | 3.60/4.20/7.43 | 10.00/10.10/10.30 |
| Vega 10 | 1920×1080 | 16 | 0.90/1.40/2.00 | 3.66/3.90/6.73 | 10.00/10.10/10.20 |

All 36 trials had exact pixel equality against the single-group render on the same adapter and resolution. The separately instrumented frame had 24 draw calls and no framebuffer creation in every case. This does not count allocations at load time or guarantee zero memory churn. The GPU timer completed in every trial. GTX timings fluctuate across trials, so the figures do not establish a speedup or a fixed cost per group. This comparison does not cover post-processing cost, mobile GPUs or device loss.
