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

const readCanvasPixels = async (page, canvasLocator) => {
  const png = await canvasLocator.screenshot();
  return page.evaluate(async (pngBase64) => {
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
  }, png.toString('base64'));
};

const verifyNonBlankCanvas = async (page, canvas) => {
  // The canvas is mounted before Pixi renders its first frame. Check the
  // composited pixels, since the editor overlays its tools on the scene.
  await expect
    .poll(
      async () => {
        const stats = await readCanvasPixels(page, canvas);
        return {
          sized: stats.width > 100 && stats.height > 100,
          visible: stats.nonZeroAlpha > 0,
          multicolored: stats.distinctColorCount > 1,
        };
      },
      { message: 'Waiting for a non-blank scene frame' }
    )
    .toEqual({ sized: true, visible: true, multicolored: true });
};

// Preview runs in a separate page on the web and in the Game tab on desktop.
// Both surfaces must load the runtime, advance frames and render the fixture.
async function verifyPreview(editor, expectedEffects = []) {
  const { page } = editor;
  const errors = [];
  let popup;
  try {
    let preview;
    if (editor.projectDirectory) {
      await page.getByRole('button', { name: 'Game', exact: true }).click();
      await expect(
        page.getByRole('button', { name: 'Pause', exact: true })
      ).toBeEnabled({ timeout: 75000 });
      const iframe = page.locator('iframe[title="Play scene"]');
      await expect(iframe).toBeVisible();
      preview = await (await iframe.elementHandle()).contentFrame();
    } else {
      [popup] = await Promise.all([
        page.context().waitForEvent('page', { timeout: 75000 }),
        page.getByRole('button', { name: 'Preview', exact: true }).click(),
      ]);
      popup.on('pageerror', (error) => errors.push(error.message));
      preview = popup;
    }
    const canvas = preview.locator('canvas').first();
    await expect(canvas).toBeVisible({ timeout: 75000 });
    const runtime = await preview.evaluate(() => ({
      pixiVersion: window.PIXI?.VERSION,
      hasPixi3D: Boolean(window.PIXI3D?.View3D),
      hasThree: typeof window.THREE !== 'undefined',
    }));
    expect(runtime).toEqual({
      pixiVersion: expect.stringMatching(/^8\./),
      hasPixi3D: true,
      hasThree: false,
    });
    expect(await collectFrames(preview, 25)).toHaveLength(24);
    if (expectedEffects.length) {
      const effects = await preview.evaluate(() =>
        window.gdjs.projectData.layouts[0].environmentEffects.map(
          (effect) => effect.effectType
        )
      );
      expect(effects).toEqual(expect.arrayContaining(expectedEffects));
    }
    await verifyNonBlankCanvas(page, canvas);
    expect(errors).toEqual([]);
  } finally {
    if (popup) await popup.close();
  }
}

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

    const viewport = page.getByLabel('3D scene', { exact: true });
    await expect(viewport).toBeVisible();
    await expect(page.locator('iframe[title="Play scene"]')).toHaveCount(0);
    await verifyNonBlankCanvas(page, viewport);
    await verifyPreview(editor);
    expect(pageErrors).toEqual([]);
  }
);

testEffectsProject(
  'renders 2D sprite + 3D model with 3D AmbientLight, LinearFog, and Bloom in live Web Preview',
  async ({ editor }, testInfo) => {
    testEffectsProject.skip(
      !SOURCE_PROJECT_FILE || !fs.existsSync(SOURCE_PROJECT_FILE),
      `Test project not found at ${SOURCE_PROJECT_FILE}`
    );
    testEffectsProject.setTimeout(240_000);

    const { page } = editor;
    const pageErrors = [];
    page.on('pageerror', (error) => pageErrors.push(error.message));

    const objectsList = page.locator(
      '#scene-editor[data-active="true"] #objects-list'
    );
    await expect(objectsList).toBeVisible({ timeout: 75_000 });

    await verifyPreview(editor, [
      'Scene3D::AmbientLight',
      'Scene3D::LinearFog',
      'Scene3D::Bloom',
    ]);
    expect(pageErrors).toEqual([]);
  }
);
