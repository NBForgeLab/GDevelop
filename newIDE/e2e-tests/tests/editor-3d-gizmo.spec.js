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
    await writeFile(copiedProjectFile, JSON.stringify(project, null, 2));
    await use(copiedProjectFile);
  },
});

const getEmbeddedFrame = async (page) => {
  const iframeLocator = page.locator('iframe[title="Game Preview"]').first();
  await expect(iframeLocator).toBeVisible({ timeout: 75_000 });
  const handle = await iframeLocator.elementHandle();
  if (!handle) throw new Error('Expected Game Preview iframe handle.');
  const frame = await handle.contentFrame();
  if (!frame) throw new Error('Expected Game Preview contentFrame.');

  await frame.waitForFunction(
    () =>
      Boolean(
        window.gdjs &&
          Array.isArray(window.gdjs.callbacksInGameEditorPostStep) &&
          document.querySelector('canvas')
      ),
    null,
    { timeout: 75_000 }
  );

  // Capture live InGameEditor instance via built-in post-step hook without altering app code.
  await frame.evaluate(() => {
    if (window.__testHookRegistered) return;
    window.__testHookRegistered = true;
    window.gdjs.callbacksInGameEditorPostStep.push((inGameEditor) => {
      window.__testInGameEditor = inGameEditor;
    });
  });

  await frame.waitForFunction(() => Boolean(window.__testInGameEditor), null, {
    timeout: 30_000,
  });

  return { iframeLocator, frame };
};

const selectInstanceAndFrameCamera = async (frame, uuid) => {
  await frame.evaluate((targetUuid) => {
    const editor = window.__testInGameEditor;
    editor.setSelectedObjects([targetUuid]);
    editor.centerViewOnLastSelectedInstance();
    const cam = editor._getEditorCamera();
    cam.orbitCameraControl.rotationAngle = 35;
    cam.orbitCameraControl.elevationAngle = 30;
    cam.orbitCameraControl.distance = Math.max(
      cam.orbitCameraControl.distance,
      3.5
    );
    cam.orbitCameraControl.step();
    editor.updateAndRender();
    editor.updateAndRender();
  }, uuid);
  await frame.waitForFunction(
    () =>
      Boolean(
        window.__testInGameEditor &&
          window.__testInGameEditor._selectionControls3D &&
          window.__testInGameEditor._selectionControls3D.transformGizmo
      ),
    null,
    { timeout: 15_000 }
  );
};

const readSelectedObjectState = async (frame, objectName) =>
  frame.evaluate((name) => {
    const editor = window.__testInGameEditor;
    const obj = editor.getCurrentScene().getInstancesOf(name)[0];
    if (!obj) return null;
    return {
      x: obj.getX(),
      y: obj.getY(),
      z: obj.getZ(),
      width: obj.getWidth(),
      height: obj.getHeight(),
      depth: obj.getDepth(),
      angle: obj.getAngle(),
      rotationX: obj.getRotationX(),
      rotationY: obj.getRotationY(),
      mode: editor._selectionControls3D.getTransformControlsMode(),
    };
  }, objectName);

const projectHandleToViewport = async (page, frame, localOffset) => {
  const iframeBox = await page
    .locator('iframe[title="Game Preview"]')
    .first()
    .boundingBox();
  if (!iframeBox) throw new Error('Expected Game Preview iframe boundingBox.');

  const clientPoint = await frame.evaluate((offset) => {
    const editor = window.__testInGameEditor;
    const gizmo = editor._selectionControls3D.transformGizmo;
    gizmo.syncTransform();
    const helper = gizmo.getHelper();
    const PIXI3D = window.PIXI3D;
    const worldPoint = new PIXI3D.Vector3(offset[0], offset[1], offset[2])
      .applyQuaternion(helper.quaternion)
      .multiplyScalar(helper.scale.x)
      .add(helper.position);

    const camera3D = editor
      .getCurrentScene()
      .getLayer('')
      .getRenderer()
      .getCamera3D();
    const mat = new PIXI3D.Matrix4().compose(
      camera3D.position,
      camera3D.quaternion,
      camera3D.scale
    );
    const m = mat.elements;
    const delta = new PIXI3D.Vector3()
      .copyFrom(worldPoint)
      .subtract(camera3D.position);
    const xCam = delta.x * m[0] + delta.y * m[1] + delta.z * m[2];
    const yCam = delta.x * m[4] + delta.y * m[5] + delta.z * m[6];
    const zForward = -(delta.x * m[8] + delta.y * m[9] + delta.z * m[10]);

    const canvas = editor.getRuntimeGame().getRenderer().getCanvas();
    const rect = canvas.getBoundingClientRect();
    const aspect = rect.width / rect.height;
    const zoom = camera3D.zoom || 1;
    let nx, ny;
    if (camera3D.mode === 'orthographic') {
      const halfW = camera3D.orthographicSize / zoom;
      const halfH = halfW / aspect;
      nx = xCam / halfW;
      ny = yCam / halfH;
    } else {
      const tanHalfY = Math.tan(((camera3D.fov * Math.PI) / 180) * 0.5) / zoom;
      const tanHalfX = tanHalfY * aspect;
      nx = xCam / zForward / tanHalfX;
      ny = yCam / zForward / tanHalfY;
    }

    return {
      x: rect.left + (nx + 1) * 0.5 * rect.width,
      y: rect.top + (1 - ny) * 0.5 * rect.height,
    };
  }, localOffset);

  return {
    x: iframeBox.x + clientPoint.x,
    y: iframeBox.y + clientPoint.y,
  };
};

const dragHandleWithRealMouse = async (
  page,
  frame,
  localOffset,
  { dx = 40, dy = 0, holdMs = 240 } = {}
) => {
  const start = await projectHandleToViewport(page, frame, localOffset);
  await page.mouse.move(start.x, start.y);
  await page.mouse.down();
  // Wait longer than ObjectMover3D's 150ms anti-misclick threshold before completing drag.
  await page.waitForTimeout(holdMs);
  await page.mouse.move(start.x + dx, start.y + dy, { steps: 8 });
  await page.waitForTimeout(100);
  await page.mouse.up();
  await page.waitForTimeout(150);
};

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

  const { frame } = await getEmbeddedFrame(page);
  const frameErrors = [];
  frame.on('pageerror', (error) => frameErrors.push(error.message));

  // Select New3DModel from the Instances List panel.
  await page.locator('#toolbar-open-instances-list-panel-button').click();
  await page.getByText('New3DModel').last().click();

  // Verify Properties panel displays New3DModel initial values (no crash).
  await selectInstanceAndFrameCamera(
    frame,
    '83f88afe-52e8-43dc-b938-de0435381c01'
  );
  const initialState = await readSelectedObjectState(frame, 'New3DModel');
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
    mode: 'translate',
  });

  // 1. Translate along X arrow: must move without inflating dimensions.
  await dragHandleWithRealMouse(page, frame, [0.96, 0, 0], { dx: 45, dy: 0 });
  const afterArrowX = await readSelectedObjectState(frame, 'New3DModel');
  expect(afterArrowX.width).toBe(21);
  expect(afterArrowX.height).toBe(100);
  expect(afterArrowX.depth).toBe(93);
  expect(afterArrowX.y).toBe(298);
  expect(afterArrowX.z).toBe(0);
  expect(Math.abs(afterArrowX.x - 392)).toBeGreaterThan(1);
  expect(Math.abs(afterArrowX.x - 392)).toBeLessThan(200);

  // 2. Translate via XY plane square: must move cleanly in X/Y without inflating dimensions.
  await dragHandleWithRealMouse(page, frame, [0.32, -0.32, 0], {
    dx: -30,
    dy: -25,
  });
  const afterPlaneXY = await readSelectedObjectState(frame, 'New3DModel');
  expect(afterPlaneXY.width).toBe(21);
  expect(afterPlaneXY.height).toBe(100);
  expect(afterPlaneXY.depth).toBe(93);
  expect(afterPlaneXY.z).toBe(0);

  // 3. Translate via Z arrow.
  await dragHandleWithRealMouse(page, frame, [0, 0, 0.96], { dx: 0, dy: -45 });
  const afterArrowZ = await readSelectedObjectState(frame, 'New3DModel');
  expect(afterArrowZ.width).toBe(21);
  expect(afterArrowZ.height).toBe(100);
  expect(afterArrowZ.depth).toBe(93);
  expect(afterArrowZ.z).toBeGreaterThan(0);

  // 4. Switch to Resize (scale) mode via iframe toolbar -> drag X scale handle cleanly.
  await frame.locator('#scale-button').click();
  await expect
    .poll(async () => (await readSelectedObjectState(frame, 'New3DModel')).mode)
    .toBe('scale');
  await dragHandleWithRealMouse(page, frame, [0.94, 0, 0], { dx: 45, dy: 0 });
  const afterScaleX = await readSelectedObjectState(frame, 'New3DModel');
  expect(afterScaleX.x).toBe(afterArrowZ.x);
  expect(afterScaleX.y).toBe(afterArrowZ.y);
  expect(afterScaleX.z).toBe(afterArrowZ.z);
  expect(afterScaleX.width).toBeGreaterThan(21);
  expect(afterScaleX.width).toBeLessThan(200);
  expect(afterScaleX.height).toBe(100);
  expect(afterScaleX.depth).toBe(93);

  // 5. Switch to Rotate mode via iframe toolbar -> drag rotation ring cleanly.
  await frame.locator('#rotate-button').click();
  await expect
    .poll(async () => (await readSelectedObjectState(frame, 'New3DModel')).mode)
    .toBe('rotate');
  await dragHandleWithRealMouse(page, frame, [0, -0.95, 0], { dx: 50, dy: 20 });
  const afterRotate = await readSelectedObjectState(frame, 'New3DModel');
  expect(afterRotate.width).toBe(afterScaleX.width);
  expect(afterRotate.height).toBe(100);
  expect(afterRotate.depth).toBe(93);

  // 6. Switch back to Move mode -> translate again with preserved dimensions.
  await frame.locator('#move-button').click();
  await expect
    .poll(async () => (await readSelectedObjectState(frame, 'New3DModel')).mode)
    .toBe('translate');
  await dragHandleWithRealMouse(page, frame, [0.96, 0, 0], { dx: 35, dy: 0 });
  const afterMoveBack = await readSelectedObjectState(frame, 'New3DModel');
  expect(afterMoveBack.width).toBe(afterRotate.width);
  expect(afterMoveBack.height).toBe(100);
  expect(afterMoveBack.depth).toBe(93);

  // 7. Undo reverts the last move cleanly.
  const undoButton = page.getByRole('button', { name: 'Undo the last changes' });
  await expect(undoButton).toBeEnabled();
  await undoButton.click();
  await expect
    .poll(async () => (await readSelectedObjectState(frame, 'New3DModel')).x)
    .toBe(afterRotate.x);

  // 8. Add a new 3D Box object, drop an instance into the 3D scene, and verify move doesn't inflate it.
  await objectsList.locator('#add-new-object-button').click();
  const newObjectDialog = page.locator('#new-object-dialog');
  await newObjectDialog.locator('#new-object-from-scratch-tab').click();
  await newObjectDialog.getByPlaceholder('Search objects').fill('3D Box');
  await newObjectDialog.locator('#object-item-Scene3D--Cube3DObject').click();
  const skipPresetButton = page.locator('#skip-and-create-button');
  const objectEditor = page.locator('#object-editor-dialog');
  await expect(skipPresetButton.or(objectEditor).first()).toBeVisible({
    timeout: 15_000,
  });
  if (await skipPresetButton.isVisible()) {
    await skipPresetButton.click({ force: true });
  }
  await objectEditor.getByRole('button', { name: 'Apply', exact: true }).click();
  await expect(objectEditor).toBeHidden();

  const cubeObject = objectsList.locator('[data-object-name="New3DBox"]');
  await expect(cubeObject).toBeVisible();
  const iframeBox = await page
    .locator('iframe[title="Game Preview"]')
    .first()
    .boundingBox();
  const cubeBox = await cubeObject.boundingBox();
  if (!iframeBox || !cubeBox) throw new Error('Expected bounding boxes for drag drop.');
  await page.mouse.move(
    cubeBox.x + cubeBox.width / 2,
    cubeBox.y + cubeBox.height / 2
  );
  await page.mouse.down();
  await page.mouse.move(
    iframeBox.x + iframeBox.width * 0.5,
    iframeBox.y + iframeBox.height * 0.5,
    { steps: 10 }
  );
  await page.waitForTimeout(100);
  await page.mouse.up();

  await frame.waitForFunction(
    () =>
      Boolean(
        window.__testInGameEditor &&
          window.__testInGameEditor
            .getCurrentScene()
            .getInstancesOf('New3DBox').length > 0
      ),
    null,
    { timeout: 15_000 }
  );
  const cubeUuid = await frame.evaluate(
    () =>
      window.__testInGameEditor
        .getCurrentScene()
        .getInstancesOf('New3DBox')[0].persistentUuid
  );
  await selectInstanceAndFrameCamera(frame, cubeUuid);
  const initialCubeState = await readSelectedObjectState(frame, 'New3DBox');
  await dragHandleWithRealMouse(page, frame, [0.96, 0, 0], { dx: 40, dy: 0 });
  const afterCubeMove = await readSelectedObjectState(frame, 'New3DBox');
  expect(afterCubeMove.width).toBe(initialCubeState.width);
  expect(afterCubeMove.height).toBe(initialCubeState.height);
  expect(afterCubeMove.depth).toBe(initialCubeState.depth);
  expect(Math.abs(afterCubeMove.x - initialCubeState.x)).toBeGreaterThan(1);
  expect(Math.abs(afterCubeMove.x - initialCubeState.x)).toBeLessThan(300);

  expect(pageErrors).toEqual([]);
  expect(frameErrors).toEqual([]);
});
