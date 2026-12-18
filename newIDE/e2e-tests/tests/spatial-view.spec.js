const { test, expect } = require("../editor.fixture");
const { createEmptyProject } = require("../create-project");

test("preserves the editor view across reopen and bounds Pilot rotation", async ({
  editor,
}) => {
  const { page } = editor;
  page.setDefaultTimeout(15000);
  const view = page.getByLabel("3D scene", { exact: true });
  const button = (name) => page.getByRole("button", { name, exact: true });
  const tools = page.getByRole("group", { name: "3D tools" });
  const field = (key) => page.locator("#scene-camera-" + key);
  const openCameraPanel = async () => {
    await expect(view).toBeVisible();
    if (!(await field("selection").isVisible()))
      await button("3D cameras").click();
    await expect(field("selection")).toBeVisible();
  };
  const viewPose = async () => {
    const previous = await field("selection").inputValue();
    await button("From view").click();
    await expect(field("selection")).not.toHaveValue(previous);
    return Promise.all(
      ["x", "y", "z", "rx", "rz"].map((key) => field(key).inputValue()),
    );
  };

  await createEmptyProject(editor, "Spatial navigation", "3D");
  await openCameraPanel();
  const initial = await viewPose();
  const rect = await view.boundingBox();
  const x = rect.x + rect.width / 2,
    y = rect.y + rect.height / 2;
  await page.mouse.move(x, y);
  await page.mouse.wheel(0, -430);
  const zoomed = await viewPose();
  expect(zoomed[2]).not.toBe(initial[2]);

  await page.locator('button[data-type="layout"]').click({ button: "middle" });
  await expect(view).toHaveCount(0);
  await page.locator("#main-toolbar-project-manager-button").click();
  await page.getByText("Untitled scene", { exact: true }).first().click();
  await expect(view).toBeVisible();
  await page.keyboard.press("Escape");
  await openCameraPanel();
  expect(await viewPose()).toEqual(zoomed);

  const pilot = async () => {
    await button("Pilot").click();
    await expect(view).toBeFocused();
    await page.mouse.move(x, y);
    await page.mouse.down();
    await page.mouse.move(x + 40, y + 1100, { steps: 8 });
    await page.mouse.up();
  };
  await pilot();
  await page.keyboard.press("Escape");
  await expect(field("rx")).toHaveValue(zoomed[3]);
  await pilot();
  await tools.getByRole("button", { name: "Apply" }).click();
  await expect
    .poll(async () => Number(await field("rx").inputValue()))
    .toBe(180);
  await button("Undo the last changes").click();
  await expect(field("rx")).toHaveValue(zoomed[3]);
});
