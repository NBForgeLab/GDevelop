const { writeFile } = require('node:fs/promises');
const { test, expect } = require('../editor.fixture');
const { analyzeProfile, formatReport } = require('../profile-analysis');
const { collectFrames, recordPreviewTrace } = require('../preview-trace');
const { compareDrivingRender } = require('../driving-comparison');
const { measureWorldShadowTiles } = require('../driving-shadow-tiles');
const {
  installDrivingShadowCacheProbe,
  staticScenery,
} = require('../driving-shadow-cache');

const projectFile = process.env.GDEVELOP_DRIVING_PROJECT || '';
test.use({ projectFile });
test.skip(
  !projectFile,
  'Set GDEVELOP_DRIVING_PROJECT to the saved project JSON.',
);

const readCar = (preview) =>
  preview.evaluate(() => {
    const scene = globalThis.playwrightSceneStack.getCurrentScene();
    const car = scene?.getObjects('Player')[0];
    if (!car) return null;
    const behavior = car.getBehavior('PhysicsCar3D');
    return {
      x: car.getX(),
      y: car.getY(),
      heading: car.getAngle(),
      rightInput: behavior.wasRightKeyPressed(),
      steerAngle: behavior.getSteerAngle(),
    };
  });

test('opens the city, drives and steers the car, and records preview performance', async ({
  editor,
}, testInfo) => {
  test.setTimeout(360_000);
  const { page } = editor;
  const menuTab = page.locator('button[data-type="layout"][data-scene="Menu"]');
  await expect(menuTab).toBeVisible({ timeout: 100_000 });
  const closeProjectManager = page.locator('#project-manager-drawer-close');
  if (await closeProjectManager.isVisible()) await closeProjectManager.click();
  await page.locator('#tab-start-page-button').click({ timeout: 60_000 });
  await page.locator('#settings').click({ timeout: 60_000 });
  const preferences = page.locator('#preferences-dialog');
  await preferences
    .getByPlaceholder('Search a setting, a command or a shortcut')
    .fill('Take a screenshot and record a video in previews');
  await preferences
    .locator('#preferences-setting-take-screenshot-on-preview label')
    .click();
  await expect
    .poll(() =>
      page.evaluate(
        () =>
          JSON.parse(localStorage.getItem('gd-preferences'))
            ?.takeScreenshotOnPreview,
      ),
    )
    .toBe(false);
  await preferences.getByRole('button', { name: 'Close', exact: true }).click();
  await menuTab.click();

  const [preview] = await Promise.all([
    page.context().waitForEvent('page', { timeout: 90_000 }),
    page.locator('#toolbar-preview-button').click(),
  ]);
  try {
    const canvas = preview.locator('canvas').first();
    await expect(canvas).toBeVisible({ timeout: 100_000 });
    await preview.waitForFunction(
      () => window.gdjs?.SceneStack?.prototype?.step,
    );
    // Observe the actual scene stack, restoring the original method on its next tick.
    await preview.evaluate(() => {
      const prototype = window.gdjs.SceneStack.prototype;
      const step = prototype.step;
      prototype.step = function (...args) {
        prototype.step = step;
        globalThis.playwrightSceneStack = this;
        return step.apply(this, args);
      };
    });
    await preview.waitForFunction(
      () =>
        globalThis.playwrightSceneStack?.getCurrentScene()?.getName() ===
        'Menu',
    );
    const startButton = await preview.evaluate(() => {
      const scene = globalThis.playwrightSceneStack.getCurrentScene();
      const button = scene.getObjects('Start')[0];
      return {
        x:
          button.getCenterXInScene() / scene.getGame().getGameResolutionWidth(),
        y:
          button.getCenterYInScene() /
          scene.getGame().getGameResolutionHeight(),
      };
    });
    const bounds = await canvas.boundingBox();
    await preview.mouse.click(
      bounds.x + startButton.x * bounds.width,
      bounds.y + startButton.y * bounds.height,
    );
    await preview.waitForFunction(
      () =>
        globalThis.playwrightSceneStack?.getCurrentScene()?.getName() ===
        'Game',
    );
    await preview.bringToFront();
    await collectFrames(preview, 60);
    const start = await readCar(preview);
    expect(start).not.toBeNull();

    const cdp = await preview.context().newCDPSession(preview);
    try {
      await cdp.send('Profiler.enable');
      await preview.keyboard.down('ArrowUp');
      let straight;
      let steering;
      try {
        await cdp.send('Profiler.start');
        await collectFrames(preview, 90);
        const { profile } = await cdp.send('Profiler.stop');
        const profilePath = testInfo.outputPath('city-driving.cpuprofile');
        const reportPath = testInfo.outputPath('city-driving-analysis.md');
        await writeFile(profilePath, JSON.stringify(profile));
        await writeFile(reportPath, formatReport(analyzeProfile(profile)));
        await testInfo.attach('Driving CPU profile', {
          path: profilePath,
          contentType: 'application/json',
        });
        await testInfo.attach('Driving CPU analysis', {
          path: reportPath,
          contentType: 'text/markdown',
        });
        straight = await readCar(preview);
        expect(
          Math.hypot(straight.x - start.x, straight.y - start.y),
        ).toBeGreaterThan(10);

        await preview.keyboard.down('ArrowRight');
        try {
          await expect
            .poll(async () => {
              const car = await readCar(preview);
              return car.rightInput && Math.abs(car.steerAngle) > 1;
            })
            .toBe(true);
          steering = await readCar(preview);
          let expectedShadowCache;
          if (process.env.GDEVELOP_DRIVING_SHADOW_TILES === '1') {
            expectedShadowCache = await measureWorldShadowTiles(
              preview,
              testInfo,
            );
          }
          if (process.env.GDEVELOP_DRIVING_COMPARE === '1') {
            await preview.evaluate(
              installDrivingShadowCacheProbe,
              staticScenery,
            );
            await preview.evaluate(() =>
              globalThis.playwrightDrivingShadowCache.setEnabled(false),
            );
          }
          await recordPreviewTrace(preview, cdp, testInfo, expectedShadowCache);
        } finally {
          await preview.keyboard.up('ArrowRight');
        }
      } finally {
        await preview.keyboard.up('ArrowUp');
      }
      const turned = await readCar(preview);
      const movementPath = testInfo.outputPath('city-driving-movement.json');
      await writeFile(
        movementPath,
        JSON.stringify({ start, straight, steering, turned }, null, 2),
      );
      await testInfo.attach('Car movement', {
        path: movementPath,
        contentType: 'application/json',
      });
      if (process.env.GDEVELOP_DRIVING_COMPARE === '1') {
        await compareDrivingRender(preview, testInfo);
      }
    } finally {
      await cdp.detach();
    }
  } finally {
    await preview.close();
  }
});
