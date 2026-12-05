const path = require('node:path');
const { readFile, writeFile } = require('node:fs/promises');
const { test, expect } = require('../editor.fixture');
const { analyzeProfile, formatReport } = require('../profile-analysis');
const { collectFrames, recordPreviewTrace } = require('../preview-trace');

const startProject = async ({ page }) => {
  const createTab = page.locator('#home-create-tab');
  await expect(createTab).toBeVisible({ timeout: 75_000 });
  await expect(
    page.getByRole('heading', { name: 'Unable to open the project' })
  ).toBeHidden();
  await createTab.click();
  await page.locator('#home-create-project-button').click();
  return page.locator('#project-pre-creation-dialog');
};

const selectProjectStorage = async (editor, dialog) => {
  const storage = dialog.getByRole('combobox', {
    name: 'Where to store this project',
  });
  if (editor.projectDirectory) {
    await storage.selectOption({ label: 'Your computer' });
    const folder = dialog.getByPlaceholder('Choose a folder for the new game');
    await folder.fill(editor.projectDirectory);
    await folder.blur();
  } else {
    await storage.selectOption({ label: "Don't save this project now" });
  }
};

const createButton = (dialog) =>
  dialog.getByRole('button', { name: 'Create new game', exact: true });

const expectSceneEditor = async ({ page }, dialog) => {
  await expect(dialog).toBeHidden();
  await expect(
    page.locator('#scene-editor[data-active="true"] #objects-list')
  ).toBeVisible();
};

const createEmptyProject = async (editor, name) => {
  const dialog = await startProject(editor);
  await dialog.locator('#empty-project-tile').click();
  const portraitSize = dialog.getByRole('button', {
    name: 'Mobile portrait 720x1280',
  });
  await portraitSize.click();
  await expect(portraitSize).toHaveAttribute('aria-pressed', 'true');
  await dialog.getByRole('textbox', { name: 'Project name' }).fill(name);
  await selectProjectStorage(editor, dialog);
  await createButton(dialog).click();
  await expectSceneEditor(editor, dialog);
};

const addEventButton = (page) =>
  page.getByRole('button', { name: '+ Add a new event', exact: true });

const addConditionButton = (page) =>
  page.getByRole('button', { name: '+ Add condition', exact: true });

test('opens and cancels the new project dialog from the home page', async ({
  editor,
}) => {
  const dialog = await startProject(editor);
  await expect(dialog.locator('#empty-project-tile')).toBeVisible();
  await dialog.getByRole('button', { name: 'Cancel', exact: true }).click();
  await expect(dialog).toBeHidden();
  await expect(
    editor.page.locator('#home-create-project-button')
  ).toBeVisible();
});

test('creates an empty project with an editable scene', async ({ editor }) => {
  const name = 'Playwright Empty Game';
  await createEmptyProject(editor, name);
  await expect(
    editor.page.locator('#scene-editor[data-active="true"] canvas').first()
  ).toBeVisible();
  if (editor.projectDirectory) {
    // The editor adds the default scene after the initial project file is created.
    const projectPath = path.join(editor.projectDirectory, `${name}.json`);
    await editor.page.getByRole('button', { name: 'Save project' }).click();
    await expect(async () => {
      const project = JSON.parse(await readFile(projectPath, 'utf8'));
      expect(project.properties).toMatchObject({
        name,
        windowWidth: 720,
        windowHeight: 1280,
      });
      expect(project.layouts).toHaveLength(1);
    }).toPass({ timeout: 15_000 });
  }
});

test('adds a standard event and keeps it when switching editor tabs', async ({
  editor,
}) => {
  const { page } = editor;
  await createEmptyProject(editor, 'Playwright Events Game');
  const eventsTab = page.locator('button[data-type="layout-events"]');
  const sceneTab = page.locator('button[data-type="layout"]');
  await eventsTab.click();

  const addCondition = addConditionButton(page);
  const addAction = page.getByRole('button', {
    name: '+ Add action',
    exact: true,
  });
  await expect(addCondition).toHaveCount(0);
  await addEventButton(page).click();
  await expect(addCondition).toBeVisible();
  await expect(addAction).toBeVisible();

  await sceneTab.click();
  await expect(page.locator('#scene-editor[data-active="true"]')).toBeVisible();
  await eventsTab.click();
  await expect(eventsTab).toHaveAttribute('data-active', 'true');
  await expect(addCondition).toBeVisible();
  await expect(addAction).toBeVisible();
});

test('requires a project name and accepts custom dimensions on retry', async ({
  editor,
}) => {
  const name = 'Playwright Custom Game';
  const dialog = await startProject(editor);
  await dialog.locator('#empty-project-tile').click();

  const customSize = dialog.getByRole('button', { name: /Custom size/ });
  await customSize.click();
  await expect(customSize).toHaveAttribute('aria-pressed', 'true');
  const dimensions = customSize.getByRole('spinbutton');
  await expect(dimensions).toHaveCount(2);
  const width = dimensions.nth(0);
  const height = dimensions.nth(1);
  await width.fill('960');
  await height.fill('540');
  await height.blur();

  const projectName = dialog.getByRole('textbox', { name: 'Project name' });
  await projectName.fill('   ');
  await selectProjectStorage(editor, dialog);
  await createButton(dialog).click();
  await expect(
    dialog.getByText('Please enter a name for your project.', { exact: true })
  ).toBeVisible();
  await expect(width).toHaveValue('960');
  await expect(height).toHaveValue('540');

  await projectName.fill(name);
  await createButton(dialog).click();
  await expectSceneEditor(editor, dialog);
  if (editor.projectDirectory) {
    const project = JSON.parse(
      await readFile(path.join(editor.projectDirectory, `${name}.json`), 'utf8')
    );
    expect(project.properties).toMatchObject({
      name,
      windowWidth: 960,
      windowHeight: 540,
    });
  }
});

test('undoes and redoes adding an event', async ({ editor }) => {
  const { page } = editor;
  await createEmptyProject(editor, 'Playwright Event History');
  await page.locator('button[data-type="layout-events"]').click();

  const undo = page.locator('#toolbar-undo-events-button');
  const redo = page.locator('#toolbar-redo-events-button');
  const addCondition = addConditionButton(page);
  await expect(undo).toBeDisabled();
  await expect(redo).toBeDisabled();
  await expect(addCondition).toHaveCount(0);

  await addEventButton(page).click();
  await expect(addCondition).toHaveCount(1);
  await undo.click();
  await expect(addCondition).toHaveCount(0);
  await redo.click();
  await expect(addCondition).toHaveCount(1);
  await expect(redo).toBeDisabled();
});

test('keeps a text object edit when reopening its properties', async ({
  editor,
}) => {
  const { page } = editor;
  await createEmptyProject(editor, 'Playwright Text Object');
  const sceneObjects = page.locator(
    '#scene-editor[data-active="true"] #objects-list'
  );
  const textObject = sceneObjects.locator('[data-object-name="NewText"]');
  await expect(textObject).toHaveCount(0);
  await sceneObjects.getByRole('button', { name: 'Add object' }).click();

  const newObjectDialog = page.locator('#new-object-dialog');
  await newObjectDialog.locator('#new-object-from-scratch-tab').click();
  await newObjectDialog.getByPlaceholder('Search objects').fill('Text');
  await newObjectDialog.locator('#object-item-TextObject--Text').click();

  const objectEditor = page.locator('#object-editor-dialog');
  const initialText = objectEditor.locator('#text-object-initial-text');
  const text = 'Hello from Playwright';
  await initialText.fill(text);
  await initialText.blur();
  await objectEditor
    .getByRole('button', { name: 'Apply', exact: true })
    .click();
  await expect(objectEditor).toBeHidden();
  await expect(textObject).toBeVisible();

  await textObject.dblclick();
  await expect(initialText).toHaveValue(text);
});

test('profiles a running game preview and records its CPU profile', async ({
  editor,
}, testInfo) => {
  test.setTimeout(300_000);
  const { page } = editor;
  // Dashboard recording otherwise adds capture and video encoding to the profile.
  const settings = page.locator('#settings');
  await expect(settings).toBeVisible({ timeout: 75_000 });
  await settings.click({ timeout: 75_000 });
  const preferences = page.locator('#preferences-dialog');
  await preferences
    .getByPlaceholder('Search a setting, a command or a shortcut')
    .fill('Take a screenshot and record a video in previews');
  const automaticCapture = preferences
    .locator('#preferences-setting-take-screenshot-on-preview')
    .locator('label');
  await automaticCapture.click();
  await expect
    .poll(() =>
      page.evaluate(
        () =>
          JSON.parse(localStorage.getItem('gd-preferences'))
            ?.takeScreenshotOnPreview
      )
    )
    .toBe(false);
  await preferences.getByRole('button', { name: 'Close', exact: true }).click();
  await createEmptyProject(editor, 'Playwright Preview');

  const startPreview = async () => {
    if (editor.projectDirectory) {
      // The desktop split menu is native. Focus the editor and use its debugger shortcut.
      await page.locator('button[data-type="layout"]').click();
      await page.keyboard.press('F6');
    } else {
      await page.locator('#toolbar-preview-split-menu-button').click();
      await page
        .getByText('Start Preview and Debugger', { exact: true })
        .click();
    }
  };
  const [preview] = await Promise.all([
    page.context().waitForEvent('page', { timeout: 75_000 }),
    startPreview(),
  ]);

  try {
    await expect(preview.locator('canvas').first()).toBeVisible({
      timeout: 75_000,
    });
    const startProfiling = page.getByRole('button', {
      name: 'Start profiling',
    });
    const continueWithoutMembership = page
      .getByRole('dialog')
      .filter({
        has: page.getByRole('heading', { name: 'Debugger', exact: true }),
      })
      .getByRole('button', { name: 'Continue anyway' });
    await expect(
      continueWithoutMembership.or(startProfiling).first()
    ).toBeVisible({
      timeout: 30_000,
    });
    if (await continueWithoutMembership.isVisible()) {
      await continueWithoutMembership.click();
    }
    await startProfiling.click({ timeout: 30_000 });
    const stopProfiling = page.getByRole('button', { name: 'Stop profiling' });
    await expect(stopProfiling).toBeVisible();

    await preview.bringToFront();
    const cdp = await preview.context().newCDPSession(preview);
    try {
      await cdp.send('Profiler.enable');
      await cdp.send('Profiler.start');
      await collectFrames(preview, 90);
      const { profile } = await cdp.send('Profiler.stop');
      const profilePath = testInfo.outputPath('game-preview.cpuprofile');
      await writeFile(profilePath, JSON.stringify(profile));
      await testInfo.attach('Preview CPU profile', {
        path: profilePath,
        contentType: 'application/json',
      });
      const reportPath = testInfo.outputPath('game-preview-analysis.md');
      await writeFile(reportPath, formatReport(analyzeProfile(profile)));
      await testInfo.attach('Preview CPU analysis', {
        path: reportPath,
        contentType: 'text/markdown',
      });
      if (process.env.GDEVELOP_PREVIEW_TRACE === '1') {
        await recordPreviewTrace(preview, cdp, testInfo);
      }
    } finally {
      await cdp.detach();
    }

    await stopProfiling.click();
    const frames = page.getByText('Frames collected', { exact: true });
    await expect(frames.locator('..')).toHaveText(
      /Frames collected\s*[1-9]\d*/
    );
    await expect(
      page.getByText('Time spent in each section of a frame', { exact: true })
    ).toBeVisible();
  } finally {
    await preview.close();
  }
});
