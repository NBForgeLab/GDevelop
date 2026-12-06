const fs = require('node:fs');
const path = require('node:path');
const { cp, mkdir, readFile, writeFile } = require('node:fs/promises');
const { test: baseTest, expect } = require('../editor.fixture');

const SOURCE_PROJECT_FILE = process.env.GDEVELOP_TEST_PROJECT || '';
const STATIC_EXTENSION_FILE = path.resolve(
  __dirname,
  '../../../Static3DBatching.json'
);
const IMPOSTOR_EXTENSION_FILE = path.resolve(
  __dirname,
  '../../../OctahedralImpostor.json'
);

const ROAD_OBJECTS = [
  'RoadStraight',
  'RoadCrossroadPath',
  'RoadIntersectionPath',
  'RoadBend',
  'RoadSlantCurve',
];

const IMPOSTOR_TARGET_OBJECTS = [
  'CommonTree',
  'LargeBuildingA',
  'LargeBuildingF',
];

const prepareCityProject = async ({
  outputDir,
  attachBatchingOnRoads,
}) => {
  const sourceDirectory = path.dirname(SOURCE_PROJECT_FILE);
  await mkdir(outputDir, { recursive: true });
  await cp(sourceDirectory, outputDir, { recursive: true });

  const copiedProjectFile = path.join(
    outputDir,
    path.basename(SOURCE_PROJECT_FILE)
  );
  const project = JSON.parse(await readFile(copiedProjectFile, 'utf8'));
  const impostorExtension = JSON.parse(
    await readFile(IMPOSTOR_EXTENSION_FILE, 'utf8')
  );

  if (!Array.isArray(project.eventsFunctionsExtensions)) {
    project.eventsFunctionsExtensions = [];
  }
  const extensionsToInject = [impostorExtension];
  if (attachBatchingOnRoads) {
    extensionsToInject.push(
      JSON.parse(await readFile(STATIC_EXTENSION_FILE, 'utf8'))
    );
  }
  for (const ext of extensionsToInject) {
    project.eventsFunctionsExtensions = project.eventsFunctionsExtensions.filter(
      (existing) => existing.name !== ext.name
    );
    project.eventsFunctionsExtensions.push(ext);
  }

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
          behavior.type !== 'Static3DBatching::Static3DBatching' &&
          behavior.type !== 'Scene3D::Static3DBatching'
      );
    }
  }
  if (!Array.isArray(gameLayout.behaviorsSharedData)) {
    gameLayout.behaviorsSharedData = [];
  }

  for (const objectName of IMPOSTOR_TARGET_OBJECTS) {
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
      (behavior) => behavior.type !== 'OctahedralImpostor::OctahedralImpostor'
    );
    objectData.behaviors.push({
      name: 'OctahedralImpostor',
      type: 'OctahedralImpostor::OctahedralImpostor',
      Object3D: 'Object3D',
      SwapDistance: 1200,
      Hysteresis: 100,
      GridSize: '8',
      AtlasResolution: '1024',
      ProjectionMode: 'Hemisphere',
      AlphaCutoff: 0.45,
      CastShadow: false,
    });
  }
  if (
    !gameLayout.behaviorsSharedData.some(
      (sharedData) => sharedData.name === 'OctahedralImpostor'
    )
  ) {
    gameLayout.behaviorsSharedData.push({
      name: 'OctahedralImpostor',
      type: 'OctahedralImpostor::OctahedralImpostor',
    });
  }

  if (attachBatchingOnRoads) {
    for (const objectName of ROAD_OBJECTS) {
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
        (behavior) => behavior.type !== 'Static3DBatching::Static3DBatching'
      );
      objectData.behaviors.push({
        name: 'Static3DBatching',
        type: 'Static3DBatching::Static3DBatching',
        Object3D: 'Object3D',
        BatchingMode: 'Batched',
      });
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
  }

  await writeFile(copiedProjectFile, JSON.stringify(project, null, 2));
  return copiedProjectFile;
};

const test = baseTest.extend({
  projectFile: async ({}, use, testInfo) => {
    if (!SOURCE_PROJECT_FILE || !fs.existsSync(SOURCE_PROJECT_FILE)) {
      await use('');
      return;
    }
    await use(
      await prepareCityProject({
        outputDir: testInfo.outputPath('impostor-project-source'),
        attachBatchingOnRoads: false,
      })
    );
  },
});

const coexistenceTest = baseTest.extend({
  projectFile: async ({}, use, testInfo) => {
    if (!SOURCE_PROJECT_FILE || !fs.existsSync(SOURCE_PROJECT_FILE)) {
      await use('');
      return;
    }
    await use(
      await prepareCityProject({
        outputDir: testInfo.outputPath('coexistence-project-source'),
        attachBatchingOnRoads: true,
      })
    );
  },
});

const median = (values) => {
  const sorted = [...values].sort((a, b) => a - b);
  const middle = Math.floor(sorted.length / 2);
  return sorted.length % 2
    ? sorted[middle]
    : (sorted[middle - 1] + sorted[middle]) / 2;
};

test('bakes octahedral impostor atlases, swaps distant scenery to reduce triangles and draw calls, and renders accurately with lighting and fog', async ({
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

  // Switch away from the 3D scene-editor canvas so SwiftShader isn't saturated.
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
              globalThis.gdjs._octahedralImpostorExt?.getStatsForScene(scene);
            return stats && stats.activeImpostors > 0 ? stats : null;
          }),
        { timeout: 60_000 }
      )
      .not.toBeNull();

    // Drive forward briefly to confirm physics and dynamic LOD update smoothly.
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
      const nextFrame = () =>
        new Promise((resolve) => requestAnimationFrame(resolve));

      gameRenderer.stopGameLoop();

      // Verify baked atlases are non-empty by reading center sample region from each RT.
      const atlases =
        globalThis.gdjs._octahedralImpostorExt.getAtlasesForScene(scene);
      const atlasChecks = atlases.map((atlas) => {
        const w = Math.min(256, atlas.albedoRT.width);
        const h = Math.min(256, atlas.albedoRT.height);
        const isHalf = atlas.albedoRT.texture.type === THREE.HalfFloatType;
        const buf = isHalf
          ? new Uint16Array(w * h * 4)
          : new Uint8Array(w * h * 4);
        three.readRenderTargetPixels(atlas.albedoRT, 0, 0, w, h, buf);
        let nonZeroAlphaPixels = 0;
        let maxVal = 0;
        for (let i = 0; i < buf.length; i += 4) {
          if (buf[i + 3] > 0) nonZeroAlphaPixels++;
          if (buf[i] > maxVal) maxVal = buf[i];
          if (buf[i + 1] > maxVal) maxVal = buf[i + 1];
          if (buf[i + 2] > maxVal) maxVal = buf[i + 2];
        }
        return {
          width: atlas.albedoRT.width,
          height: atlas.albedoRT.height,
          hasNormalAtlas: !!atlas.normalRT,
          sampledPixels: w * h,
          nonZeroAlphaPixels,
          maxVal,
        };
      });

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
        const prevRb = gl.getParameter(gl.READ_FRAMEBUFFER_BINDING);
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
          gl.bindFramebuffer(gl.READ_FRAMEBUFFER, prevRb);
        }
        return { width, height, pixels };
      };

      const impostorStats =
        globalThis.gdjs._octahedralImpostorExt.getStatsForScene(scene);
      const impostor = await measureDraw(10);
      const impostorCapture = capturePixels();

      globalThis.__pwImpostorBenchHelpers = {
        measureDraw,
        capturePixels,
        impostorCapture,
      };

      return {
        atlasChecks,
        impostorStats,
        impostor,
      };
    });

    const impostorScreenshotPath = testInfo.outputPath(
      'impostor-city-preview.png'
    );
    await preview.screenshot({ path: impostorScreenshotPath });
    await testInfo.attach('Impostor city preview', {
      path: impostorScreenshotPath,
      contentType: 'image/png',
    });

    const pass2 = await preview.evaluate(
      async ({ targetObjectNames }) => {
        const scene = globalThis.__playwrightSceneStack.getCurrentScene();
        const { measureDraw, capturePixels, impostorCapture } =
          globalThis.__pwImpostorBenchHelpers;

        const targetBehaviors = [];
        for (const name of targetObjectNames) {
          for (const obj of scene.getObjects(name)) {
            const behavior = obj.getBehavior('OctahedralImpostor');
            if (behavior) targetBehaviors.push(behavior);
          }
        }

        for (const behavior of targetBehaviors) {
          behavior.activate(false);
        }
        globalThis.gdjs._octahedralImpostorExt.updateScene(scene);

        const baselineStats =
          globalThis.gdjs._octahedralImpostorExt.getStatsForScene(scene);
        const visibleImpostorMeshesAfterDisable = scene
          .getLayer('')
          .getRenderer()
          .getThreeGroup()
          .children.filter((c) => c.isInstancedMesh && c.visible).length;
        const baseline = await measureDraw(10);
        const baselineCapture = capturePixels();

        let sumAbsChannelDiff = 0;
        let maxChannelDelta = 0;
        const totalPixels = impostorCapture.width * impostorCapture.height;
        for (let i = 0; i < impostorCapture.pixels.length; i += 4) {
          const dr = Math.abs(
            impostorCapture.pixels[i] - baselineCapture.pixels[i]
          );
          const dg = Math.abs(
            impostorCapture.pixels[i + 1] - baselineCapture.pixels[i + 1]
          );
          const db = Math.abs(
            impostorCapture.pixels[i + 2] - baselineCapture.pixels[i + 2]
          );
          sumAbsChannelDiff += dr + dg + db;
          const delta = Math.max(dr, dg, db);
          if (delta > maxChannelDelta) maxChannelDelta = delta;
        }

        return {
          targetBehaviorCount: targetBehaviors.length,
          baselineStats,
          visibleImpostorMeshesAfterDisable,
          baseline,
          pixelDiff: {
            width: impostorCapture.width,
            height: impostorCapture.height,
            totalPixels,
            meanAbsChannelDiff: sumAbsChannelDiff / (totalPixels * 3),
            maxChannelDelta,
          },
        };
      },
      { targetObjectNames: IMPOSTOR_TARGET_OBJECTS }
    );

    const baselineScreenshotPath = testInfo.outputPath(
      'impostor-baseline-city-preview.png'
    );
    await preview.screenshot({ path: baselineScreenshotPath });
    await testInfo.attach('Impostor baseline city preview', {
      path: baselineScreenshotPath,
      contentType: 'image/png',
    });

    // Reactivate, verify round-trip, and also exercise CastShadow = true on CommonTree.
    const pass3 = await preview.evaluate(
      ({ targetObjectNames }) => {
        const scene = globalThis.__playwrightSceneStack.getCurrentScene();
        const three = scene.getGame().getRenderer().getThreeRenderer();
        for (const name of targetObjectNames) {
          for (const obj of scene.getObjects(name)) {
            const behavior = obj.getBehavior('OctahedralImpostor');
            if (behavior) behavior.activate(true);
          }
        }
        globalThis.gdjs._octahedralImpostorExt.updateScene(scene);
        scene.render();
        const reactivated = {
          drawCalls: three.info.render.calls,
          triangles: three.info.render.triangles,
          stats: globalThis.gdjs._octahedralImpostorExt.getStatsForScene(scene),
        };

        // Bug #2 & SetSwapDistance & Bug #3 & FullSphere+CastShadow edge cases in real scene:
        // 1) Lower SwapDistance to 20000 -> all 127 become real objects (0 impostors).
        for (const name of targetObjectNames) {
          for (const obj of scene.getObjects(name)) {
            const behavior = obj.getBehavior('OctahedralImpostor');
            if (behavior) {
              behavior._setSwapDistance(20000);
              globalThis.gdjs._octahedralImpostorExt.updateSettings(
                scene,
                obj,
                behavior
              );
            }
          }
        }
        globalThis.gdjs._octahedralImpostorExt.updateScene(scene);
        const highSwapStats =
          globalThis.gdjs._octahedralImpostorExt.getStatsForScene(scene);

        // Restore 1200 -> distant scenery swaps back to impostors.
        for (const name of targetObjectNames) {
          for (const obj of scene.getObjects(name)) {
            const behavior = obj.getBehavior('OctahedralImpostor');
            if (behavior) {
              behavior._setSwapDistance(1200);
              globalThis.gdjs._octahedralImpostorExt.updateSettings(
                scene,
                obj,
                behavior
              );
            }
          }
        }
        globalThis.gdjs._octahedralImpostorExt.updateScene(scene);

        // 2) SyncTransform + hide/show round-trip on an active distant impostor.
        const manager = globalThis.gdjs._octahedralImpostorExt.getForScene(scene);
        let syncMatrixDelta = 0;
        let hideRestoreVisible = false;
        const distantTree = scene.getObjects('CommonTree').find((t) => {
          const entry = manager._entries.get(t);
          return entry && entry.isImpostor;
        });
        if (distantTree) {
          const treeBeh = distantTree.getBehavior('OctahedralImpostor');
          const entry = manager._entries.get(distantTree);
          const origCenterX = entry.center_F.x;
          const origX = distantTree.getX();
          distantTree.setX(origX + 500);
          globalThis.gdjs._octahedralImpostorExt.syncTransform(
            scene,
            distantTree,
            treeBeh
          );
          globalThis.gdjs._octahedralImpostorExt.updateScene(scene);
          syncMatrixDelta = Math.abs(entry.center_F.x - origCenterX);
          distantTree.setX(origX);
          globalThis.gdjs._octahedralImpostorExt.syncTransform(
            scene,
            distantTree,
            treeBeh
          );
          globalThis.gdjs._octahedralImpostorExt.updateScene(scene);

          // hide -> raise SwapDistance -> show (Bug #3 check).
          distantTree.hide(true);
          globalThis.gdjs._octahedralImpostorExt.updateScene(scene);
          treeBeh._setSwapDistance(20000);
          globalThis.gdjs._octahedralImpostorExt.updateSettings(
            scene,
            distantTree,
            treeBeh
          );
          globalThis.gdjs._octahedralImpostorExt.updateScene(scene);
          distantTree.hide(false);
          globalThis.gdjs._octahedralImpostorExt.updateScene(scene);
          const root = distantTree.get3DRendererObject();
          hideRestoreVisible = !!(root && root.parent && root.visible);
          treeBeh._setSwapDistance(1200);
          globalThis.gdjs._octahedralImpostorExt.updateSettings(
            scene,
            distantTree,
            treeBeh
          );
        }

        // 3) Test FullSphere + CastShadow = true on CommonTree at low swap distance.
        let treeShadowGroups = 0;
        for (const obj of scene.getObjects('CommonTree')) {
          const behavior = obj.getBehavior('OctahedralImpostor');
          if (behavior && behavior._behaviorData) {
            behavior._behaviorData.CastShadow = true;
            behavior._behaviorData.ProjectionMode = 'FullSphere';
            behavior._behaviorData.SwapDistance = 200;
            globalThis.gdjs._octahedralImpostorExt.updateSettings(
              scene,
              obj,
              behavior
            );
          }
        }
        globalThis.gdjs._octahedralImpostorExt.updateScene(scene);
        scene.render();
        const atlases =
          globalThis.gdjs._octahedralImpostorExt.getAtlasesForScene(scene);
        for (const atlas of atlases) {
          if (
            atlas.castShadow &&
            atlas.depthMaterial &&
            atlas.projectionMode === 'FullSphere'
          ) {
            treeShadowGroups++;
          }
        }

        delete globalThis.__pwImpostorBenchHelpers;
        return {
          reactivated,
          highSwapStats,
          syncMatrixDelta,
          hideRestoreVisible,
          shadowCastDrawCalls: three.info.render.calls,
          treeShadowGroups,
        };
      },
      { targetObjectNames: IMPOSTOR_TARGET_OBJECTS }
    );

    const report = {
      driving: {
        initialPose,
        drivenPose,
        movedDistance,
        zDelta: Math.abs(drivenPose.z - initialPose.z),
      },
      targetBehaviorCount: pass2.targetBehaviorCount,
      atlasChecks: pass1.atlasChecks,
      impostorStats: pass1.impostorStats,
      baselineStats: pass2.baselineStats,
      visibleImpostorMeshesAfterDisable:
        pass2.visibleImpostorMeshesAfterDisable,
      highSwapStats: pass3.highSwapStats,
      syncMatrixDelta: pass3.syncMatrixDelta,
      hideRestoreVisible: pass3.hideRestoreVisible,
      impostor: {
        medianDrawMs: median(pass1.impostor.drawMsSamples),
        drawCalls: pass1.impostor.drawCalls,
        triangles: pass1.impostor.triangles,
      },
      baseline: {
        medianDrawMs: median(pass2.baseline.drawMsSamples),
        drawCalls: pass2.baseline.drawCalls,
        triangles: pass2.baseline.triangles,
      },
      reactivated: pass3.reactivated,
      treeShadowGroups: pass3.treeShadowGroups,
      pixelDiff: pass2.pixelDiff,
      errors: {
        editorErrors,
        previewPageErrors,
        previewConsoleErrors,
      },
    };

    const reportPath = testInfo.outputPath('octahedral-impostor-report.json');
    await writeFile(reportPath, JSON.stringify(report, null, 2));
    await testInfo.attach('Octahedral impostor report', {
      path: reportPath,
      contentType: 'application/json',
    });

    const relatedEditorErrors = editorErrors.filter((msg) =>
      /OctahedralImpostor|_octahedralImpostorExt/i.test(msg)
    );
    expect(relatedEditorErrors).toEqual([]);
    expect(previewPageErrors).toEqual([]);
    expect(previewConsoleErrors).toEqual([]);

    expect(report.driving.movedDistance).toBeGreaterThan(4);
    expect(report.driving.zDelta).toBeLessThan(100);
    expect(report.impostorStats.bakedAtlases).toBe(3);
    expect(report.impostorStats.registeredObjects).toBeGreaterThanOrEqual(127);
    expect(report.impostorStats.activeImpostors).toBeGreaterThan(70);
    expect(report.impostorStats.activeRealObjects).toBeGreaterThan(0);

    for (const check of report.atlasChecks) {
      expect(check.nonZeroAlphaPixels).toBeGreaterThan(100);
      expect(check.maxVal).toBeGreaterThan(0);
      expect(check.hasNormalAtlas).toBe(true);
    }

    expect(report.baselineStats.activeImpostors).toBe(0);
    expect(report.visibleImpostorMeshesAfterDisable).toBe(0);
    expect(report.highSwapStats.activeImpostors).toBe(0);
    expect(report.highSwapStats.activeRealObjects).toBe(
      report.impostorStats.registeredObjects
    );
    expect(report.syncMatrixDelta).toBeGreaterThan(400);
    expect(report.hideRestoreVisible).toBe(true);
    expect(report.impostor.drawCalls).toBeLessThanOrEqual(
      report.baseline.drawCalls - 200
    );
    expect(report.impostor.triangles).toBeLessThanOrEqual(
      report.baseline.triangles - 150_000
    );
    expect(report.reactivated.stats.activeImpostors).toBeGreaterThan(70);
    expect(report.treeShadowGroups).toBeGreaterThanOrEqual(1);
    expect(report.pixelDiff.meanAbsChannelDiff).toBeLessThan(8.0);
  } finally {
    await preview.close();
  }
});

coexistenceTest(
  'runs Static3DBatching.json on roads together with OctahedralImpostor.json on distant scenery without conflicts',
  async ({ editor }, testInfo) => {
    coexistenceTest.skip(
      !SOURCE_PROJECT_FILE || !fs.existsSync(SOURCE_PROJECT_FILE),
      'Set GDEVELOP_TEST_PROJECT to a 3D city project JSON to run this benchmark.'
    );
    coexistenceTest.setTimeout(540_000);
    const { page } = editor;

    const editorErrors = [];
    const previewErrors = [];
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

    await page.locator('button[data-type="layout-events"]').click();
    await expect(previewButton).toBeEnabled({ timeout: 90_000 });

    const [preview] = await Promise.all([
      page.context().waitForEvent('page', { timeout: 90_000 }),
      previewButton.click(),
    ]);

    preview.on('pageerror', (err) => previewErrors.push(err.message));
    preview.on('console', (msg) => {
      if (msg.type() === 'error') previewErrors.push(msg.text());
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
              const scene = globalThis.__playwrightSceneStack?.getCurrentScene();
              if (!scene || scene.getName() !== 'Game') return null;
              const bStats =
                globalThis.gdjs._static3DBatchingExt?.getStatsForScene(scene);
              const iStats =
                globalThis.gdjs._octahedralImpostorExt?.getStatsForScene(scene);
              if (!bStats || !iStats) return null;
              return bStats.batchedObjects > 0 && iStats.activeImpostors > 0
                ? { bStats, iStats }
                : null;
            }),
          { timeout: 60_000 }
        )
        .not.toBeNull();

      const combined = await preview.evaluate(
        async ({ roadNames, impostorNames }) => {
          const scene = globalThis.__playwrightSceneStack.getCurrentScene();
          const three = scene.getGame().getRenderer().getThreeRenderer();
          scene.getGame().getRenderer().stopGameLoop();
          const nextFrame = () => new Promise((r) => requestAnimationFrame(r));

          for (let i = 0; i < 3; i++) {
            await nextFrame();
            scene.render();
          }
          const combinedCalls = three.info.render.calls;
          const combinedTriangles = three.info.render.triangles;
          const bStats =
            globalThis.gdjs._static3DBatchingExt.getStatsForScene(scene);
          const iStats =
            globalThis.gdjs._octahedralImpostorExt.getStatsForScene(scene);

          // Disable both to compare against full unoptimized baseline.
          for (const n of roadNames) {
            for (const o of scene.getObjects(n)) {
              o.getBehavior('Static3DBatching')?.activate(false);
            }
          }
          for (const n of impostorNames) {
            for (const o of scene.getObjects(n)) {
              o.getBehavior('OctahedralImpostor')?.activate(false);
            }
          }
          globalThis.gdjs._static3DBatchingExt.flushScene(scene);
          globalThis.gdjs._octahedralImpostorExt.updateScene(scene);
          for (let i = 0; i < 3; i++) {
            await nextFrame();
            scene.render();
          }
          return {
            combinedCalls,
            combinedTriangles,
            bStats,
            iStats,
            baselineCalls: three.info.render.calls,
            baselineTriangles: three.info.render.triangles,
          };
        },
        { roadNames: ROAD_OBJECTS, impostorNames: IMPOSTOR_TARGET_OBJECTS }
      );

      await writeFile(
        testInfo.outputPath('coexistence-report.json'),
        JSON.stringify({ combined, editorErrors, previewErrors }, null, 2)
      );

      const relatedEditorErrors = editorErrors.filter((msg) =>
        /Static3DBatching|OctahedralImpostor|_static3DBatchingExt|_octahedralImpostorExt/i.test(
          msg
        )
      );
      expect(relatedEditorErrors).toEqual([]);
      expect(previewErrors).toEqual([]);
      expect(combined.bStats.batchedObjects).toBeGreaterThanOrEqual(55);
      expect(combined.iStats.activeImpostors).toBeGreaterThan(70);
      expect(combined.combinedCalls).toBeLessThanOrEqual(
        combined.baselineCalls - 500
      );
      expect(combined.combinedTriangles).toBeLessThanOrEqual(
        combined.baselineTriangles - 150_000
      );
    } finally {
      await preview.close();
    }
  }
);
