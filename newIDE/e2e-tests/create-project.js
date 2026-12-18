const { expect } = require('./editor.fixture');

const startProject = async ({ page }) => {
  const createTab = page.locator('#home-create-tab');
  await expect(createTab).toBeVisible({ timeout: 75_000 });
  await expect(
    page.getByRole('heading', { name: 'Unable to open the project' })
  ).toBeHidden();
  await expect(page.locator('#home-create-project-button')).toBeVisible();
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
  await expect(page.getByLabel('3D scene', { exact: true })).toBeVisible();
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

module.exports = {
  startProject,
  selectProjectStorage,
  createButton,
  expectSceneEditor,
  createEmptyProject,
};
