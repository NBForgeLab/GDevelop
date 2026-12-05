const { writeFile } = require('node:fs/promises');
const { expect } = require('@playwright/test');

const measureWorldShadowTiles = async (preview, testInfo) => {
  const report = await preview.evaluate(async () => {
    const scene = globalThis.playwrightSceneStack.getCurrentScene();
    const layer = scene.getLayer('');
    const world = layer.getRenderer().getThreeScene();
    const light = world.children.find((object) => object.isDirectionalLight);
    const renderer = scene.getGame().getRenderer().getThreeRenderer();
    const cache = globalThis.gdjs.DirectionalShadowCache;
    const stats = () => cache.getStats(renderer, light);
    const initiallyEnabled = !!stats();
    const nextFrame = () =>
      new Promise((resolve) => requestAnimationFrame(resolve));
    const gl = renderer.getContext();
    const initialClipping = renderer.localClippingEnabled;
    const originalRender = scene.render;
    const { drawingBufferWidth: width, drawingBufferHeight: height } = gl;
    const mobile = [];
    const comparisons = [];
    let current;
    scene.render = function (...args) {
      const start = performance.now();
      originalRender.apply(this, args);
      if (current)
        current.push({
          at: start,
          ms: performance.now() - start,
          calls: renderer.info.render.calls,
        });
    };
    const capture = () => {
      for (let i = 0; i < 16 && gl.getError() !== gl.NO_ERROR; i++) {}
      const start = performance.now();
      originalRender.call(scene);
      const ms = performance.now() - start;
      const calls = renderer.info.render.calls;
      const beforeRead = gl.getParameter(gl.READ_FRAMEBUFFER_BINDING);
      const pixels = new Uint8Array(width * height * 4);
      gl.bindFramebuffer(gl.READ_FRAMEBUFFER, null);
      try {
        gl.readPixels(0, 0, width, height, gl.RGBA, gl.UNSIGNED_BYTE, pixels);
      } finally {
        gl.bindFramebuffer(gl.READ_FRAMEBUFFER, beforeRead);
      }
      const error = gl.getError();
      if (error)
        throw Error('WebGL error while comparing tiled shadows: ' + error);
      return { pixels, ms, calls };
    };
    try {
      layer.setEffectBooleanParameter(
        'DirectionalLight',
        'cacheStaticShadows',
        true,
      );
      for (let i = 0; i < 42; i++) await nextFrame();
      for (let block = 0; block < 6; block++) {
        const tiled = block % 2 === 0;
        // This scene has no clipping planes. Toggling support exercises the
        // cache's fallback without losing warm tiles between blocks.
        renderer.localClippingEnabled = !tiled;
        for (let i = 0; i < 12; i++) await nextFrame();
        const before = stats();
        const startLight = light.position.toArray();
        const frames = [];
        const start = await nextFrame();
        current = frames;
        let end = start;
        for (let i = 0; i < 36; i++) end = await nextFrame();
        current = null;
        const after = stats();
        mobile.push({
          tiled,
          durationMs: end - start,
          before,
          after,
          startLight,
          endLight: light.position.toArray(),
          frames,
        });

        {
          // Alternate the order of two redraws at the exact same camera pose.
          let expected;
          if (!tiled) expected = capture();
          renderer.localClippingEnabled = false;
          const cachedBefore = stats().cachedPasses;
          const actual = capture();
          const usedCache = stats().cachedPasses > cachedBefore;
          renderer.localClippingEnabled = true;
          if (tiled) expected = capture();
          let maxDelta = 0;
          let different = 0;
          let overOne = 0;
          let overEight = 0;
          for (let j = 0; j < actual.pixels.length; j += 4) {
            const delta = Math.max(
              Math.abs(actual.pixels[j] - expected.pixels[j]),
              Math.abs(actual.pixels[j + 1] - expected.pixels[j + 1]),
              Math.abs(actual.pixels[j + 2] - expected.pixels[j + 2]),
            );
            maxDelta = Math.max(maxDelta, delta);
            if (delta) different++;
            if (delta > 1) overOne++;
            if (delta > 8) overEight++;
          }
          comparisons.push({
            usedCache,
            maxDelta,
            different,
            overOne,
            overEight,
            tiledMs: actual.ms,
            referenceMs: expected.ms,
            tiledCalls: actual.calls,
            referenceCalls: expected.calls,
          });
        }
      }
      return {
        width,
        height,
        initiallyEnabled,
        mobile,
        comparisons,
        totals: stats(),
      };
    } finally {
      renderer.localClippingEnabled = initialClipping;
      layer.setEffectBooleanParameter(
        'DirectionalLight',
        'cacheStaticShadows',
        initiallyEnabled,
      );
      scene.render = originalRender;
    }
  });
  const file = testInfo.outputPath('city-driving-shadow-tiles.json');
  await writeFile(file, JSON.stringify(report, null, 2));
  await testInfo.attach('World-aligned shadow tiles', {
    path: file,
    contentType: 'application/json',
  });
  expect(report.totals.cachedPasses).toBeGreaterThan(0);
  expect(report.totals.reusedTiles).toBeGreaterThan(
    report.totals.renderedTiles,
  );
  const cachedComparisons = report.comparisons.filter(
    ({ usedCache }) => usedCache,
  );
  expect(cachedComparisons.length).toBeGreaterThanOrEqual(3);
  const pixels = report.width * report.height;
  for (const comparison of cachedComparisons) {
    // Allow sparse depth-rounding differences at shadow edges.
    expect(comparison.overOne, JSON.stringify(comparison)).toBeLessThanOrEqual(
      Math.ceil(pixels * 0.0001),
    );
    expect(comparison.overEight, JSON.stringify(comparison)).toBeLessThanOrEqual(
      Math.ceil(pixels * 0.00001),
    );
  }
  return report.initiallyEnabled;
};

module.exports = { measureWorldShadowTiles };
