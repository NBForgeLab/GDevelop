const {
  scene,
  tool,
  drag,
  handlePoint,
  selectedTransform,
  dropBox,
} = require('../project-gizmo');
const fs = require('node:fs');
const path = require('node:path');
const { cp, mkdir, readFile, writeFile } = require('node:fs/promises');
const { test: baseTest, expect } = require('../editor.fixture');

const SOURCE_PROJECT_FILE =
  process.env.GDEVELOP_3D_TEST_PROJECT ||
  'C:\\Users\\batah\\Documents\\GDevelop projects\\Test-Pixi-v8\\Test Pixi v8.json';

const test = baseTest.extend({
  projectFile: async ({}, use, testInfo) => {
    if (!SOURCE_PROJECT_FILE || !fs.existsSync(SOURCE_PROJECT_FILE)) {
      await use('');
      return;
    }
    const sourceDirectory = path.dirname(SOURCE_PROJECT_FILE);
    const copyDirectory = testInfo.outputPath('test-pixi-v8-copy');
    await mkdir(copyDirectory, { recursive: true });
    await cp(sourceDirectory, copyDirectory, { recursive: true });

    const copiedProjectFile = path.join(
      copyDirectory,
      path.basename(SOURCE_PROJECT_FILE)
    );
    const project = JSON.parse(await readFile(copiedProjectFile, 'utf8'));
    project.firstLayout = 'Untitled scene';
    require('../spatial-fixture').prepareSpatialFixture(project);
    // Use a reproducible non-uniform box regardless of edits to the local project.
    const model = project.layouts
      .find((scene) => scene.name === project.firstLayout)
      .instances.find(
        (instance) =>
          instance.persistentUuid === '83f88afe-52e8-43dc-b938-de0435381c01'
      );
    if (!model || model.name !== 'New3DModel')
      throw new Error('Missing gizmo fixture model');
    Object.assign(model, {
      x: 392,
      y: 298,
      z: 0,
      customSize: true,
      width: 21,
      height: 100,
      depth: 93,
      angle: 0,
      rotationX: 0,
      rotationY: 0,
    });
    await writeFile(copiedProjectFile, JSON.stringify(project, null, 2));
    await use(copiedProjectFile);
  },
});

test('verifies 3D gizmo interactions and prevents inflation in Test Pixi v8 project', async ({
  editor,
}) => {
  test.skip(
    !SOURCE_PROJECT_FILE || !fs.existsSync(SOURCE_PROJECT_FILE),
    `Test project not found at ${SOURCE_PROJECT_FILE}`
  );
  test.setTimeout(360_000);

  const { page } = editor;
  const pageErrors = [];
  page.on('pageerror', (error) => pageErrors.push(error.message));

  // Wait for Scene Editor and verify both test project objects exist.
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

  await expect(scene(page)).toBeVisible();
  // Select New3DModel from the Instances List panel.
  await page.locator('#toolbar-open-instances-list-panel-button').click();
  await page.getByRole('gridcell', { name: 'New3DModel', exact: true }).click();
  const selectTool = async (name) => {
    await tool(page, name).click();
    await expect(tool(page, name)).toHaveAttribute('aria-pressed', 'true');
  };
  await expect(tool(page, 'Move')).toHaveAttribute('aria-pressed', 'true');
  const initialState = await selectedTransform(page);
  expect(initialState).toEqual({
    x: 392,
    y: 298,
    z: 0,
    width: 21,
    height: 100,
    depth: 93,
    angle: 0,
    rotationX: 0,
    rotationY: 0,
  });

  // 1. Translate along X arrow: must move without inflating dimensions.
  await drag(page, 'x', { dx: 45, dy: 0 });
  const afterArrowX = await selectedTransform(page);
  expect(afterArrowX.width).toBe(21);
  expect(afterArrowX.height).toBe(100);
  expect(afterArrowX.depth).toBe(93);
  expect(afterArrowX.y).toBe(298);
  expect(afterArrowX.z).toBe(0);
  expect(Math.abs(afterArrowX.x - 392)).toBeGreaterThan(1);
  expect(Math.abs(afterArrowX.x - 392)).toBeLessThan(200);

  // 2. Translate via XY plane square: must move cleanly in X/Y without inflating dimensions.
  await drag(page, 'xy', {
    dx: -30,
    dy: -25,
  });
  const afterPlaneXY = await selectedTransform(page);
  expect(afterPlaneXY.width).toBe(21);
  expect(afterPlaneXY.height).toBe(100);
  expect(afterPlaneXY.depth).toBe(93);
  expect(afterPlaneXY.x).not.toBe(afterArrowX.x);
  expect(afterPlaneXY.y).not.toBe(afterArrowX.y);
  expect(afterPlaneXY.z).toBe(0);

  // 3. Translate via Z arrow.
  await drag(page, 'z', { dx: 0, dy: -45 });
  const afterArrowZ = await selectedTransform(page);
  expect(afterArrowZ.width).toBe(21);
  expect(afterArrowZ.height).toBe(100);
  expect(afterArrowZ.depth).toBe(93);
  expect(afterArrowZ.z).toBeGreaterThan(0);

  // Focus changes the projection even when the mouse is stationary.
  const xHandle = await handlePoint(page, 'x');
  await page.mouse.move(xHandle.x, xHandle.y);
  await expect(scene(page)).toHaveCSS('cursor', 'default');
  await page.keyboard.press('f');
  await expect(scene(page)).toHaveCSS('cursor', 'grab');

  // The model has an asymmetric origin. Scale about its pivot to keep the origin fixed.
  await tool(page, 'Gizmo settings').click();
  await page.getByRole('button', { name: 'Pivot', exact: true }).click();
  await page.keyboard.press('Escape');
  await selectTool('Scale');
  await drag(page, 'x', { dx: 45, dy: 0 });
  const afterScaleX = await selectedTransform(page);
  expect(afterScaleX.x).toBe(afterArrowZ.x);
  expect(afterScaleX.y).toBe(afterArrowZ.y);
  expect(afterScaleX.z).toBe(afterArrowZ.z);
  expect(afterScaleX.width).toBeGreaterThan(21);
  expect(afterScaleX.width).toBeLessThan(200);
  expect(afterScaleX.height).toBe(100);
  expect(afterScaleX.depth).toBe(93);

  await tool(page, 'Gizmo settings').click();
  await page.getByRole('button', { name: 'Center', exact: true }).click();
  await page.keyboard.press('Escape');
  await selectTool('Rotate');
  await drag(page, 'ring', { dx: 50, dy: 20 });
  const afterRotate = await selectedTransform(page);
  expect(afterRotate.angle).not.toBe(afterScaleX.angle);
  expect(afterRotate.width).toBe(afterScaleX.width);
  expect(afterRotate.height).toBe(100);
  expect(afterRotate.depth).toBe(93);

  await selectTool('Move');
  await drag(page, 'x', { dx: 35, dy: 0 });
  const afterMoveBack = await selectedTransform(page);
  expect(afterMoveBack.x).not.toBe(afterRotate.x);
  expect(afterMoveBack.width).toBe(afterRotate.width);
  expect(afterMoveBack.height).toBe(100);
  expect(afterMoveBack.depth).toBe(93);

  // 7. Undo reverts the last move cleanly.
  const undoButton = page.getByRole('button', {
    name: 'Undo the last changes',
  });
  await expect(undoButton).toBeEnabled();
  await undoButton.click();
  // Undo reconstructs the scene instances and clears the prior selection.
  await page.getByRole('gridcell', { name: 'New3DModel', exact: true }).click();
  expect(await selectedTransform(page)).toEqual(afterRotate);

  // 8. Add a new 3D Box object, drop an instance into the 3D scene, and verify move doesn't inflate it.
  await objectsList.locator('#add-new-object-button').click();
  await page.getByRole('tab', { name: 'New object from scratch' }).click();
  await page.getByRole('button', { name: /3D Box A box/ }).click();
  await page
    .getByRole('button', { name: 'Skip and create from scratch' })
    .click();
  await page.getByRole('button', { name: 'Apply', exact: true }).click();
  await dropBox(page);
  await expect(
    page
      .locator('#instance-properties-editor')
      .getByText('New3DBox', { exact: true })
  ).toBeVisible();
  const initialCubeState = await selectedTransform(page);
  await drag(page, 'x', { dx: 40, dy: 0 });
  const afterCubeMove = await selectedTransform(page);
  expect(afterCubeMove.width).toBe(initialCubeState.width);
  expect(afterCubeMove.height).toBe(initialCubeState.height);
  expect(afterCubeMove.depth).toBe(initialCubeState.depth);
  expect(Math.abs(afterCubeMove.x - initialCubeState.x)).toBeGreaterThan(1);
  expect(Math.abs(afterCubeMove.x - initialCubeState.x)).toBeLessThan(300);

  expect(pageErrors).toEqual([]);
});
