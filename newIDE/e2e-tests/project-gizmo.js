const { expect } = require('@playwright/test');

const scene = (page) => page.getByLabel('3D scene', { exact: true });
const tool = (page, name) =>
  page
    .getByRole('group', { name: '3D tools' })
    .getByRole('button', { name, exact: true });

// In the default orbit view, Focus centers the selection. Handles keep
// their screen size as the view zooms. Aim away from axis intersections.
async function handlePoint(page, handle) {
  const view = scene(page);
  const rect = await view.boundingBox();
  const radius = Math.min(100, Math.min(rect.width, rect.height) * 0.32);
  const diagonal = 0.9 * radius * Math.SQRT1_2;
  const pitch = Math.sin(0.72);
  const offsets = {
    x: [68, 27],
    z: [0, -60],
    xy: [
      0.32 * radius * (Math.cos(0.55) - Math.sin(0.55)),
      0.32 * radius * pitch * (Math.sin(0.55) + Math.cos(0.55)),
    ],
    ring: [diagonal, diagonal * pitch],
    quarter: [-diagonal, diagonal * pitch],
  };
  const [dx, dy] = offsets[handle];
  return { x: rect.x + rect.width / 2 + dx, y: rect.y + rect.height / 2 + dy };
}
async function beginDrag(page, handle) {
  const start = await handlePoint(page, handle);
  await page.mouse.move(start.x, start.y);
  await expect(scene(page)).toHaveCSS('cursor', 'grab');
  await page.mouse.down();
  return start;
}
async function drag(page, handle, { dx, dy }) {
  await tool(page, 'Focus').click();
  const start = await beginDrag(page, handle);
  await page.mouse.move(start.x + dx, start.y + dy, { steps: 10 });
  await page.mouse.up();
}
const properties = (page) =>
  page.locator(
    '#instance-properties-editor input:visible:not([placeholder="Search variables"])'
  );
async function selectedTransform(page) {
  const fields = properties(page);
  await expect(fields.nth(8)).toBeVisible();
  const [x, y, z, width, height, depth, ...rest] = await fields.evaluateAll(
    (inputs) => inputs.map((input) => Number(input.value))
  );
  const [rotationX, rotationY, angle] = rest.slice(-3);
  return { x, y, z, width, height, depth, rotationX, rotationY, angle };
}
async function dropBox(page, offset = 0) {
  const item = page.locator('#objects-list [data-object-name="New3DBox"]');
  await expect(item).toBeVisible();
  const from = await item.boundingBox();
  const rect = await scene(page).boundingBox();
  const x = rect.x + rect.width / 2 + offset,
    y = rect.y + rect.height / 2;
  await page.mouse.move(from.x + 6, from.y + 5);
  await page.mouse.down();
  await page.mouse.move(x - 25, y - 10, { steps: 22 });
  await page.mouse.move(x, y, { steps: 5 });
  await page.mouse.up();
  await page.mouse.click(x, y);
  await expect(properties(page).nth(3)).toHaveValue('100');
}
module.exports = {
  scene,
  tool,
  handlePoint,
  beginDrag,
  drag,
  selectedTransform,
  dropBox,
};
