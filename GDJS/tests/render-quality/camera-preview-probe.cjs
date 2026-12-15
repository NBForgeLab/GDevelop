// A capability probe for the installed Pixi bundles. Keep the destructive
// root-ownership check last, in a disposable browser context.
const assert = require('node:assert/strict');
const path = require('node:path');
const {
  chromium,
} = require('../../../newIDE/e2e-tests/node_modules/playwright');

async function probe() {
  const browser = await chromium.launch({ channel: 'chrome', headless: true });
  try {
    const page = await browser.newPage();
    for (const file of ['pixi.js', 'pixi-3d.js']) {
      await page.addScriptTag({
        path: path.resolve(
          __dirname,
          '../../../newIDE/app/resources/GDJS/Runtime/pixi-renderers',
          file
        ),
      });
    }
    return await page.evaluate(async () => {
      const size = { width: 640, height: 360, antialias: true };
      const renderer = await PIXI.autoDetectRenderer({
        ...size,
        preference: 'webgl',
        preserveDrawingBuffer: true,
      });
      const view = new PIXI3D.View3D({
        ...size,
        autoResize: false,
        toneMapping: 'none',
        background: 0,
      });
      view.camera.position.z = 5;
      const cube = new PIXI3D.Mesh3D({
        geometry: new PIXI3D.CubeGeometry(),
        material: new PIXI3D.FlatMaterial({ baseColor: 0xff6020 }),
      });
      cube.position.x = 0.7;
      view.root.addChild(cube);
      const texture = PIXI.RenderTexture.create(size);
      const camera = new PIXI3D.Camera3D({ renderTexture: texture });
      camera.position.z = 5;
      view.root.addChild(camera);
      const pass = new PIXI3D.MeshPass({ name: 'opaque', camera });
      const bloom = new PIXI3D.BloomEffect({
        threshold: 0.02,
        intensity: 3,
        radius: 0.8,
      });
      function captureMain() {
        renderer.render(view);
        const main = new Uint8Array(size.width * size.height * 4);
        const gl = renderer.gl;
        gl.readPixels(
          0,
          0,
          size.width,
          size.height,
          gl.RGBA,
          gl.UNSIGNED_BYTE,
          main
        );
        return main;
      }
      function capture() {
        const main = captureMain();
        return { main, feed: renderer.extract.pixels(texture).pixels.slice() };
      }
      function changed(a, b) {
        let count = 0;
        for (let i = 0; i < a.length; i += 4) {
          for (let channel = i; channel < i + 3; channel++) {
            if (Math.abs(a[channel] - b[channel]) > 3) {
              count++;
              break;
            }
          }
        }
        return count;
      }
      const initial = captureMain();
      view.passes = [pass];
      const base = capture();
      // A small cube hidden behind the first from +Z, visible from -Z.
      const rear = new PIXI3D.Mesh3D({
        geometry: cube.geometry,
        material: new PIXI3D.FlatMaterial({ baseColor: 0x20ffaa }),
      });
      rear.position.set(0.98, 0, -2);
      rear.scale.set(0.4, 0.4, 0.4);
      view.root.addChild(rear);
      const occluded = capture();
      rear.visible = false;
      const translucent = new PIXI3D.Mesh3D({
        geometry: cube.geometry,
        material: new PIXI3D.FlatMaterial({
          baseColor: 0x40c0ff,
          alphaMode: 'blend',
          alpha: 0.5,
        }),
      });
      translucent.position.set(-0.7, 0, 0);
      view.root.addChild(translucent);
      const opaqueOnly = capture();
      view.passes = [
        pass,
        new PIXI3D.MeshPass({
          name: 'transparent',
          camera,
          sort: 'distance',
        }),
      ];
      const combined = capture();
      translucent.visible = false;
      view.passes = [pass, bloom];
      const lit = capture();
      camera.position.z = -5;
      camera.lookAt({ x: 0, y: 0, z: 0 });
      const reverse = capture();
      rear.visible = true;
      const revealed = capture();
      rear.visible = false;
      const beforeResize = camera.projection.elements[0];
      const mainBeforeResize = view.camera.projection.elements[0];
      texture.resize(320, 360);
      const resized = capture();
      const aspectScale = camera.projection.elements[0] / beforeResize;
      const mainScale = view.camera.projection.elements[0] / mainBeforeResize;
      // The feed alone has this viewport. Read the actual WebGL attachments
      // during draws, before extraction resolves the multisampled target.
      function inspectFeed() {
        const gl = renderer.gl;
        const draws = [];
        const restore = [];
        for (const method of [
          'drawElements',
          'drawArrays',
          'drawElementsInstanced',
          'drawArraysInstanced',
        ]) {
          const original = gl[method];
          restore.push(() => {
            gl[method] = original;
          });
          gl[method] = function (...args) {
            const [, , width, height] = gl.getParameter(gl.VIEWPORT);
            if (
              width === 320 &&
              height === 360 &&
              gl.getParameter(gl.DRAW_FRAMEBUFFER_BINDING)
            ) {
              const property = (key) =>
                gl.getFramebufferAttachmentParameter(
                  gl.DRAW_FRAMEBUFFER,
                  gl.COLOR_ATTACHMENT0,
                  key
                );
              draws.push({
                samples: gl.getParameter(gl.SAMPLES),
                bits: property(gl.FRAMEBUFFER_ATTACHMENT_RED_SIZE),
                float:
                  property(gl.FRAMEBUFFER_ATTACHMENT_COMPONENT_TYPE) ===
                  gl.FLOAT,
              });
            }
            return original.apply(gl, args);
          };
        }
        try {
          renderer.render(view);
          return draws;
        } finally {
          for (const reset of restore) reset();
        }
      }
      const standardDraws = inspectFeed();
      const hdr = PIXI.RenderTexture.create({
        ...size,
        width: 320,
        format: 'rgba16float',
      });
      camera.renderTexture = hdr;
      view.passes = [new PIXI3D.MeshPass({ name: 'opaque', camera }), bloom];
      const hdrDraws = inspectFeed();
      view.passes = [];
      view.root.removeChild(camera);
      camera.destroy();
      texture.destroy(true);
      hdr.destroy(true);
      const closed = captureMain();
      const ownedBefore = cube.view3d === view;
      const second = new PIXI3D.View3D({
        root: view.root,
        ...size,
        autoResize: false,
      });
      return {
        standardDraws,
        hdrDraws,
        mainBloomPixels: changed(base.main, lit.main),
        feedBloomPixels: changed(base.feed, lit.feed),
        hiddenPixels: changed(base.feed, occluded.feed),
        revealedPixels: changed(reverse.feed, revealed.feed),
        mainTransparentPixels: changed(base.main, combined.main),
        feedOpaqueOnlyPixels: changed(base.feed, opaqueOnly.feed),
        feedTransparentPixels: changed(base.feed, combined.feed),
        mainReversePixels: changed(lit.main, reverse.main),
        feedReversePixels: changed(lit.feed, reverse.feed),
        resizedFeedPixels: resized.feed.length / 4,
        mainResizePixels: changed(reverse.main, resized.main),
        mainOpenPixels: changed(initial, base.main),
        mainClosePixels: changed(initial, closed),
        aspectScale,
        mainScale,
        ownedBefore,
        movedToSecond: cube.view3d === second && cube.view3d !== view,
      };
    });
  } finally {
    await browser.close();
  }
}

probe()
  .then((result) => {
    console.log(result);
    assert(result.ownedBefore && result.mainBloomPixels > 0);
    assert.equal(result.hiddenPixels, 0);
    assert(result.revealedPixels > 0 && result.mainTransparentPixels > 0);
    assert.equal(result.feedTransparentPixels, result.mainTransparentPixels);
    assert(result.feedReversePixels > 0 && result.mainReversePixels === 0);
    assert.equal(result.resizedFeedPixels, 320 * 360);
    assert(Math.abs(result.aspectScale - 2) < 1e-5);
    assert.equal(result.mainScale, 1);
    assert.equal(
      result.mainResizePixels + result.mainOpenPixels + result.mainClosePixels,
      0
    );
    if (process.argv.includes('--require-parity')) {
      assert.equal(
        result.feedBloomPixels,
        result.mainBloomPixels,
        'The additional camera did not receive the same bloom response'
      );
    }
  })
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  });
