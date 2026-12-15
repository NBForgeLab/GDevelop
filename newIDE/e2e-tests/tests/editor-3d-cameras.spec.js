const { test, expect } = require('../editor.fixture');
const { createEmptyProject } = require('../create-project');
const { readFile, writeFile } = require('node:fs/promises');
const path = require('node:path');

test('manage independent 3D cameras by ID and restore their lenses', async ({
  editor,
}, testInfo) => {
  test.setTimeout(480000);
  const name = 'Camera workflow';
  let page = editor.page;
  const button = (label) =>
    page.getByRole('button', { name: label, exact: true });
  const open = async () => {
    await expect(
      page
        .frameLocator('iframe[title="Game Preview"]')
        .first()
        .locator('canvas')
        .first()
    ).toBeVisible({ timeout: 75000 });
    if (!(await page.locator('#scene-camera-selection').isVisible()))
      await button('3D cameras').click();
    await expect(page.locator('#scene-camera-selection')).toBeVisible();
  };
  await createEmptyProject(editor, name, '3D');
  await open();
  const selection = () => page.locator('#scene-camera-selection');
  const start = () => page.locator('#scene-camera-start');
  const count = (n) => expect(selection().locator('option')).toHaveCount(n);
  const original = await start().inputValue();
  await button('Add camera').click();
  await count(2);
  const second = await selection().inputValue();
  expect(second).not.toBe(original);
  const edit = async (label, value) => {
    const field = page.getByLabel(label, { exact: true });
    await expect(field).toBeVisible();
    await field.fill(value);
    await field.press('Tab');
    await expect(field).toHaveValue(value);
  };
  await edit('Camera name', 'Survey');
  await edit('Vertical field of view (degrees)', '72');
  await edit('Position X', '23');
  await button('3D cameras').click();
  await expect(selection()).toBeHidden();
  await button('3D cameras').click();
  await expect(selection()).toHaveValue(second);
  await expect(start()).toHaveValue(original);
  const preview = page.locator('iframe[title="Game Preview"]').first();
  const frame = await (await preview.elementHandle()).contentFrame();
  await frame.evaluate(() => {
    window.gdjs.callbacksInGameEditorPostStep.push((editor) => {
      window.cameraEditor = editor;
    });
  });
  await button('Focus').click();
  await expect
    .poll(() =>
      frame.evaluate(
        () =>
          window.cameraEditor?._getEditorCamera().orbitCameraControl.target.x
      )
    )
    .toBe(23);
  await expect(start()).toHaveValue(original);
  await button('From view').click();
  await count(3);
  const third = await selection().inputValue();
  await start().selectOption(third);
  await selection().selectOption(second);
  await expect(
    page.getByLabel('Vertical field of view (degrees)', { exact: true })
  ).toHaveValue('72');
  const lock = page.getByRole('checkbox', {
    name: 'Lock camera in this editor',
  });
  await lock.check();
  await expect(button('Align to view')).toBeDisabled();
  await lock.uncheck();
  await button('Duplicate').click();
  await count(4);
  await edit('Camera name', 'Copy');
  await button('Delete camera').click();
  await button('Cancel deletion').click();
  await count(4);
  await button('Delete camera').click();
  await page.locator('#scene-camera-replacement').selectOption(second);
  await button('Replace and delete').click();
  await count(3);
  await page.keyboard.press('Control+z');
  await count(4);
  await page.keyboard.press('Control+y');
  await count(3);
  await expect(start()).toHaveValue(third);
  await page.screenshot({ path: testInfo.outputPath('camera-list.png') });
  const downloadProject = async () => {
    const Zip = require(
      require.resolve('adm-zip', {
        paths: [path.resolve(__dirname, '../../app')],
      })
    );
    await page.locator('#toolbar-save-button').click();
    const provider = page.getByText('Download a copy', { exact: true });
    await expect(provider).toBeVisible();
    await provider.click();
    const downloadButton = button('Download the compressed game and resources');
    await expect(downloadButton).toBeVisible();
    const downloading = page.waitForEvent('download');
    await downloadButton.click();
    const zip = new Zip(await (await downloading).path());
    return zip.readAsText('game.json');
  };
  if (!editor.projectDirectory) {
    const file = testInfo.outputPath('game.json');
    const contents = await downloadProject();
    await writeFile(file, contents);
    const saved = JSON.parse(contents).layouts[0];
    expect(saved.activeSceneCameraId).toBe(third);
    expect(
      saved.sceneCameras.find((c) => c.persistentUuid === second)
    ).toMatchObject({ name: 'Survey', fieldOfView: 72, x: 23 });
    page = await editor.reopen(file);
    await open();
    await count(3);
    await expect(start()).toHaveValue(third);
    const reopened = JSON.parse(await downloadProject()).layouts[0];
    expect(reopened.sceneCameras).toEqual(saved.sceneCameras);
    expect(reopened.layers).toEqual(saved.layers);
  } else {
    const file = path.join(editor.projectDirectory, name + '.json');
    const read = async () =>
      JSON.parse(await readFile(file, 'utf8')).layouts[0];
    await page.locator('#toolbar-save-button').click();
    await expect.poll(async () => (await read()).sceneCameras?.length).toBe(3);
    const saved = await read();
    expect(saved.activeSceneCameraId).toBe(third);
    expect(
      saved.sceneCameras.find((c) => c.persistentUuid === second)
    ).toMatchObject({ name: 'Survey', fieldOfView: 72, x: 23 });
    expect(saved.layers).toHaveLength(1);
    page = await editor.reopen(name + '.json');
    await open();
    await count(3);
    await expect(start()).toHaveValue(third);
    await selection().selectOption(second);
    await expect(page.getByLabel('Position X', { exact: true })).toHaveValue(
      '23'
    );
    await page.locator('#toolbar-save-button').click();
    await expect
      .poll(async () => (await read()).sceneCameras)
      .toEqual(saved.sceneCameras);
  }
});

test('pick a camera and drag the lens and move handles without changing the start', async ({
  editor,
}, testInfo) => {
  test.setTimeout(360000);
  const { page } = editor;
  const { projectHandleToViewport } = require('../project-gizmo');
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await createEmptyProject(editor, 'Camera handles', '3D');
  const preview = page.locator('iframe[title="Game Preview"]').first();
  await expect(preview.contentFrame().locator('canvas').first()).toBeVisible({
    timeout: 75000,
  });
  const frame = await (await preview.elementHandle()).contentFrame();
  await frame.evaluate(() => {
    window.gdjs.callbacksInGameEditorPostStep.push((editor) => {
      window.__testInGameEditor = editor;
    });
  });
  const selection = page.locator('#scene-camera-selection');
  const button = (name) => page.getByRole('button', { name, exact: true });
  if (!(await selection.isVisible())) await button('3D cameras').click();
  const start = page.locator('#scene-camera-start');
  const main = await start.inputValue();
  await button('Add camera').click();
  await expect(selection.locator('option')).toHaveCount(2);
  const id = await selection.inputValue();
  const field = (key) => page.locator('#scene-camera-' + key);
  await field('z').fill('0');
  await field('z').press('Tab');
  await button('Focus').click();
  const icon = frame.locator('[data-scene-camera-id="' + id + '"]');
  await expect(icon).toBeVisible();
  await selection.selectOption(main);
  await icon.click({ timeout: 15000 });
  await expect(selection).toHaveValue(id);
  const lens = frame.locator('[data-camera-lens]');
  await expect
    .poll(() =>
      frame.evaluate(() => {
        const editor = window.__testInGameEditor;
        return {
          settings: editor?._cameraHelperSettings,
          selected: editor?._cameraHelpers?.selectedId,
          scene: editor?.getCurrentScene()?.getName(),
          count: editor?.getSelectedObjects().length,
          icons: [...document.querySelectorAll('[data-scene-camera-id]')].map(
            (b) => [b.title, b.dataset.selected]
          ),
        };
      })
    )
    .toMatchObject({ selected: id, count: 0 });
  await expect(lens).toBeVisible();
  await page.screenshot({ path: testInfo.outputPath('handles.png') });
  const changeLens = async (cancel) => {
    const box = await lens.boundingBox();
    await page.mouse.move(box.x + 8, box.y + 8);
    await page.mouse.down();
    await page.mouse.move(box.x + 8, box.y - 32, { steps: 6 });
    await expect(lens).toHaveText('55.0°');
    await expect(field('fov')).toHaveValue('45');
    if (cancel) await page.keyboard.press('Escape');
    await page.mouse.up();
  };
  await changeLens(true);
  await expect(lens).toHaveText('45.0°');
  await changeLens(false);
  await expect(field('fov')).toHaveValue('55');
  await button('Undo the last changes').click();
  await expect(field('fov')).toHaveValue('45');
  const x = await field('x').inputValue();
  const y = await field('y').inputValue();
  const pos = await projectHandleToViewport(
    page,
    frame,
    [0.96, 0, 0],
    'camera'
  );
  await page.mouse.move(pos.x, pos.y);
  await page.mouse.down();
  await page.mouse.move(pos.x + 60, pos.y, { steps: 10 });
  await expect(field('x')).toHaveValue(x);
  await page.mouse.up();
  await expect
    .poll(async () => Number(await field('x').inputValue()))
    .toBeGreaterThan(Number(x));
  await expect(field('y')).toHaveValue(y);
  await button('Undo the last changes').click();
  await expect(field('x')).toHaveValue(x);
  await expect(frame.locator('#scale-button')).toBeHidden();
  await frame.locator('#rotate-button').click();
  await expect
    .poll(() =>
      frame.evaluate(() => window.__testInGameEditor._cameraHelpers.gizmo?.mode)
    )
    .toBe('rotate');
  const r = 0.95 / Math.sqrt(2);
  const from = await projectHandleToViewport(page, frame, [r, -r, 0], 'camera');
  const to = await projectHandleToViewport(page, frame, [-r, -r, 0], 'camera');
  await page.mouse.move(from.x, from.y);
  await page.mouse.down();
  await page.mouse.move(to.x, to.y, { steps: 12 });
  await page.mouse.up();
  await expect
    .poll(async () => Number(await field('rz').inputValue()))
    .toBeCloseTo(90, 0);
  await page.screenshot({ path: testInfo.outputPath('rotation.png') });
  await button('Undo the last changes').click();
  await expect(field('rz')).toHaveValue('0');
  await expect(start).toHaveValue(main);
  await page
    .getByRole('checkbox', { name: 'Lock camera in this editor' })
    .check();
  await expect(lens).toBeHidden();
  await page.getByRole('checkbox', { name: 'Show camera icons' }).uncheck();
  await expect(icon).toHaveCount(0);
  if (editor.projectDirectory) {
    await page.getByRole('checkbox', { name: 'Show camera icons' }).check();
    await page
      .getByRole('checkbox', { name: 'Lock camera in this editor' })
      .uncheck();
    await expect(lens).toBeVisible();
    await changeLens(false);
    await expect(field('fov')).toHaveValue('55');
    await page.locator('#toolbar-save-button').click();
    const file = path.join(editor.projectDirectory, 'Camera handles.json');
    await expect
      .poll(
        async () =>
          JSON.parse(await readFile(file, 'utf8')).layouts[0].sceneCameras.find(
            (c) => c.persistentUuid === id
          )?.fieldOfView
      )
      .toBe(55);
    const reopened = await editor.reopen('Camera handles.json');
    await expect(
      reopened
        .frameLocator('iframe[title="Game Preview"]')
        .first()
        .locator('canvas')
        .first()
    ).toBeVisible({ timeout: 75000 });
    const after = reopened.locator('#scene-camera-selection');
    if (!(await after.isVisible()))
      await reopened
        .getByRole('button', { name: '3D cameras', exact: true })
        .click();
    await after.selectOption(id);
    await expect(reopened.locator('#scene-camera-fov')).toHaveValue('55');
    await expect(reopened.locator('#scene-camera-start')).toHaveValue(main);
  }
  expect(errors).toEqual([]);
});

test('look through is read only and pilot applies a single camera gesture', async ({
  editor,
}, testInfo) => {
  test.setTimeout(300000);
  const { page } = editor;
  await createEmptyProject(editor, 'Camera navigation', '3D');
  const iframe = page.locator('iframe[title="Game Preview"]').first();
  await expect(iframe.contentFrame().locator('canvas').first()).toBeVisible({
    timeout: 75000,
  });
  const frame = await (await iframe.elementHandle()).contentFrame();
  const button = (name) => page.getByRole('button', { name, exact: true });
  const field = (key) => page.locator('#scene-camera-' + key);
  if (!(await field('selection').isVisible()))
    await button('3D cameras').click();
  const start = await field('start').inputValue();
  await button('Add camera').click();
  await expect(field('selection')).not.toHaveValue(start);
  const id = await field('selection').inputValue();
  const z = await field('z').inputValue();
  const overlay = frame.locator('[data-camera-navigation]');
  const inside = (name) => frame.getByRole('button', { name, exact: true });
  const edit = async (mode) => {
    await button(mode).click();
    await expect(overlay).toBeVisible();
    await expect(overlay).toBeFocused();
    await expect(frame.locator('[data-scene-camera-id]')).toHaveCount(0);
  };
  await edit('Look through');
  await page.keyboard.down('w');
  await page.waitForTimeout(180);
  await page.keyboard.up('w');
  await page.screenshot({ path: testInfo.outputPath('through.png') });
  await inside('Exit').click();
  await expect(overlay).toHaveCount(0);
  await expect(field('z')).toHaveValue(z);
  const move = async () => {
    await edit('Pilot');
    await page.keyboard.down('w');
    await page.waitForTimeout(320);
    await page.keyboard.up('w');
    const rect = await overlay.boundingBox();
    const cx = rect.x + rect.width / 2,
      cy = rect.y + rect.height / 2;
    await page.mouse.move(cx, cy);
    await page.mouse.down();
    await page.mouse.move(cx + 40, cy + 20, { steps: 8 });
    await page.mouse.up();
    await expect(field('z')).toHaveValue(z);
  };
  await move();
  await page.keyboard.press('Escape');
  await expect(overlay).toHaveCount(0);
  await expect(field('z')).toHaveValue(z);
  await move();
  await page.screenshot({ path: testInfo.outputPath('pilot.png') });
  await inside('Apply').click();
  await expect(overlay).toHaveCount(0);
  await expect
    .poll(async () => Number(await field('z').inputValue()))
    .toBeLessThan(Number(z));
  await expect
    .poll(async () => Number(await field('rz').inputValue()))
    .toBeCloseTo(8, 1);
  await expect(field('start')).toHaveValue(start);
  await expect(field('selection')).toHaveValue(id);
  await button('Undo the last changes').click();
  await expect(field('z')).toHaveValue(z);
  await expect(field('rz')).toHaveValue('0');
  await edit('Pilot');
  await field('x').focus();
  await expect(overlay).toHaveCount(0);
  await page.keyboard.press('w');
  await expect(field('z')).toHaveValue(z);
  await page
    .getByRole('checkbox', { name: 'Lock camera in this editor' })
    .check();
  await expect(button('Pilot')).toBeDisabled();
  await edit('Look through');
  await inside('Exit').click();
  await expect(field('start')).toHaveValue(start);
});
