const fs = require('node:fs');
const path = require('node:path');
const { cp, mkdir, readFile, writeFile } = require('node:fs/promises');
const { test: baseTest, expect } = require('../editor.fixture');

const SOURCE_PROJECT_FILE = process.env.GDEVELOP_TEST_PROJECT || '';
const STANDALONE_EXTENSION_FILE = path.resolve(
  __dirname,
  '../../../Static3DBatching.json'
);

const STATIC_SCENERY_OBJECTS = [
  'LargeBuildingF',
  'LargeBuildingA',
  'RoadStraight',
  'RoadCrossroadPath',
  'RoadIntersectionPath',
  'RoadBend',
  'CommonTree',
  'RoadSlantCurve',
];

const test = baseTest.extend({
  projectFile: async ({}, use, testInfo) => {
    if (!SOURCE_PROJECT_FILE || !fs.existsSync(SOURCE_PROJECT_FILE)) {
      await use('');
      return;
    }
    const sourceDirectory = path.dirname(SOURCE_PROJECT_FILE);
    const copyDirectory = testInfo.outputPath(
      'standalone-batched-project-source'
    );
    await mkdir(copyDirectory, { recursive: true });
    await cp(sourceDirectory, copyDirectory, { recursive: true });

    const copiedProjectFile = path.join(
      copyDirectory,
      path.basename(SOURCE_PROJECT_FILE)
    );
    const project = JSON.parse(await readFile(copiedProjectFile, 'utf8'));
    const standaloneExtension = JSON.parse(
      await readFile(STANDALONE_EXTENSION_FILE, 'utf8')
    );

    if (!Array.isArray(project.eventsFunctionsExtensions)) {
      project.eventsFunctionsExtensions = [];
    }
    project.eventsFunctionsExtensions = project.eventsFunctionsExtensions.filter(
      (ext) =>
        ext.name !== standaloneExtension.name && ext.name !== 'OctahedralImpostor'
    );
    project.eventsFunctionsExtensions.push(standaloneExtension);

    // Open the 3D Game layout immediately in both editor and preview.
    project.firstLayout = 'Game';
    const gameLayoutIndex = project.layouts.findIndex(
      (layout) => layout.name === 'Game'
    );
    if (gameLayoutIndex > 0) {
      const [gameLayout] = project.layouts.splice(gameLayoutIndex, 1);
      project.layouts.unshift(gameLayout);
    }

    const gameLayout = project.layouts.find((layout) => layout.name === 'Game');
    if (!gameLayout) {
      throw new Error('Expected "Game" layout in test project');
    }

    for (const objectData of gameLayout.objects) {
      if (Array.isArray(objectData.behaviors)) {
        objectData.behaviors = objectData.behaviors.filter(
          (behavior) =>
            behavior.type !== 'OctahedralImpostor::OctahedralImpostor' &&
            behavior.type !== 'Scene3D::Static3DBatching'
        );
      }
    }

    for (const objectName of STATIC_SCENERY_OBJECTS) {
      const objectData = gameLayout.objects.find(
        (object) => object.name === objectName
      );
      if (!objectData) {
        throw new Error(`Expected object "${objectName}" in "Game" layout`);
      }
      if (!Array.isArray(objectData.behaviors)) {
        objectData.behaviors = [];
      }
      objectData.behaviors = objectData.behaviors.filter(
        (behavior) => behavior.type !== 'Scene3D::Static3DBatching'
      );
      if (
        !objectData.behaviors.some(
          (behavior) =>
            behavior.type === 'Static3DBatching::Static3DBatching'
        )
      ) {
        objectData.behaviors.push({
          name: 'Static3DBatching',
          type: 'Static3DBatching::Static3DBatching',
          Object3D: 'Object3D',
          BatchingMode: 'Batched',
        });
      }
    }

    if (!Array.isArray(gameLayout.behaviorsSharedData)) {
      gameLayout.behaviorsSharedData = [];
    }
    if (
      !gameLayout.behaviorsSharedData.some(
        (sharedData) => sharedData.name === 'Static3DBatching'
      )
    ) {
      gameLayout.behaviorsSharedData.push({
        name: 'Static3DBatching',
        type: 'Static3DBatching::Static3DBatching',
      });
    }

    await writeFile(copiedProjectFile, JSON.stringify(project, null, 2));
    await use(copiedProjectFile);
  },
});

const median = (values) => {
  const sorted = [...values].sort((a, b) => a - b);
  const middle = Math.floor(sorted.length / 2);
  return sorted.length % 2
    ? sorted[middle]
    : (sorted[middle - 1] + sorted[middle]) / 2;
};

test('imports standalone Static3DBatching.json, batches static 3D scenery, reduces draw calls, and preserves visuals and shadows', async ({
  editor,
}, testInfo) => {
  test.skip(
    !SOURCE_PROJECT_FILE || !fs.existsSync(SOURCE_PROJECT_FILE),
    'Set GDEVELOP_TEST_PROJECT to a 3D city project JSON to run this benchmark.'
  );
  test.setTimeout(540_000);
  const { page } = editor;

  const editorErrors = [];
  page.on('pageerror', (err) => editorErrors.push(err.message));

  const previewButton = page.locator('#toolbar-preview-button');
  await expect(
    page.locator('#scene-editor[data-active="true"] #objects-list')
  ).toBeVisible({ timeout: 150_000 });

  await expect(page.locator('.MuiDialog-root')).toHaveCount(0, {
    timeout: 60_000,
  });
  const projectManagerDrawer = page.locator('.MuiDrawer-modal[data-open="true"]');
  if (await projectManagerDrawer.isVisible()) {
    await expect
      .poll(
        async () => {
          if (!(await projectManagerDrawer.isVisible())) return true;
          await page.keyboard.press('Escape');
          if (await projectManagerDrawer.isVisible()) {
            const box = await projectManagerDrawer
              .locator('.MuiBackdrop-root')
              .boundingBox();
            if (box && box.width > 50 && box.height > 50) {
              await page.mouse.click(box.x + box.width - 20, box.y + 20);
            }
          }
          return !(await projectManagerDrawer.isVisible());
        },
        { timeout: 30_000, intervals: [500, 1000] }
      )
      .toBe(true);
  }

  // Switch away from the 3D scene-editor canvas so SwiftShader isn't saturated
  // by the embedded editor iframe while launching and measuring the preview.
  await page.locator('button[data-type="layout-events"]').click();
  await expect(previewButton).toBeEnabled({ timeout: 90_000 });

  const [preview] = await Promise.all([
    page.context().waitForEvent('page', { timeout: 90_000 }),
    previewButton.click(),
  ]);

  const previewPageErrors = [];
  const previewConsoleErrors = [];
  preview.on('pageerror', (err) => previewPageErrors.push(err.message));
  preview.on('console', (msg) => {
    if (msg.type() === 'error') {
      previewConsoleErrors.push(msg.text());
    }
  });

  try {
    await preview.bringToFront();
    await expect(preview.locator('canvas').first()).toBeVisible({
      timeout: 90_000,
    });

    await expect
      .poll(
        () =>
          preview.evaluate(() => {
            const proto = globalThis.gdjs?.SceneStack?.prototype;
            if (proto && !proto.__pwHooked) {
              const originalStep = proto.step;
              proto.step = function (...args) {
                globalThis.__playwrightSceneStack = this;
                return originalStep.apply(this, args);
              };
              proto.__pwHooked = true;
            }
            const stack = globalThis.__playwrightSceneStack;
            const scene = stack && stack.getCurrentScene();
            if (!scene || scene.getName() !== 'Game') return null;
            const stats =
              globalThis.gdjs._static3DBatchingExt?.getStatsForScene(scene);
            return stats && stats.batchedObjects > 0 ? stats : null;
          }),
        { timeout: 60_000 }
      )
      .not.toBeNull();

    const builtinStats = await preview.evaluate(() => {
      const scene = globalThis.__playwrightSceneStack.getCurrentScene();
      if (!globalThis.gdjs.Static3DBatchManager) return null;
      return globalThis.gdjs.Static3DBatchManager.getStatsForScene(scene);
    });
    expect(builtinStats).toBeNull();

    // Drive forward briefly to confirm 3D physics collisions still work on batched roads.
    const initialPose = await preview.evaluate(() => {
      const scene = globalThis.__playwrightSceneStack.getCurrentScene();
      const player = scene.getObjects('Player')[0];
      return {
        x: player.getX(),
        y: player.getY(),
        z: player.getZ(),
      };
    });

    await preview.bringToFront();
    await preview.locator('canvas').first().click({ position: { x: 10, y: 10 }, force: true });
    await preview.keyboard.down('ArrowUp');
    try {
      await expect
        .poll(
          async () => {
            const pose = await preview.evaluate(() => {
              const scene = globalThis.__playwrightSceneStack.getCurrentScene();
              const player = scene.getObjects('Player')[0];
              return {
                x: player.getX(),
                y: player.getY(),
                z: player.getZ(),
              };
            });
            return Math.hypot(pose.x - initialPose.x, pose.y - initialPose.y);
          },
          { timeout: 90_000, intervals: [1000] }
        )
        .toBeGreaterThan(4);
    } finally {
      await preview.keyboard.up('ArrowUp');
    }
    await preview.waitForTimeout(150);

    const drivenPose = await preview.evaluate(() => {
      const scene = globalThis.__playwrightSceneStack.getCurrentScene();
      const player = scene.getObjects('Player')[0];
      return {
        x: player.getX(),
        y: player.getY(),
        z: player.getZ(),
      };
    });

    const movedDistance = Math.hypot(
      drivenPose.x - initialPose.x,
      drivenPose.y - initialPose.y
    );

    const pass1 = await preview.evaluate(async () => {
      const scene = globalThis.__playwrightSceneStack.getCurrentScene();
      const game = scene.getGame();
      const gameRenderer = game.getRenderer();
      const three = gameRenderer.getThreeRenderer();
      const gl = three.getContext();
      const threeGroup = scene.getLayer('').getRenderer().getThreeGroup();
      const nextFrame = () =>
        new Promise((resolve) => requestAnimationFrame(resolve));

      gameRenderer.stopGameLoop();

      const countGroupMeshes = () => {
        let total = 0;
        let instanced = 0;
        let batched = 0;
        threeGroup.traverseVisible((obj) => {
          if (obj.isMesh) {
            total++;
            if (obj.isInstancedMesh) instanced++;
            if (obj.isBatchedMesh) batched++;
          }
        });
        return {
          rootChildren: threeGroup.children.length,
          visibleMeshes: total,
          instancedMeshes: instanced,
          batchedMeshes: batched,
        };
      };

      const measureDraw = async (frames = 10) => {
        for (let i = 0; i < 3; i++) {
          await nextFrame();
          scene.render();
        }
        const drawMsSamples = [];
        let drawCalls = 0;
        let triangles = 0;
        for (let i = 0; i < frames; i++) {
          await nextFrame();
          const start = performance.now();
          scene.render();
          drawMsSamples.push(performance.now() - start);
          drawCalls = three.info.render.calls;
          triangles = three.info.render.triangles;
        }
        return { drawMsSamples, drawCalls, triangles };
      };

      const capturePixels = () => {
        for (let i = 0; i < 16 && gl.getError() !== gl.NO_ERROR; i++) {}
        scene.render();
        const { drawingBufferWidth: width, drawingBufferHeight: height } = gl;
        const pixels = new Uint8Array(width * height * 4);
        const previousReadFramebuffer = gl.getParameter(
          gl.READ_FRAMEBUFFER_BINDING
        );
        gl.bindFramebuffer(gl.READ_FRAMEBUFFER, null);
        try {
          gl.readPixels(
            0,
            0,
            width,
            height,
            gl.RGBA,
            gl.UNSIGNED_BYTE,
            pixels
          );
        } finally {
          gl.bindFramebuffer(gl.READ_FRAMEBUFFER, previousReadFramebuffer);
        }
        const glError = gl.getError();
        if (glError !== gl.NO_ERROR) {
          throw new Error(`WebGL error during readPixels: ${glError}`);
        }
        return { width, height, pixels };
      };

      const batchedStats =
        globalThis.gdjs._static3DBatchingExt.getStatsForScene(scene);
      const batched = await measureDraw(10);
      const batchedCapture = capturePixels();

      globalThis.__pwStandaloneBenchHelpers = {
        measureDraw,
        capturePixels,
        countGroupMeshes,
        batchedCapture,
      };

      return {
        batchedStats,
        batched,
        batchedGroupCounts: countGroupMeshes(),
      };
    });

    const batchedScreenshotPath = testInfo.outputPath(
      'standalone-batched-city-preview.png'
    );
    await preview.screenshot({ path: batchedScreenshotPath });
    await testInfo.attach('Standalone batched city preview', {
      path: batchedScreenshotPath,
      contentType: 'image/png',
    });

    const pass2 = await preview.evaluate(
      async ({ sceneryObjectNames }) => {
        const scene = globalThis.__playwrightSceneStack.getCurrentScene();
        const {
          measureDraw,
          capturePixels,
          countGroupMeshes,
          batchedCapture,
        } = globalThis.__pwStandaloneBenchHelpers;

        const sceneryBehaviors = [];
        for (const name of sceneryObjectNames) {
          for (const obj of scene.getObjects(name)) {
            const behavior = obj.getBehavior('Static3DBatching');
            if (behavior) sceneryBehaviors.push(behavior);
          }
        }

        for (const behavior of sceneryBehaviors) {
          behavior.activate(false);
        }
        globalThis.gdjs._static3DBatchingExt.flushScene(scene);

        const baselineStats =
          globalThis.gdjs._static3DBatchingExt.getStatsForScene(scene);
        const baseline = await measureDraw(10);
        const baselineCapture = capturePixels();

        let differentPixels = 0;
        let overEightPixels = 0;
        let maxChannelDelta = 0;
        let sumAbsChannelDiff = 0;
        const totalPixels = batchedCapture.width * batchedCapture.height;
        for (let i = 0; i < batchedCapture.pixels.length; i += 4) {
          const dr = Math.abs(
            batchedCapture.pixels[i] - baselineCapture.pixels[i]
          );
          const dg = Math.abs(
            batchedCapture.pixels[i + 1] - baselineCapture.pixels[i + 1]
          );
          const db = Math.abs(
            batchedCapture.pixels[i + 2] - baselineCapture.pixels[i + 2]
          );
          sumAbsChannelDiff += dr + dg + db;
          const delta = Math.max(dr, dg, db);
          if (delta > 0) differentPixels++;
          if (delta > 8) overEightPixels++;
          if (delta > maxChannelDelta) maxChannelDelta = delta;
        }

        globalThis.__pwStandaloneBenchHelpers.baselineCapture = baselineCapture;

        return {
          sceneryBehaviorCount: sceneryBehaviors.length,
          baselineStats,
          baseline,
          baselineGroupCounts: countGroupMeshes(),
          pixelDiff: {
            width: batchedCapture.width,
            height: batchedCapture.height,
            totalPixels,
            differentPixels,
            overEightPixels,
            percentOverEight: (overEightPixels / totalPixels) * 100,
            meanAbsChannelDiff: sumAbsChannelDiff / (totalPixels * 3),
            maxChannelDelta,
          },
        };
      },
      { sceneryObjectNames: STATIC_SCENERY_OBJECTS }
    );

    const baselineScreenshotPath = testInfo.outputPath(
      'standalone-baseline-city-preview.png'
    );
    await preview.screenshot({ path: baselineScreenshotPath });
    await testInfo.attach('Standalone baseline city preview', {
      path: baselineScreenshotPath,
      contentType: 'image/png',
    });

    const pass3 = await preview.evaluate(
      async ({ sceneryObjectNames }) => {
        const scene = globalThis.__playwrightSceneStack.getCurrentScene();
        const three = scene.getGame().getRenderer().getThreeRenderer();
        const { capturePixels, baselineCapture } =
          globalThis.__pwStandaloneBenchHelpers;
        for (const name of sceneryObjectNames) {
          for (const obj of scene.getObjects(name)) {
            const behavior = obj.getBehavior('Static3DBatching');
            if (behavior) behavior.activate(true);
          }
        }
        globalThis.gdjs._static3DBatchingExt.flushScene(scene);
        scene.render();
        const reactivated = {
          drawCalls: three.info.render.calls,
          triangles: three.info.render.triangles,
          stats: globalThis.gdjs._static3DBatchingExt.getStatsForScene(scene),
        };

        // Switch all scenery to explicit Instanced mode and verify draw calls & pixel parity.
        for (const name of sceneryObjectNames) {
          for (const obj of scene.getObjects(name)) {
            const behavior = obj.getBehavior('Static3DBatching');
            if (behavior) {
              behavior._setBatchingMode('Instanced');
              globalThis.gdjs._static3DBatchingExt.registerBehavior(
                scene,
                obj,
                behavior
              );
            }
          }
        }
        globalThis.gdjs._static3DBatchingExt.flushScene(scene);
        scene.render();
        const instancedCapture = capturePixels();
        let instancedOverEight = 0;
        const totalPixels = instancedCapture.width * instancedCapture.height;
        for (let i = 0; i < instancedCapture.pixels.length; i += 4) {
          const delta = Math.max(
            Math.abs(instancedCapture.pixels[i] - baselineCapture.pixels[i]),
            Math.abs(
              instancedCapture.pixels[i + 1] - baselineCapture.pixels[i + 1]
            ),
            Math.abs(
              instancedCapture.pixels[i + 2] - baselineCapture.pixels[i + 2]
            )
          );
          if (delta > 8) instancedOverEight++;
        }
        const instancedStats =
          globalThis.gdjs._static3DBatchingExt.getStatsForScene(scene);
        const instancedDrawCalls = three.info.render.calls;

        // Exercise SyncTransform on a scenery object.
        const sampleBuilding = scene.getObjects('LargeBuildingA')[0];
        const origX = sampleBuilding.getX();
        sampleBuilding.setX(origX + 50);
        globalThis.gdjs._static3DBatchingExt.syncTransform(
          scene,
          sampleBuilding,
          sampleBuilding.getBehavior('Static3DBatching')
        );
        globalThis.gdjs._static3DBatchingExt.flushScene(scene);
        sampleBuilding.setX(origX);
        globalThis.gdjs._static3DBatchingExt.syncTransform(
          scene,
          sampleBuilding,
          sampleBuilding.getBehavior('Static3DBatching')
        );
        globalThis.gdjs._static3DBatchingExt.flushScene(scene);

        // Switch all scenery to explicit Batched mode and verify draw calls, triangles & pixel parity.
        for (const name of sceneryObjectNames) {
          for (const obj of scene.getObjects(name)) {
            const behavior = obj.getBehavior('Static3DBatching');
            if (behavior) {
              behavior._setBatchingMode('Batched');
              globalThis.gdjs._static3DBatchingExt.registerBehavior(
                scene,
                obj,
                behavior
              );
            }
          }
        }
        globalThis.gdjs._static3DBatchingExt.flushScene(scene);
        scene.render();
        const explicitBatchedCapture = capturePixels();
        let explicitBatchedOverEight = 0;
        for (let i = 0; i < explicitBatchedCapture.pixels.length; i += 4) {
          const delta = Math.max(
            Math.abs(
              explicitBatchedCapture.pixels[i] - baselineCapture.pixels[i]
            ),
            Math.abs(
              explicitBatchedCapture.pixels[i + 1] -
                baselineCapture.pixels[i + 1]
            ),
            Math.abs(
              explicitBatchedCapture.pixels[i + 2] -
                baselineCapture.pixels[i + 2]
            )
          );
          if (delta > 8) explicitBatchedOverEight++;
        }
        const explicitBatchedStats =
          globalThis.gdjs._static3DBatchingExt.getStatsForScene(scene);
        const explicitBatchedDrawCalls = three.info.render.calls;
        const explicitBatchedTriangles = three.info.render.triangles;

        delete globalThis.__pwStandaloneBenchHelpers;
        return {
          ...reactivated,
          instanced: {
            stats: instancedStats,
            drawCalls: instancedDrawCalls,
            percentOverEight: (instancedOverEight / totalPixels) * 100,
          },
          explicitBatched: {
            stats: explicitBatchedStats,
            drawCalls: explicitBatchedDrawCalls,
            triangles: explicitBatchedTriangles,
            percentOverEight: (explicitBatchedOverEight / totalPixels) * 100,
          },
        };
      },
      { sceneryObjectNames: STATIC_SCENERY_OBJECTS }
    );

    const report = {
      driving: {
        initialPose,
        drivenPose,
        movedDistance,
        zDelta: Math.abs(drivenPose.z - initialPose.z),
      },
      sceneryBehaviorCount: pass2.sceneryBehaviorCount,
      batchedStats: pass1.batchedStats,
      baselineStats: pass2.baselineStats,
      batchedGroupCounts: pass1.batchedGroupCounts,
      baselineGroupCounts: pass2.baselineGroupCounts,
      batched: {
        medianDrawMs: median(pass1.batched.drawMsSamples),
        drawCalls: pass1.batched.drawCalls,
        triangles: pass1.batched.triangles,
      },
      baseline: {
        medianDrawMs: median(pass2.baseline.drawMsSamples),
        drawCalls: pass2.baseline.drawCalls,
        triangles: pass2.baseline.triangles,
      },
      reactivated: pass3,
      pixelDiff: pass2.pixelDiff,
      errors: {
        editorErrors,
        previewPageErrors,
        previewConsoleErrors,
      },
    };

    const reportPath = testInfo.outputPath(
      'static-3d-batching-standalone-report.json'
    );
    await writeFile(reportPath, JSON.stringify(report, null, 2));
    await testInfo.attach('Standalone Static 3D batching report', {
      path: reportPath,
      contentType: 'application/json',
    });

    const relatedErrors = [
      ...editorErrors,
      ...previewPageErrors,
      ...previewConsoleErrors,
    ].filter((msg) => /Static3DBatching|_static3DBatchingExt/i.test(msg));
    expect(relatedErrors).toEqual([]);
    expect(previewPageErrors).toEqual([]);

    expect(report.driving.movedDistance).toBeGreaterThan(4);
    expect(report.driving.zDelta).toBeLessThan(100);
    expect(report.batchedStats.batchedObjects).toBeGreaterThanOrEqual(180);
    expect(
      report.batchedStats.instancedMeshes + report.batchedStats.batchedMeshes
    ).toBeGreaterThan(0);
    expect(report.batchedStats.batchedMeshParts).toBeGreaterThanOrEqual(700);
    expect(report.baselineStats.batchedObjects).toBe(0);
    expect(report.batched.drawCalls).toBeLessThanOrEqual(
      report.baseline.drawCalls - 500
    );
    expect(report.batchedGroupCounts.visibleMeshes).toBeLessThanOrEqual(
      report.baselineGroupCounts.visibleMeshes - 1500
    );
    expect(report.batched.triangles).toBeLessThanOrEqual(
      report.baseline.triangles * 1.1
    );
    expect(report.batched.triangles).toBeGreaterThanOrEqual(
      report.baseline.triangles * 0.9
    );
    expect(report.reactivated.stats.batchedObjects).toBeGreaterThanOrEqual(180);
    expect(report.reactivated.drawCalls).toBe(report.batched.drawCalls);
    expect(report.reactivated.instanced.stats.instancedMeshes).toBeGreaterThan(0);
    expect(report.reactivated.instanced.stats.batchedMeshes).toBe(0);
    expect(report.reactivated.instanced.drawCalls).toBeLessThanOrEqual(
      report.baseline.drawCalls - 500
    );
    expect(report.reactivated.instanced.percentOverEight).toBeLessThan(1.0);
    expect(
      report.reactivated.explicitBatched.stats.batchedMeshes
    ).toBeGreaterThan(0);
    expect(report.reactivated.explicitBatched.stats.instancedMeshes).toBe(0);
    expect(
      report.reactivated.explicitBatched.stats.batchedObjects
    ).toBeGreaterThanOrEqual(180);
    expect(report.reactivated.explicitBatched.drawCalls).toBeLessThanOrEqual(
      report.baseline.drawCalls - 500
    );
    expect(report.reactivated.explicitBatched.triangles).toBeLessThanOrEqual(
      report.baseline.triangles * 1.1
    );
    expect(report.reactivated.explicitBatched.triangles).toBeGreaterThanOrEqual(
      report.baseline.triangles * 0.9
    );
    expect(
      report.reactivated.explicitBatched.percentOverEight
    ).toBeLessThan(1.0);
    expect(report.pixelDiff.percentOverEight).toBeLessThan(1.0);
    expect(report.pixelDiff.meanAbsChannelDiff).toBeLessThan(1.5);
  } finally {
    await preview.close();
  }
});
