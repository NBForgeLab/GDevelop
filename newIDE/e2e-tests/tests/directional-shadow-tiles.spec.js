const path = require('node:path');
const { expect, test } = require('@playwright/test');

test.use({
  launchOptions: {
    args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'],
  },
});

test('reuses world shadow tiles while the camera moves', async ({
  page,
}, testInfo) => {
  test.skip(
    testInfo.project.name !== 'web',
    'This WebGL fixture runs in Chromium.',
  );
  await page.setContent('<main></main>');
  const repo = path.resolve(__dirname, '../../..');
  await page.addScriptTag({
    path: path.join(repo, 'GDJS/Runtime/pixi-renderers/three.js'),
  });
  await page.evaluate(() => {
    globalThis.gdjs = {};
  });
  const { build } = require(path.join(repo, 'GDJS/node_modules/esbuild'));
  const { outputFiles } = await build({
    entryPoints: [path.join(repo, 'Extensions/3D/DirectionalShadowCache.ts')],
    write: false,
  });
  await page.addScriptTag({ content: outputFiles[0].text });
  const result = await page.evaluate(async () => {
    const renderer = new THREE.WebGLRenderer();
    renderer.setSize(240, 180);
    renderer.autoClear = false;
    renderer.shadowMap.enabled = true;
    document.querySelector('main').append(renderer.domElement);
    const world = new THREE.Scene();
    const light = new THREE.DirectionalLight(0xffffff, 2);
    light.castShadow = true;
    light.shadow.mapSize.set(512, 512);
    Object.assign(light.shadow.camera, {
      left: -8,
      right: 8,
      bottom: -8,
      top: 8,
      near: 1,
      far: 60,
    });
    light.shadow.camera.updateProjectionMatrix();
    light.shadow.camera.up.set(0, 0, 1);
    world.add(light, light.target, new THREE.AmbientLight(0xffffff, 0.4));
    const camera = new THREE.PerspectiveCamera(45, 240 / 180, 0.1, 100);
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
    const ground = makeBox(0, -0.2, 20, 0.2, 20);
    const buildings = [-7, -3, 1, 4, 7, 17].map((x) =>
      makeBox(x, 0.8, 1.5, 1.6, 1.5),
    );
    buildings[2].frustumCulled = false;
    buildings[2].geometry.boundingSphere = new THREE.Sphere(
      new THREE.Vector3(0, 500, 0),
      0.01,
    );
    const movingParent = new THREE.Group();
    world.add(movingParent);
    movingParent.add(buildings[4]);
    const car = makeBox(-1, 0.4, 1, 0.8, 1);
    const cache = new gdjs.DirectionalShadowCache(renderer, light);
    const gl = renderer.getContext();
    const capture = () => {
      renderer.clear();
      renderer.render(world, camera);
      const pixels = new Uint8Array(240 * 180 * 4);
      gl.readPixels(0, 0, 240, 180, gl.RGBA, gl.UNSIGNED_BYTE, pixels);
      const error = gl.getError();
      if (error) throw Error('WebGL error ' + error);
      return pixels;
    };
    const poses = [];
    const texel = 16 / 512;
    const pose = (index) => {
      const x = index * 13 * texel;
      light.position.set(x, 30 + index * 0.07, 0);
      light.target.position.set(x, -5 + index * 0.07, 0);
      camera.position.set(x + 4, 7, 10);
      camera.lookAt(x, 0, 0);
      car.position.x = x - 2;
    };
    for (let i = 0; i < 36; i++) {
      pose(i);
      poses.push(capture());
    }
    cache.setEnabled(true);
    for (const building of buildings) {
      gdjs.DirectionalShadowCache.setStaticCaster(building, true);
    }
    pose(1);
    for (let i = 0; i < 10; i++) capture();
    const earlyCachedPasses = cache.getStats().cachedPasses;
    let maxDifference = 0;
    let significantPixels = 0;
    const compare = (actual, reference) => {
      for (let j = 0; j < actual.length; j += 4) {
        const difference = Math.max(
          Math.abs(actual[j] - reference[j]),
          Math.abs(actual[j + 1] - reference[j + 1]),
          Math.abs(actual[j + 2] - reference[j + 2]),
        );
        if (difference > 1) significantPixels++;
        maxDifference = Math.max(maxDifference, difference);
      }
    };
    const crossTileBoundary = (cpuBudgetMs) => {
      cache.setEnabled(false);
      cache.setEnabled(true);
      const before = cache.getStats();
      for (let i = 0; i < 36; i++) {
        pose(i);
        const sample = gdjs.DirectionalShadowCache.beginFrame(
          renderer,
          cpuBudgetMs,
        );
        compare(capture(), poses[i]);
        gdjs.DirectionalShadowCache.endFrame(sample);
      }
      const after = cache.getStats();
      return {
        warmingPasses: after.warmingPasses - before.warmingPasses,
        prefetchedTiles: after.prefetchedTiles - before.prefetchedTiles,
        prefetchHits: after.prefetchHits - before.prefetchHits,
      };
    };
    const busy = crossTileBoundary(0);
    const withHeadroom = crossTileBoundary(50);
    // Move a caster after it was promoted and compare at the same camera pose.
    pose(20);
    movingParent.position.y += 1.1;
    const moved = capture();
    renderer.localClippingEnabled = true;
    const movedReference = capture();
    renderer.localClippingEnabled = false;
    compare(moved, movedReference);
    const movedVisible = movedReference.some(
      (value, i) => value !== poses[20][i],
    );

    // A change in light direction leaves the current texel lattice.
    light.target.position.z += 2.3;
    const changedLight = capture();
    renderer.localClippingEnabled = true;
    compare(changedLight, capture());
    const stats = cache.getStats();

    renderer.localClippingEnabled = false;
    light.target.position.z -= 2.3;
    pose(20);
    const onContextEvent = (eventName) =>
      new Promise((resolve, reject) => {
        const timer = setTimeout(
          () => reject(new Error('WebGL did not dispatch ' + eventName)),
          10_000,
        );
        renderer.domElement.addEventListener(
          eventName,
          () => {
            clearTimeout(timer);
            resolve();
          },
          { once: true },
        );
      });
    const contextLost = onContextEvent('webglcontextlost');
    renderer.forceContextLoss();
    await contextLost;
    // Let Chromium finish dispatching the loss before requesting restoration.
    await new Promise((resolve) => setTimeout(resolve, 0));
    const contextRestored = onContextEvent('webglcontextrestored');
    renderer.forceContextRestore();
    await contextRestored;
    for (let frame = 0; frame < 32; frame++) capture();
    const restoredCachedPasses =
      cache.getStats().cachedPasses - stats.cachedPasses;
    const restored = capture();
    renderer.localClippingEnabled = true;
    compare(restored, capture());
    cache.dispose();
    return {
      significantPixels,
      maxDifference,
      movedVisible,
      earlyCachedPasses,
      busy,
      withHeadroom,
      stats,
      restoredCachedPasses,
      allCast: [ground, ...buildings, car].every((mesh) => mesh.castShadow),
    };
  });
  expect(result.stats.reusedTiles, JSON.stringify(result)).toBeGreaterThan(
    result.stats.renderedTiles,
  );
  expect(result.stats.renderedTiles).toBeGreaterThan(0);
  expect(result.earlyCachedPasses).toBeGreaterThan(0);
  expect(result.busy.prefetchedTiles).toBe(0);
  expect(result.withHeadroom.prefetchHits).toBeGreaterThan(0);
  expect(result.withHeadroom.warmingPasses).toBeLessThan(
    result.busy.warmingPasses,
  );
  expect(result.restoredCachedPasses).toBeGreaterThan(0);
  expect(result.significantPixels).toBe(0);
  expect(result.movedVisible).toBe(true);
  expect(result.allCast).toBe(true);
  await testInfo.attach('Shadow tile crossing results', {
    body: JSON.stringify(result, null, 2),
    contentType: 'application/json',
  });
});
