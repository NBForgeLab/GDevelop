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

## Scene editor and Game

Run `npx playwright test game-view.spec.js game-scenes.spec.js --project=electron`
to check live editing in a new 3D project and raycasting in the bundled Range
project. Use `--project=web` to exercise the browser launcher.

To run the additional Pixi Labs scenes, set `GDEVELOP_PIXI_LABS` to the
directory containing `Range/Range.json`, `Beacon/Beacon.json`,
`Metro/Metro.json`, `Prism/Prism.json` and `Forest/Forest.json`.
The tests check scene startup, effect inventories, runtime instance counts,
pause and single-step controls. They also save editor, playing and paused
screenshots in the test output for visual inspection.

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

