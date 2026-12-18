const { stat } = require("node:fs/promises");
const { dirname } = require("node:path");
const { fileURLToPath } = require("node:url");
const { test, expect } = require("../editor.fixture");
const { createEmptyProject } = require("../create-project");

test("edits live instances and reloads event code in the same Game document", async ({
  editor,
}, testInfo) => {
  test.setTimeout(480000);
  const { page } = editor;
  const errors = [];
  page.on("pageerror", (e) => {
    errors.push(e.message);
    console.log("Page error", e.message.slice(0, 300));
  });
  page.on("console", (m) => {
    if (
      /hot reload|LocalPreviewLauncher|Unable to start|Not allowed|Game sync|failed to load.*file:|[Ee]rror caught/i.test(
        m.text(),
      )
    )
      console.log(m.text().slice(0, 230));
  });
  const button = (name) => page.getByRole("button", { name, exact: true });
  const click = (name) => button(name).click({ timeout: 20000 });
  await createEmptyProject(editor, "Live Game", "3D");
  const view = page.getByLabel("3D scene", { exact: true });
  await expect(view).toBeVisible();
  await expect(page.locator('iframe[title="Play scene"]')).toHaveCount(0);
  const createBox = async () => {
    await page.locator("#objects-list #add-new-object-button").click();
    await page.getByRole("tab", { name: "New object from scratch" }).click();
    await page.getByRole("button", { name: /3D Box A box/ }).click();
    await click("Skip and create from scratch");
    await click("Apply");
  };
  await createBox();
  const addBox = async (offset, name = "New3DBox") => {
    const item = page.getByText(name, { exact: true }).last();
    await expect(item).toBeVisible();
    const box = await item.boundingBox();
    const rect = await view.boundingBox();
    const x = rect.x + rect.width / 2 + offset,
      y = rect.y + rect.height / 2;
    await page.mouse.move(box.x + 6, box.y + 5);
    await page.mouse.down();
    await page.mouse.move(x - 25, y - 10, { steps: 22 });
    await page.mouse.move(x, y, { steps: 5 });
    await page.mouse.up();
    await expect(button("Undo the last changes")).toBeEnabled();
  };
  await addBox(0);
  const tools = page.getByRole("group", { name: "3D tools" });
  const choose = (name) =>
    tools.getByRole("button", { name, exact: true }).click();
  await view.click();
  await choose("Focus");
  await choose("Gizmo settings");
  const size = page.getByRole("slider", { name: "Gizmo size" });
  await size.press("ArrowRight");
  await expect(size).toHaveValue("105");
  await click("Local");
  await click("Pivot");
  await page.screenshot({ path: testInfo.outputPath("settings.png") });
  await click("Reset to defaults");
  await expect(size).toHaveValue("100");
  await page.keyboard.press("Escape");
  const rect = await view.boundingBox();
  const cx = rect.x + rect.width / 2,
    cy = rect.y + rect.height / 2;
  for (const mode of ["Move", "Rotate", "Scale"]) {
    await choose(mode);
    await page.mouse.move(2, 2);
    await page.screenshot({
      path: testInfo.outputPath("editor-" + mode + ".png"),
    });
    if (mode === "Move") {
      await page.mouse.move(cx - 70, cy - 50);
      await page.mouse.wheel(0, 560);
      await page.mouse.move(2, 2);
      await expect
        .poll(() =>
          view.evaluate((canvas) => {
            const { width, height } = canvas;
            const pixels = canvas
              .getContext("2d")
              .getImageData(0, 0, width, height).data;
            let extent = 0;
            for (let i = 0; i < pixels.length; i += 4) {
              if (
                pixels[i] === 255 &&
                pixels[i + 1] === 185 &&
                pixels[i + 2] === 63
              )
                extent = Math.max(
                  extent,
                  Math.abs(((i / 4) % width) - width / 2),
                );
            }
            return (extent * canvas.clientWidth) / width;
          }),
        )
        .toBeLessThan(110);
      await page.screenshot({ path: testInfo.outputPath("editor-far.png") });
      await choose("Focus");
    }
    if (mode !== "Scale") {
      // Drag the global X shaft or Z ring and verify that Escape cancels it.
      const radius = 90;
      const x = cx + (mode === "Move" ? 68 : radius * Math.SQRT1_2);
      const y =
        cy + (mode === "Move" ? 27 : radius * Math.SQRT1_2 * Math.sin(0.72));
      await page.mouse.move(x, y);
      await expect(view).toHaveCSS("cursor", "grab");
      await page.mouse.down();
      await page.mouse.move(
        x + (mode === "Move" ? 160 : 30),
        y + (mode === "Move" ? 65 : -165),
        {
          steps: 3,
        },
      );
      await page.screenshot({
        path: testInfo.outputPath("editor-active-" + mode + ".png"),
      });
      await page.keyboard.press("Escape");
      await page.mouse.up();
    }
  }
  await page.mouse.move(cx, cy);
  await expect(view).toHaveCSS("cursor", "grab");
  await page.mouse.down();
  await page.mouse.move(cx + 30, cy - 30, { steps: 6 });
  // A second contact must not terminate the primary pointer's scale.
  await view.dispatchEvent("pointerup", {
    pointerId: 499,
    pointerType: "touch",
  });
  await page.mouse.move(cx + 60, cy - 60, { steps: 4 });
  await page.screenshot({ path: testInfo.outputPath("editor-drag.png") });
  await page.mouse.up();
  const dimensions = page.locator("input:visible").nth(3);
  await expect(dimensions).toHaveValue("200");
  await click("Undo the last changes");
  await choose("Move");
  const openMenu = () => view.click({ button: "right" });
  if (editor.inspectContextMenu) {
    expect(await editor.inspectContextMenu(openMenu)).toContainEqual({
      label: expect.stringMatching(/Copy/),
      enabled: true,
      visible: true,
    });
  } else {
    await openMenu();
    await expect(
      page.getByRole("menuitem", { name: /Copy/ }).first(),
    ).toBeVisible();
    await page.keyboard.press("Escape");
  }
  await page.evaluate(() => {
    window.gameProbe = { reloads: 0 };
    window.addEventListener("message", (event) => {
      if (event.data?.type !== "gameViewReady") return;
      event.ports[0].addEventListener("message", ({ data }) => {
        if (data.reloaded) window.gameProbe.reloads++;
        if (data.projection) {
          const { forward, cameraEye } = data.projection;
          window.gameProbe.pose = { forward, cameraEye };
          window.gameProbe.projectedReload = window.gameProbe.reloads;
        }
      });
    });
  });
  const probe = () => page.evaluate(() => window.gameProbe);
  await click("Game");
  const frame = page.frameLocator('iframe[title="Play scene"]');
  await expect(button("Pause")).toBeEnabled({ timeout: 45000 });
  await click("Pause");
  await expect(button("Undo the last changes")).toBeDisabled();
  await expect(
    button("Delete the selected instances from the scene"),
  ).toBeDisabled();
  const inspector = page.locator("[data-game-inspector]");
  await expect(inspector).toBeVisible();
  const options = inspector.locator("option");
  await expect(options).toHaveCount(1);
  const gizmo = page.locator('canvas[aria-label="3D selection"]');
  await expect(gizmo).toBeVisible();
  const originalPose = (await probe()).pose;
  const controls = page.getByRole("toolbar", { name: "Game controls" });
  await controls.getByRole("button", { name: "Focus", exact: true }).click();
  await page.mouse.move(2, 2);
  const area = await gizmo.boundingBox();
  const gx = area.x + area.width / 2,
    gy = area.y + area.height / 2;
  await expect(async () => {
    await page.mouse.move(gx + 32, gy + 32);
    await expect(gizmo).toHaveCSS("cursor", "grab", { timeout: 400 });
  }).toPass({ timeout: 10000 });
  await page.mouse.down();
  await page.keyboard.down("Shift");
  await page.mouse.move(gx + 52, gy + 62, { steps: 6 });
  await page.keyboard.up("Shift");
  await expect(inspector.getByRole("button", { name: "Revert" })).toBeEnabled();
  await page.screenshot({ path: testInfo.outputPath("game-plane.png") });
  await page.keyboard.press("Escape");
  await page.mouse.up();
  await expect(
    inspector.getByRole("button", { name: "Revert" }),
  ).toBeDisabled();
  const grabHandle = async (mode) => {
    // Locate the red X cap, or a blue diagonal on the face-on Z ring.
    const target = await gizmo.evaluate((canvas, mode) => {
      const { width, height } = canvas;
      const pixels = canvas
        .getContext("2d")
        .getImageData(0, 0, width, height).data;
      let best = -Infinity,
        point = null;
      for (let i = 0; i < pixels.length; i += 4) {
        const x = (i / 4) % width,
          y = Math.floor(i / 4 / width);
        const rotate = mode === "Rotate";
        if (
          pixels[i + 3] < 210 ||
          !(rotate
            ? pixels[i + 2] > 210 && pixels[i] < 100
            : pixels[i] > 180 && pixels[i + 1] < 100)
        )
          continue;
        const score = rotate ? x + y : x;
        if (score > best) {
          best = score;
          point = [
            (x * canvas.clientWidth) / width,
            (y * canvas.clientHeight) / height,
          ];
        }
      }
      return point;
    }, mode);
    expect(target).toBeTruthy();
    const box = await gizmo.boundingBox();
    const x = box.x + target[0],
      y = box.y + target[1];
    await page.mouse.move(x, y);
    await expect(gizmo).toHaveCSS("cursor", "grab");
    await page.mouse.down();
    return { x, y };
  };
  const hasGhostOutline = () =>
    gizmo.evaluate((canvas) => {
      const pixels = canvas
        .getContext("2d")
        .getImageData(0, 0, canvas.width, canvas.height).data;
      for (let i = 0; i < pixels.length; i += 4)
        if (
          pixels[i] > 90 &&
          pixels[i] < 135 &&
          pixels[i + 1] > 190 &&
          pixels[i + 2] > 230 &&
          pixels[i + 3] > 180
        )
          return true;
      return false;
    });
  for (const mode of ["Move", "Rotate", "Scale"]) {
    await controls.getByRole("button", { name: mode, exact: true }).click();
    await page.mouse.move(2, 2);
    await page.screenshot({
      path: testInfo.outputPath("game-" + mode + ".png"),
    });
    const { x, y } = await grabHandle(mode);
    await page.mouse.move(
      x + (mode === "Move" ? 150 : mode === "Rotate" ? 55 : -33),
      y + (mode === "Rotate" ? -185 : 0),
      {
        steps: 5,
      },
    );
    await expect.poll(hasGhostOutline).toBe(true);
    await page.screenshot({
      path: testInfo.outputPath("game-active-" + mode + ".png"),
    });
    await page.mouse.up();
    await expect.poll(hasGhostOutline).toBe(false);
    await expect(
      inspector.getByRole("button", { name: "Revert" }),
    ).toBeEnabled();
    await inspector.getByRole("button", { name: "Revert" }).click();
    await expect(
      inspector.getByRole("button", { name: "Revert" }),
    ).toBeDisabled();
  }
  // The center cube scales all dimensions together.
  const center = await gizmo.evaluate((canvas) => {
    const { width, height } = canvas;
    const pixels = canvas
      .getContext("2d")
      .getImageData(0, 0, width, height).data;
    let x = 0,
      y = 0,
      count = 0;
    for (let i = 0; i < pixels.length; i += 4) {
      if (
        pixels[i] !== 225 ||
        pixels[i + 1] !== 230 ||
        pixels[i + 2] !== 239 ||
        pixels[i + 3] !== 255
      )
        continue;
      x += (i / 4) % width;
      y += Math.floor(i / 4 / width);
      count++;
    }
    const rect = canvas.getBoundingClientRect();
    return [
      Math.round(rect.left + ((x / count) * rect.width) / width),
      Math.round(rect.top + ((y / count) * rect.height) / height),
    ];
  });
  await page.mouse.move(...center);
  await page.mouse.down();
  await page.mouse.move(center[0] + 30, center[1] - 30, { steps: 6 });
  await page.mouse.up();
  for (const index of [3, 4, 5])
    await expect(inspector.locator("input").nth(index)).toHaveValue("150");
  await inspector.getByRole("button", { name: "Revert" }).click();
  for (const index of [3, 4, 5])
    await expect(inspector.locator("input").nth(index)).toHaveValue("100");
  await page.screenshot({ path: testInfo.outputPath("paused.png") });
  await controls.getByRole("button", { name: "Gizmo settings" }).click();
  await click("Inspect at an angle");
  await page.mouse.move(2, 2);
  await expect
    .poll(() =>
      gizmo.evaluate((canvas) => {
        const pixels = canvas
          .getContext("2d")
          .getImageData(0, 0, canvas.width, canvas.height).data;
        for (let i = 0; i < pixels.length; i += 4)
          if (pixels[i + 3] > 220 && pixels[i + 2] > 205 && pixels[i] < 90)
            return true;
        return false;
      }),
    )
    .toBe(true);
  for (const mode of ["Move", "Rotate", "Scale"]) {
    await controls.getByRole("button", { name: mode, exact: true }).click();
    await page.mouse.move(2, 2);
    await page.screenshot({
      path: testInfo.outputPath("angled-" + mode + ".png"),
    });
    if (mode === "Move") {
      const { x, y } = await grabHandle(mode);
      await page.mouse.move(x - 149, y - 60, { steps: 5 });
      await expect.poll(hasGhostOutline).toBe(true);
      await expect(
        inspector.getByRole("button", { name: "Revert" }),
      ).toBeEnabled();
      await page.screenshot({ path: testInfo.outputPath("angled-drag.png") });
      await page.keyboard.press("Escape");
      await page.mouse.up();
      await expect.poll(hasGhostOutline).toBe(false);
      await expect(
        inspector.getByRole("button", { name: "Revert" }),
      ).toBeDisabled();
    }
  }
  await controls.getByRole("button", { name: "Move", exact: true }).click();
  const selectionWidth = () =>
    gizmo.evaluate((canvas) => {
      const { width, height } = canvas;
      const data = canvas
        .getContext("2d")
        .getImageData(0, 0, width, height).data;
      let min = width,
        max = 0;
      for (let i = 0; i < data.length; i += 4) {
        if (
          data[i] === 255 &&
          data[i + 1] === 185 &&
          data[i + 2] === 63 &&
          data[i + 3] > 150
        ) {
          const x = (i / 4) % width;
          min = Math.min(min, x);
          max = Math.max(max, x);
        }
      }
      return Math.max(0, max - min);
    });
  const near = await selectionWidth();
  expect(near).toBeGreaterThan(0);
  await page.mouse.move(gx - 125, gy);
  await page.mouse.wheel(0, 460);
  await page.mouse.move(2, 2);
  await expect
    .poll(async () => {
      const far = await selectionWidth();
      return far > 0 && far < near * 0.9;
    })
    .toBe(true);
  await page.screenshot({ path: testInfo.outputPath("angled-far.png") });
  await click("Resume");
  await expect(gizmo).toHaveCount(0);
  await click("Pause");
  await expect(gizmo).toBeVisible();
  const token = await frame
    .locator("body")
    .evaluate(() => performance.timeOrigin);
  await expect.poll(async () => (await probe()).pose).toEqual(originalPose);
  await controls.getByRole("button", { name: "Gizmo settings" }).click();
  await click("Inspect at an angle");
  await expect
    .poll(async () => (await probe()).pose.forward)
    .not.toEqual(originalPose.forward);
  // A single keydown keeps moving between animation frames, independent of key repeat.
  const angled = (await probe()).pose;
  // Wait for the settings popover to release pointer events before focusing
  // the viewport. A coordinate-only click can land on its closing backdrop.
  await gizmo.click({
    button: "right",
    position: { x: area.width / 2 - 125, y: area.height / 2 },
  });
  await page.keyboard.down("w");
  try {
    await expect
      .poll(async () => (await probe()).pose.cameraEye)
      .not.toEqual(angled.cameraEye);
    const moved = (await probe()).pose.cameraEye;
    await expect
      .poll(async () => (await probe()).pose.cameraEye)
      .not.toEqual(moved);
  } finally {
    await page.keyboard.up("w");
  }
  await click("Reset camera");
  await expect.poll(async () => (await probe()).pose).toEqual(originalPose);
  await controls.getByRole("button", { name: "Gizmo settings" }).click();
  await click("Inspect at an angle");
  await expect
    .poll(async () => (await probe()).pose.forward)
    .toEqual(angled.forward);
  const field = inspector.locator("input").first();
  await field.fill("232");
  await field.press("Enter");
  const beforeApply = await probe();
  await click("Apply changes");
  await expect
    .poll(async () => (await probe()).projectedReload, { timeout: 25000 })
    .toBeGreaterThan(beforeApply.reloads);
  expect((await probe()).pose).toEqual(beforeApply.pose);
  await click("3D");
  await createBox();
  const newName = await page
    .locator("#objects-list")
    .getByText(/^New3DBox.+$/)
    .last()
    .innerText();
  await addBox(170, newName);
  await click("Game");
  await expect(options).toHaveCount(2, { timeout: 25000 });
  await expect(inspector).toContainText(newName);
  await click("3D");
  await click("Undo the last changes");
  await click("Game");
  await expect(options).toHaveCount(1, { timeout: 25000 });
  await expect(field).toHaveValue("232");

  // Delete the definition with an instance still present, in addition to
  // testing undo of a placement. Both paths must preserve the Game frame.
  await click("3D");
  await addBox(170, newName);
  await click("Game");
  await expect(options).toHaveCount(2, { timeout: 25000 });
  await click("3D");
  const addedObject = page
    .locator("#objects-list")
    .getByText(newName, { exact: true });
  await addedObject.click();
  await page.keyboard.press("Delete");
  await click("Confirm");
  await expect(addedObject).toHaveCount(0);
  await click("Game");
  await expect(options).toHaveCount(1, { timeout: 25000 });
  await expect(field).toHaveValue("232");
  const codeStamp = () =>
    frame.locator("body").evaluate(() =>
      Array.from(document.scripts)
        .map((s) => s.src)
        .find((s) => s.includes("/code0.js")),
    );
  const initialCode = await codeStamp();
  await page.locator('button[data-type="layout-events"]').click();
  await click("+ Add a new event");
  await page.locator('button[data-type="layout"]').click();
  await expect.poll(codeStamp, { timeout: 25000 }).not.toBe(initialCode);
  await expect(button("Resume")).toBeVisible();
  await click("Step");
  expect(
    await frame.locator("body").evaluate(() => performance.timeOrigin),
  ).toBe(token);
  await expect(page.locator("[role=alert]")).toHaveCount(0);
  await click("Resume");
  await click("Pause");
  const directories = new Map();
  const previewId = async () => {
    const src = await page
      .locator('iframe[title="Play scene"]')
      .getAttribute("src");
    const url = new URL(src);
    const id = url.searchParams.get("gameView");
    if (testInfo.project.name === "electron") {
      expect(url.protocol).toBe("file:");
      directories.set(id, dirname(fileURLToPath(url)));
    }
    return id;
  };
  const hasFiles = async (id) => {
    if (testInfo.project.name === "electron") {
      try {
        return (await stat(directories.get(id))).isDirectory();
      } catch (error) {
        if (error.code === "ENOENT") return false;
        throw error;
      }
    }
    return page.evaluate(
      (id) =>
        new Promise((resolve, reject) => {
          const open = indexedDB.open("gdevelop-browser-sw-preview");
          open.onerror = () => reject(open.error);
          open.onsuccess = () => {
            const db = open.result;
            const keys = db
              .transaction("files")
              .objectStore("files")
              .getAllKeys();
            keys.onerror = () => reject(keys.error);
            keys.onsuccess = () =>
              resolve(
                keys.result.some((key) =>
                  key.includes("/game-view-" + id + "/"),
                ),
              );
            db.close();
          };
        }),
      id,
    );
  };
  const firstRun = await previewId();
  expect(await hasFiles(firstRun)).toBe(true);
  await click("Restart");
  await expect.poll(previewId).not.toBe(firstRun);
  await expect(button("Pause")).toBeEnabled({ timeout: 45000 });
  const secondRun = await previewId();
  await expect.poll(() => hasFiles(firstRun)).toBe(false);
  expect(await hasFiles(secondRun)).toBe(true);
  await click("Close game");
  await expect(view).toBeVisible();
  await expect.poll(() => hasFiles(secondRun)).toBe(false);
  expect(errors.filter((message) => message !== "Network Error")).toEqual([]);
});
