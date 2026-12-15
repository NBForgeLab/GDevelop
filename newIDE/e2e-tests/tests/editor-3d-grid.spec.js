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
  const preview = page.locator('iframe[title="Game Preview"]').first();
  await expect(preview.contentFrame().locator('canvas').first()).toBeVisible({
    timeout: 60000,
  });
  const frame = await (await preview.elementHandle()).contentFrame();
  await frame.evaluate(() => {
    window.gdjs.callbacksInGameEditorPostStep.push((editor) => {
      const scene = editor.getCurrentScene();
      const world = scene?.getRenderer().getSceneView3D();
      if (!world) return;
      window.gridEditor = editor;
      const grid = editor.getEditorGrid();
      window.gridStatus = {
        visible: world.view.passes.some(
          (p) => p instanceof window.gdjs.WorldGrid3D
        ),
        snap: grid.isSnappingEnabledByDefault,
        snapped: grid.getSnappedX(19),
      };
    });
  });
  const status = () => frame.evaluate(() => window.gridStatus);
  await expect.poll(status).toMatchObject({ visible: true });
  const colors = () => frame.evaluate(() => {
    const editor = window.gridEditor;
    const gl = editor.getRuntimeGame().getRenderer().getPIXIRenderer().gl;
    editor.getCurrentScene().render({ spatialOnly: true });
    const pixels = new Uint8Array(128 * 128 * 4);
    gl.readPixels(Math.floor(gl.drawingBufferWidth / 2) - 64,
      Math.floor(gl.drawingBufferHeight / 2) - 64,
      128, 128, gl.RGBA, gl.UNSIGNED_BYTE, pixels);
    return new Set(new Uint32Array(pixels.buffer)).size;
  });
  expect(await colors()).toBeGreaterThan(2);
  const before = await status();
  await preview.screenshot({ path: testInfo.outputPath('grid.png') });
  const menu = page.getByRole('button', { name: 'Toggle/edit grid' });
  await menu.click();
  await page.getByText('Show grid', { exact: true }).click();
  await expect.poll(status).toEqual({ ...before, visible: false });
  expect(await colors()).toBe(1);
  await preview.screenshot({ path: testInfo.outputPath('hidden.png') });
  await expect(page.getByText('Show grid', { exact: true })).toBeVisible();
  await page.getByText('Setup grid', { exact: true }).click();
  const dialog = page.getByRole('dialog');
  await dialog.getByRole('checkbox', { name: 'World grid' }).check();
  await expect.poll(status).toEqual(before);
  await dialog.getByRole('button', { name: 'Cancel' }).click();
  await expect.poll(status).toEqual({ ...before, visible: false });
  expect(errors).toEqual([]);
});
