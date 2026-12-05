const path = require('node:path');
const { expect, test } = require('@playwright/test');
const { installDrivingShadowCacheProbe } = require('../driving-shadow-cache');

test.use({
  launchOptions: {
    args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'],
  },
});

test('keeps shadow depth when a caster moves and redraws when the projection changes', async ({
  page,
}, testInfo) => {
  test.skip(
    testInfo.project.name !== 'web',
    'This WebGL fixture runs in Chromium.',
  );
  await page.setContent('<main></main>');
  await page.addScriptTag({
    path: path.resolve(
      __dirname,
      '../../../GDJS/Runtime/pixi-renderers/three.js',
    ),
  });
  await page.evaluate(() => {
    const world = new THREE.Scene();
    const renderer = new THREE.WebGLRenderer();
    renderer.setSize(320, 180);
    renderer.shadowMap.enabled = true;
    document.querySelector('main').append(renderer.domElement);
    const light = new THREE.DirectionalLight(0xffffff, 2);
    light.position.set(3, 5, 2);
    light.castShadow = true;
    world.add(light, light.target, new THREE.AmbientLight(0xffffff, 0.4));
    const camera = new THREE.PerspectiveCamera(45, 320 / 180, 0.1, 100);
    camera.position.set(6, 5, 7);
    camera.lookAt(0, 0, 0);
    const material = new THREE.MeshStandardMaterial({ color: 0x649abc });
    const makeBox = (x, y, width, height, depth) => {
      const mesh = new THREE.Mesh(
        new THREE.BoxGeometry(width, height, depth),
        material,
      );
      mesh.position.set(x, y, 0);
      mesh.castShadow = mesh.receiveShadow = true;
      world.add(mesh);
      return mesh;
    };
    const ground = makeBox(0, -0.15, 10, 0.2, 10);
    const building = makeBox(1, 0.9, 0.7, 1.8, 1);
    const car = makeBox(-1, 0.35, 0.95, 0.7, 0.65);
    const objects = { Ground: [ground], Building: [building], Player: [car] };
    const scene = {
      getGame: () => ({
        getRenderer: () => ({ getThreeRenderer: () => renderer }),
      }),
      getLayer: () => ({ getRenderer: () => ({ getThreeScene: () => world }) }),
      getObjects: (name) =>
        (objects[name] || []).map((mesh) => ({
          get3DRendererObject: () => mesh,
        })),
    };
    globalThis.playwrightSceneStack = { getCurrentScene: () => scene };
    globalThis.shadowFixture = {
      renderer,
      world,
      camera,
      car,
      light,
      ground,
      building,
    };
  });
  await page.evaluate(installDrivingShadowCacheProbe, ['Ground', 'Building']);
  const result = await page.evaluate(() => {
    const { renderer, world, camera, car, light, ground, building } =
      shadowFixture;
    const probe = globalThis.playwrightDrivingShadowCache;
    const gl = renderer.getContext();
    const capture = () => {
      renderer.render(world, camera);
      const { drawingBufferWidth: width, drawingBufferHeight: height } = gl;
      const pixels = new Uint8Array(width * height * 4);
      gl.readPixels(0, 0, width, height, gl.RGBA, gl.UNSIGNED_BYTE, pixels);
      if (gl.getError() !== gl.NO_ERROR)
        throw new Error('WebGL shadow test failed');
      return pixels;
    };
    const same = (a, b) => a.every((value, i) => value === b[i]);
    const initial = capture();
    probe.setEnabled(true);
    capture();
    capture();
    const cached = capture();
    car.position.x -= 0.75;
    const movedWithCache = capture();
    light.position.x += 1;
    const changedLight = capture();
    const stats = probe.getStats();
    probe.dispose();
    const changedLightReference = capture();
    light.position.x -= 1;
    const movedReference = capture();
    return {
      fixedEqual: same(initial, cached),
      movedEqual: same(movedReference, movedWithCache),
      movementVisible: !same(initial, movedReference),
      lightEqual: same(changedLight, changedLightReference),
      allStillCastShadows:
        ground.castShadow && building.castShadow && car.castShadow,
      stats,
    };
  });
  expect(result).toMatchObject({
    fixedEqual: true,
    movedEqual: true,
    movementVisible: true,
    lightEqual: true,
    allStillCastShadows: true,
    stats: { shadowPasses: 5, builds: 1, reuses: 2, depthCopies: 3 },
  });
});
