const fs = require('node:fs');
const path = require('node:path');
const { cp, mkdir, readFile, writeFile } = require('node:fs/promises');
const { test: baseTest, expect } = require('../editor.fixture');
const { collectFrames } = require('../preview-trace');

const SOURCE_PROJECT_FILE =
  process.env.GDEVELOP_3D_TEST_PROJECT ||
  'C:\\Users\\batah\\Documents\\GDevelop projects\\Test-Pixi-v8\\Test Pixi v8.json';

const makeCopiedFixture = (customizeProject) =>
  baseTest.extend({
    projectFile: async ({}, use, testInfo) => {
      if (!SOURCE_PROJECT_FILE || !fs.existsSync(SOURCE_PROJECT_FILE)) {
        await use('');
        return;
      }
      const sourceDirectory = path.dirname(SOURCE_PROJECT_FILE);
      const copyDirectory = testInfo.outputPath('test-pixi-v8-preview-copy');
      await mkdir(copyDirectory, { recursive: true });
      await cp(sourceDirectory, copyDirectory, { recursive: true });

      const copiedProjectFile = path.join(
        copyDirectory,
        path.basename(SOURCE_PROJECT_FILE)
      );
      const project = JSON.parse(await readFile(copiedProjectFile, 'utf8'));
      project.firstLayout = 'Untitled scene';
      require('../spatial-fixture').prepareSpatialFixture(project);
      if (customizeProject) {
        customizeProject(project);
      }
      await writeFile(copiedProjectFile, JSON.stringify(project, null, 2));
      await use(copiedProjectFile);
    },
  });

const testExactProject = makeCopiedFixture();

const testEffectsProject = makeCopiedFixture((project) => {
  const layout = project.layouts && project.layouts[0];
  if (!layout || !Array.isArray(layout.layers) || layout.layers.length === 0) {
    return;
  }
  const baseLayer = layout.layers[0];
  baseLayer.renderingType = '3d';
  baseLayer.effects = [];
  layout.environmentEffects = [
    {
      name: 'AmbientLight',
      effectType: 'Scene3D::AmbientLight',
      doubleParameters: { intensity: 0.7 },
      stringParameters: { color: '255;255;255' },
      booleanParameters: {},
    },
    {
      name: 'LinearFog',
      effectType: 'Scene3D::LinearFog',
      doubleParameters: { distanceMin: 400, distanceMax: 2500 },
      stringParameters: { color: '49;208;214' },
      booleanParameters: {},
    },
    {
      name: 'Bloom',
      effectType: 'Scene3D::Bloom',
      doubleParameters: { strength: 0.35, radius: 0.4, threshold: 0.85 },
      stringParameters: {},
      booleanParameters: {},
    },
  ];
});

const verifyNonBlankCanvasPng = async (page, pngBuffer) => {
  const base64 = pngBuffer.toString('base64');
  const stats = await page.evaluate(async (pngBase64) => {
    const img = new Image();
    img.src = `data:image/png;base64,${pngBase64}`;
    await new Promise((resolve, reject) => {
      img.onload = resolve;
      img.onerror = reject;
    });
    const canvas = document.createElement('canvas');
    canvas.width = img.width;
    canvas.height = img.height;
    const ctx = canvas.getContext('2d');
    ctx.drawImage(img, 0, 0);
    const data = ctx.getImageData(0, 0, img.width, img.height).data;
    const distinctColors = new Set();
    let nonZeroAlpha = 0;
    const step = 16;
    for (let i = 0; i < data.length; i += 4 * step) {
      if (data[i + 3] > 0) nonZeroAlpha++;
      distinctColors.add(`${data[i]},${data[i + 1]},${data[i + 2]}`);
    }
    return {
      width: img.width,
      height: img.height,
      nonZeroAlpha,
      distinctColorCount: distinctColors.size,
    };
  }, base64);

  expect(stats.width).toBeGreaterThan(100);
  expect(stats.height).toBeGreaterThan(100);
  expect(stats.nonZeroAlpha).toBeGreaterThan(0);
  expect(stats.distinctColorCount).toBeGreaterThan(1);
};

testExactProject(
  'opens Test Pixi v8 in editor and runs live WebGL Preview on Pixi v8 + @pixi/3d',
  async ({ editor }, testInfo) => {
    testExactProject.skip(
      !SOURCE_PROJECT_FILE || !fs.existsSync(SOURCE_PROJECT_FILE),
      `Test project not found at ${SOURCE_PROJECT_FILE}`
    );
    testExactProject.setTimeout(240_000);

    const { page } = editor;
    const pageErrors = [];
    page.on('pageerror', (error) => pageErrors.push(error.message));

    const objectsList = page.locator(
      '#scene-editor[data-active="true"] #objects-list'
    );
    await expect(objectsList).toBeVisible({ timeout: 75_000 });
    await expect(
      objectsList.locator('[data-object-name="_2d_sprite_object"]')
    ).toBeVisible({ timeout: 30_000 });
    await expect(
      objectsList.locator('[data-object-name="New3DModel"]')
    ).toBeVisible({ timeout: 30_000 });

    // Confirm embedded 3D editor iframe renders non-blank scene.
    const iframeLocator = page.locator('iframe[title="Game Preview"]').first();
    await expect(iframeLocator).toBeVisible({ timeout: 75_000 });
    const iframeHandle = await iframeLocator.elementHandle();
    const frame = iframeHandle ? await iframeHandle.contentFrame() : null;
    if (!frame) throw new Error('Expected embedded 3D editor frame.');
    await frame.waitForFunction(
      () => Boolean(window.PIXI && window.PIXI3D && document.querySelector('canvas')),
      null,
      { timeout: 75_000 }
    );

    const editorEnv = await frame.evaluate(() => ({
      pixiVersion: window.PIXI.VERSION,
      hasPixi3D: Boolean(window.PIXI3D && window.PIXI3D.View3D && window.PIXI3D.Model3D),
      hasThree: typeof window.THREE !== 'undefined',
    }));
    expect(editorEnv.pixiVersion.startsWith('8.')).toBe(true);
    expect(editorEnv.hasPixi3D).toBe(true);
    expect(editorEnv.hasThree).toBe(false);

    // Electron launches an OS preview window that Playwright's browser context doesn't own;
    // verify embedded 3D editor cleanly in Electron and full Preview popup in Web.
    if (testInfo.project.name === 'electron') {
      const editorCanvasPng = await iframeLocator.screenshot();
      await verifyNonBlankCanvasPng(page, editorCanvasPng);
      expect(pageErrors).toEqual([]);
      return;
    }

    const previewErrors = [];
    const [preview] = await Promise.all([
      page.context().waitForEvent('page', { timeout: 75_000 }),
      page.getByRole('button', { name: 'Preview', exact: true }).click(),
    ]);
    preview.on('pageerror', (error) => previewErrors.push(error.message));

    try {
      const previewCanvas = preview.locator('canvas').first();
      await expect(previewCanvas).toBeVisible({ timeout: 75_000 });

      const previewEnv = await preview.evaluate(() => ({
        pixiVersion: window.PIXI && window.PIXI.VERSION,
        hasPixi3D: Boolean(window.PIXI3D && window.PIXI3D.View3D),
        hasThree: typeof window.THREE !== 'undefined',
      }));
      expect(previewEnv.pixiVersion && previewEnv.pixiVersion.startsWith('8.')).toBe(
        true
      );
      expect(previewEnv.hasPixi3D).toBe(true);
      expect(previewEnv.hasThree).toBe(false);

      const frameIntervals = await collectFrames(preview, 25);
      expect(frameIntervals.length).toBe(24);

      const previewPng = await previewCanvas.screenshot();
      await verifyNonBlankCanvasPng(page, previewPng);
      expect(previewErrors).toEqual([]);
    } finally {
      await preview.close();
    }

    expect(pageErrors).toEqual([]);
  }
);

testEffectsProject(
  'renders 2D sprite + 3D model with 3D AmbientLight, LinearFog, and Bloom in live Web Preview',
  async ({ editor }, testInfo) => {
    testEffectsProject.skip(
      testInfo.project.name === 'electron' ||
        !SOURCE_PROJECT_FILE ||
        !fs.existsSync(SOURCE_PROJECT_FILE),
      'Web preview test skipped when project file is absent or running in Electron.'
    );
    testEffectsProject.setTimeout(240_000);

    const { page } = editor;
    const pageErrors = [];
    page.on('pageerror', (error) => pageErrors.push(error.message));

    const objectsList = page.locator(
      '#scene-editor[data-active="true"] #objects-list'
    );
    await expect(objectsList).toBeVisible({ timeout: 75_000 });

    const previewErrors = [];
    const [preview] = await Promise.all([
      page.context().waitForEvent('page', { timeout: 75_000 }),
      page.getByRole('button', { name: 'Preview', exact: true }).click(),
    ]);
    preview.on('pageerror', (error) => previewErrors.push(error.message));

    try {
      const previewCanvas = preview.locator('canvas').first();
      await expect(previewCanvas).toBeVisible({ timeout: 75_000 });
      await collectFrames(preview, 25);

      const previewPng = await previewCanvas.screenshot();
      await verifyNonBlankCanvasPng(page, previewPng);
      expect(previewErrors).toEqual([]);
    } finally {
      await preview.close();
    }

    expect(pageErrors).toEqual([]);
  }
);
