const { test, expect } = require('../editor.fixture');
const { createEmptyProject } = require('../create-project');

test('3D world grid visibility and settings stay independent of snapping', async ({
  editor,
}, testInfo) => {
  test.setTimeout(240000);
  const { page } = editor;
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  page.on('console', (message) => {
    if (message.type() === 'error' && /shader|WebGL/i.test(message.text()))
      errors.push(message.text());
  });
  await createEmptyProject(editor, 'Grid test', '3D');
  const { scene, dropBox, selectedTransform } = require('../project-gizmo');
  const view = scene(page);
  await expect(view).toBeVisible();
  const button = (name) => page.getByRole('button', { name, exact: true });
  const select = async (label) => {
    const open = () => button('Toggle/edit grid').click();
    if (editor.inspectContextMenu) {
      expect(await editor.inspectContextMenu(open, label)).toContainEqual({
        label,
        enabled: true,
        visible: true,
      });
    } else {
      await open();
      await page.getByRole('menuitem', { name: label, exact: true }).click();
      if (label === 'Show grid') {
        await expect(
          page.getByRole('menuitem', { name: label, exact: true })
        ).toBeVisible();
        await page.keyboard.press('Escape');
      }
    }
  };
  // Camera frusta share the drawing surface with the grid.
  const icons = page.getByRole('checkbox', { name: 'Show camera icons' });
  if (!(await icons.isVisible())) await button('3D cameras').click();
  await icons.uncheck();
  await expect(page.locator('[data-scene-camera-id]')).toHaveCount(0);
  const colors = () =>
    view.evaluate((canvas) => {
      const pixels = canvas
        .getContext('2d')
        .getImageData(
          canvas.width / 2 - 64,
          canvas.height / 2 - 64,
          128,
          128
        ).data;
      return new Set(new Uint32Array(pixels.buffer)).size;
    });
  await expect.poll(colors).toBeGreaterThan(2);
  await view.screenshot({ path: testInfo.outputPath('grid.png') });
  await page.locator('#objects-list #add-new-object-button').click();
  await page.getByRole('tab', { name: 'New object from scratch' }).click();
  await page.getByRole('button', { name: /3D Box A box/ }).click();
  await button('Skip and create from scratch').click();
  await button('Apply').click();
  const dialog = page.getByRole('dialog');
  const snap = dialog.getByRole('checkbox', { name: 'Snap to grid' });
  const grid = dialog.getByRole('checkbox', { name: 'World grid' });
  const place = async () => {
    await dropBox(page, 47);
    const { x, y } = await selectedTransform(page);
    await button('Undo the last changes').click();
    await expect(page.locator('#instance-properties-editor')).toBeHidden();
    return { x, y };
  };
  await select('Setup grid');
  await snap.uncheck();
  await dialog.getByRole('button', { name: 'Apply' }).click();
  const free = await place();
  await select('Setup grid');
  await snap.check();
  await dialog.getByRole('button', { name: 'Apply' }).click();
  const snapped = await place();
  expect(snapped).not.toEqual(free);
  await select('Show grid');
  await expect.poll(colors).toBe(1);
  await view.screenshot({ path: testInfo.outputPath('hidden.png') });
  expect(await place()).toEqual(snapped);
  await select('Setup grid');
  await expect(snap).toBeChecked();
  await expect(grid).not.toBeChecked();
  await grid.check();
  await expect.poll(colors).toBeGreaterThan(2);
  await expect(snap).toBeChecked();
  await dialog.getByRole('button', { name: 'Cancel' }).click();
  await expect.poll(colors).toBe(1);
  expect(await place()).toEqual(snapped);
  expect(errors).toEqual([]);
});
