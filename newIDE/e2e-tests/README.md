# Editor end-to-end tests

The same Playwright scenarios run against the local editor in Chromium and
Electron. They cover:

- Opening and canceling project creation.
- Creating an empty project with a name, storage option, and screen size.
- Rejecting a blank project name and retrying with custom screen dimensions.
- Keeping an event when switching editor tabs and undoing and redoing event
  creation.
- Creating a Text object and keeping its initial text after reopening its
  properties.
- Running a game preview, checking the GDevelop profiler's frame measurements,
  and recording a JavaScript CPU profile from the preview window.

The Electron project creation tests also check the project JSON on disk.

## Setup

From `newIDE/e2e-tests`, install the editor and test dependencies:

```sh
npm --prefix ../app install
npm --prefix ../electron-app install   # Needed for Electron
npm ci
npx playwright install chromium       # Needed for web
```

## Run

```sh
npm test                   # Both platforms
npm run test:web           # Chromium only
npm run test:electron      # Electron only
npm test -- --list         # List scenarios by platform
npm test -- -g "profiles a running game preview"
```

The runner starts the editor's development server on port 3000. Locally, it
reuses a server already listening there, so make sure it belongs to this
checkout. To use a development server on another port, start it separately and
set `GDEVELOP_DEV_SERVER_URL` to its URL before running the tests.

Electron opens a desktop window and needs a graphical session (or a virtual
display on Linux). Each test uses a fresh profile. The project creation tests
write local files under the test output directory.

Failure traces are saved under `test-results/`. Open a trace with
`npx playwright show-trace <path-to-trace.zip>`. The Chromium trace includes
browser snapshots. For Electron, the test output also contains
`profile/logs/main.log` from the desktop process.

The preview test saves `game-preview.cpuprofile` and attaches
`game-preview-analysis.md`. The report separates idle, garbage collection,
unattributed browser work, editor scripts, and recognizable game work. It
ranks hot functions by self and inclusive sample share and lists sampled call
stacks. Open the raw profile in DevTools when you need to explore individual
samples interactively.

Analyze an existing file or compare it with a reference capture:

```sh
npm run --silent profile:analyze -- current.cpuprofile > analysis.md
npm run --silent profile:analyze -- current.cpuprofile reference.cpuprofile > comparison.md
npm run test:profile
```

Compare repeated recordings of the same scene and inputs on the same platform
with the same capture settings. Changes are shown in percentage points of CPU
samples. The blank-scene smoke test has no performance budget and disables
automatic dashboard captures while recording. Pair the CPU report with game
frame measurements for a representative workload.

Set `GDEVELOP_PREVIEW_TRACE=1` and run the preview test to also save
`game-preview-performance.json` (load it in Chrome DevTools Performance) and
`game-preview-frames.json` (animation callback intervals from the preview
window). The trace starts after a warm-up and after the CPU profile has ended.
It includes trace events from the browser process as well as the preview
renderer. Callback intervals measure scheduling, while frame presentation and
GPU activity are inspected in the timeline.

## Saved city driving project

Set `GDEVELOP_DRIVING_PROJECT` to the JSON of the saved **Flat School (3D Car
Coin Hunt)** project and run the driving scenario. For example, in PowerShell:

```powershell
$env:GDEVELOP_DRIVING_PROJECT = 'C:\path\to\Flat School (3D Car Coin Hunt).json'
npm.cmd test -- --headed -g "opens the city"
```

The browser opens the project and its resources from a temporary loopback server.
Electron opens a copy under the test output directory. The test starts the game
from its menu, verifies that the keyboard moves and steers the car, and records
a CPU profile while accelerating and a performance trace while steering.

Set `GDEVELOP_DRIVING_COMPARE=1` to also save `city-driving-comparison.json`.
During steering, it counts how often the directional shadow's projection
stays identical between renders. It also measures game steps at the configured
and uncapped frame rates.

At a fixed camera position, it compares stock rendering with spatially grouped
Three.js instances and a prototype that copies cached static shadow depth before
drawing dynamic casters. The cache uses the original PCF filtering and falls
back to the ordinary pass when the light's projection changes. The test compares
framebuffer pixels, including a comparison with the car at a different position.
It reports CPU draw time, draw calls, shadow draw calls, and callback intervals.
It also measures complete shadow map reuse at that fixed camera position and a
direct Three.js render of the same 3D layer as controls.

Set `GDEVELOP_DRIVING_SHADOW_TILES=1` to test the directional light's
**Cache static shadows** setting while driving. The test alternates the tiled
and ordinary shadow passes and saves `city-driving-shadow-tiles.json` with
timings, tile reuse counts, draw counts, and pixel comparisons at matched
camera poses. This setting uses the fitted shadow rendering mode.
