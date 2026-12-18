const { test: base, expect } = require('../editor.fixture');
const path = require('node:path');
const labs = process.env.GDEVELOP_PIXI_LABS;
for (const [name, expectedCount, effects] of [
  ['Range', 79, 4],
  ['Beacon', 481, 13],
  ['Metro', 5106, 4],
  ['Prism', 71, 35],
  ['Forest', 1666, 4],
]) {
  if (!labs && name !== 'Range') continue;
  const file = labs
    ? path.join(labs, name, name + '.json')
    : path.resolve(__dirname, '../../../GDJS/tests/games/raycast3d/Range.json');
  const test = base.extend({ projectFile: async ({}, use) => use(file) });
  test('renders ' + name + ' in editor and Game', async ({ editor }, info) => {
    test.setTimeout(210000);
    const { page } = editor;
    const errors = new Set();
    page.on('pageerror', (e) => {
      if (e.message !== 'Network Error' && !errors.has(e.message)) {
        errors.add(e.message);
        console.log('FAIL', name, String(e.stack || e.message).slice(0, 490));
      }
    });
    page.on('console', (m) => {
      if (
        /shader error|program failed|WebGL: INVALID|Cannot create effect|Error while rendering|failed to compile|uncaught|Error in .*function|not a function|is not defined|Cannot read properties|Unable to display 3D model|Unable to load scene skybox/i.test(
          m.text()
        ) &&
        !errors.has(m.text())
      ) {
        errors.add(m.text());
        console.log('CONSOLE', name, m.text().slice(0, 260));
      }
    });
    const list = page.locator(
      '#scene-editor[data-active="true"] #objects-list'
    );
    await expect(list).toBeVisible({ timeout: 90000 });
    await expect(page.locator('iframe[title="Play scene"]')).toHaveCount(0);
    if (name !== 'Prism')
      await expect(page.getByLabel('3D scene', { exact: true })).toBeVisible({
        timeout: 30000,
      });
    await page.screenshot({ path: info.outputPath('editor.png') });
    await page
      .locator('#game-editor-toggle')
      .getByRole('button', { name: 'Game', exact: true })
      .click();
    const pause = page.getByRole('button', { name: 'Pause', exact: true });
    await expect(pause).toBeEnabled({ timeout: 70000 });
    const frame = page.frameLocator('iframe[title="Play scene"]');
    const canvas = frame.locator('canvas').first();
    await expect(canvas).toBeVisible();
    const report = await canvas.evaluate(async (c) => {
      const start = performance.now();
      for (let i = 0; i < 24; i++) await new Promise(requestAnimationFrame);
      const layout = window.gdjs.projectData.layouts[0];
      const types = new Set(
        [
          ...(layout.environmentEffects || []),
          ...layout.objects.flatMap((o) => o.effects || []),
        ].map((e) => e.effectType)
      );
      return {
        ms: performance.now() - start,
        width: c.width,
        height: c.height,
        effects: types.size,
      };
    });
    console.log('RESULT', name, JSON.stringify(report));
    await page.screenshot({ path: info.outputPath('playing.png') });
    expect(report.effects).toBe(effects);
    if (name === 'Range') {
      await canvas.hover({
        position: await canvas.evaluate((c) => ({
          x: c.clientWidth / 2,
          y: c.clientHeight / 2,
        })),
      });
      const ray = await canvas.evaluate(
        () =>
          new Promise((resolve, reject) => {
            const gd = window.gdjs;
            let done = false;
            gd.registerRuntimeScenePostEventsCallback((scene) => {
              if (done) return;
              done = true;
              try {
                const r = gd.raycast3d;
                const cast = (fn, ...params) => {
                  const items = {
                    Target: scene.getObjects('Target').slice(),
                    Floor: scene.getObjects('Floor').slice(),
                  };
                  const hit = fn(scene, { items }, ...params);
                  return {
                    hit,
                    count: items.Target.length,
                    floor: items.Floor.length,
                    dist: r.distance(scene),
                    point: [
                      r.intersectionX(scene),
                      r.intersectionY(scene),
                      r.intersectionZ(scene),
                    ],
                    normal: [
                      r.normalX(scene),
                      r.normalY(scene),
                      r.normalZ(scene),
                    ],
                  };
                };
                resolve({
                  text: scene.getObjects('Check')[0].getString(),
                  center: cast(r.fromCameraCenter, 2000),
                  cursor: cast(r.fromCameraCursor, 2000),
                  screen: cast(r.fromCameraPoint, 0.5, 0.5, 2000),
                  angle: cast(r.withAngle, 640, 360, 500, 0, -90, 1000),
                  segment: cast(r.betweenPositions, 640, 360, 500, 640, 360, 0),
                  side: cast(r.betweenPositions, 640, 270, 70, 640, 360, 70),
                  short: cast(r.withAngle, 640, 360, 500, 0, -90, 399),
                  zero: cast(r.betweenPositions, 640, 360, 500, 640, 360, 500),
                });
              } catch (error) {
                reject(error);
              }
            });
          })
      );
      console.log('Ray results', JSON.stringify(ray));
      expect(ray.text).toContain('100');
      for (const value of [
        ray.center,
        ray.cursor,
        ray.screen,
        ray.angle,
        ray.segment,
      ]) {
        expect(value).toMatchObject({ hit: true, count: 1, floor: 0 });
        expect(value.point[2]).toBeCloseTo(100, 2);
        expect(value.normal[2]).toBeCloseTo(1, 3);
      }
      expect(ray.angle.dist).toBeCloseTo(400, 2);
      expect(ray.segment.point[0]).toBeCloseTo(640, 2);
      expect(ray.segment.point[1]).toBeCloseTo(360, 2);
      expect(ray.side.point[1]).toBeCloseTo(310, 2);
      expect(ray.side.normal[1]).toBeCloseTo(-1, 3);
      expect(ray.short.hit).toBe(false);
      expect(ray.zero.hit).toBe(false);
      expect(ray.short.dist).toBe(ray.side.dist);

      // The Electron fixture opens an isolated copy of the project. Exercise
      // the real file watcher without changing the resource name or project.
      if (editor.projectDirectory) {
        const { writeFile } = require('node:fs/promises');
        const images = await canvas.evaluateHandle(() =>
          new Promise(resolve => {
            let captured = false;
            window.gdjs.registerRuntimeScenePostEventsCallback(scene => {
              if (captured) return;
              captured = true;
              resolve(scene.getGame().getImageManager());
            });
          })
        );
        const width = () => images.evaluate(manager =>
          manager.getPIXITexture('Target.png').width
        );
        try {
          expect(await width()).toBe(4);
          const png = await page.evaluate(() => {
            const image = document.createElement('canvas');
            image.width = 13;
            image.height = 9;
            return image.toDataURL().split(',')[1];
          });
          await writeFile(
            path.join(editor.projectDirectory, 'Target.png'),
            Buffer.from(png, 'base64')
          );
          await expect.poll(width, { timeout: 30000 }).toBe(13);
        } finally {
          await images.dispose();
        }
      }
    }
    await pause.click();
    await expect(
      page.getByRole('button', { name: 'Resume', exact: true })
    ).toBeEnabled();
    await page.screenshot({ path: info.outputPath('paused.png') });
    const count = await page.locator('[data-game-inspector] option').count();
    console.log('Instances', name, count);
    expect(count).toBe(expectedCount);
    if (name === 'Range') {
      const inspector = page.locator('[data-game-inspector]');
      const text = inspector.locator('option').filter({ hasText: /^Check #/ });
      await inspector.locator('select').selectOption(await text.getAttribute('value'));
      // The 2D inspector has X, Y, width, height and rotation.
      await expect(inspector.locator('input')).toHaveCount(5);
      await expect(page.getByLabel('3D selection')).toHaveCount(0);
    }
    await page.getByRole('button', { name: 'Step', exact: true }).click();
    await page.getByRole('button', { name: 'Close game', exact: true }).click();
    expect([...errors]).toEqual([]);
  });
}
