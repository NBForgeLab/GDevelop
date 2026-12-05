const { writeFile } = require('node:fs/promises');
const { staticScenery } = require('./driving-shadow-cache');

// This benchmark runs at the end of the preview test. It stops the temporary
// game's loop for the frozen-camera experiments, then the test closes it.
const compareDrivingRender = async (preview, testInfo) => {
  const result = await preview.evaluate(async (scenery) => {
    const stack = globalThis.playwrightSceneStack;
    const scene = stack.getCurrentScene();
    const game = scene.getGame();
    const gameRenderer = game.getRenderer();
    const three = gameRenderer.getThreeRenderer();
    const pixi = gameRenderer.getPIXIRenderer();
    const baseLayer = scene.getLayer('').getRenderer();
    const threeScene = baseLayer.getThreeScene();
    const camera = baseLayer.getThreeCamera();
    const shadowCache = globalThis.playwrightDrivingShadowCache;
    const drivingShadowProjections = shadowCache.getStats();
    shadowCache.setEnabled(null);
    const results = {};
    const nextFrame = () =>
      new Promise((resolve) => requestAnimationFrame(resolve));

    let counters = {};
    const observe = (object, method, key) => {
      const original = object[method];
      object[method] = function (...args) {
        const start = performance.now();
        try {
          return original.apply(this, args);
        } finally {
          counters[key] = (counters[key] || 0) + performance.now() - start;
          counters[key + 'Calls'] = (counters[key + 'Calls'] || 0) + 1;
        }
      };
    };
    observe(scene, 'render', 'sceneRenderMs');
    observe(three, 'render', 'threeMs');
    const renderShadows = three.shadowMap.render;
    three.shadowMap.render = function (...args) {
      const callsBefore = three.info.render.calls;
      try {
        return renderShadows.apply(this, args);
      } finally {
        counters.shadowDrawCalls =
          (counters.shadowDrawCalls || 0) +
          three.info.render.calls -
          callsBefore;
      }
    };
    observe(three.shadowMap, 'render', 'shadowMs');
    observe(three, 'resetState', 'resetMs');
    observe(pixi, 'render', 'pixiMs');

    const step = stack.step;
    let liveSteps = null;
    stack.step = function (...args) {
      const at = performance.now();
      counters = {};
      const active = step.apply(this, args);
      if (liveSteps)
        liveSteps.push({ at, stepMs: performance.now() - at, ...counters });
      return active;
    };
    const measureLive = async (fps) => {
      game.setMaximumFps(fps);
      for (let i = 0; i < 20; i++) await nextFrame();
      liveSteps = [];
      const first = await nextFrame();
      let last = first;
      for (let i = 0; i < 120; i++) last = await nextFrame();
      const steps = liveSteps;
      liveSteps = null;
      return { displayMs: last - first, steps };
    };
    const configuredFps = window.gdjs.projectData.properties.maxFPS;
    results.liveConfigured = await measureLive(configuredFps);
    results.liveUncapped = await measureLive(0);
    game.setMaximumFps(configuredFps);
    gameRenderer.stopGameLoop();

    const measureFrozen = async (draw) => {
      const samples = [];
      let previousFrame;
      for (let i = 0; i < 90; i++) {
        const frame = await nextFrame();
        counters = {};
        const at = performance.now();
        draw();
        if (i >= 20) {
          samples.push({
            frameIntervalMs: frame - previousFrame,
            drawMs: performance.now() - at,
            drawCalls: three.info.render.calls,
            triangles: three.info.render.triangles,
            ...counters,
          });
        }
        previousFrame = frame;
      }
      return samples;
    };
    const drawScene = () => scene.render();
    results.frozenBaseline = await measureFrozen(drawScene);

    // Keep the test's batching isolated from game objects and animation. This
    // probe only replaces the render representation of known static scenery.
    const { Matrix4, Vector3, InstancedMesh, Object3D } = globalThis.THREE;
    const clusters = new Map();
    const xAxis = new Vector3();
    const yAxis = new Vector3();
    const zAxis = new Vector3();
    const position = new Vector3();
    const cellSize = 1600;
    threeScene.updateMatrixWorld();
    // The layer scene applies GDevelop's unit scale and mirrors the Y axis.
    // Batches are children of the same scene and need scene-local transforms.
    const inverseScene = threeScene.matrixWorld.clone().invert();
    const sceneLocal = new Matrix4();
    for (const name of scenery) {
      for (const object of scene.getObjects(name)) {
        const root = object.get3DRendererObject();
        if (!root) continue;
        let ancestor = root.parent;
        while (ancestor?.visible && ancestor !== threeScene)
          ancestor = ancestor.parent;
        if (ancestor !== threeScene) continue;
        position
          .setFromMatrixPosition(root.matrixWorld)
          .applyMatrix4(inverseScene);
        const cell = [
          Math.floor(position.x / cellSize),
          Math.floor(position.y / cellSize),
        ];
        root.traverseVisible((mesh) => {
          const material = mesh.material;
          if (
            mesh.type !== 'Mesh' ||
            mesh.children.length ||
            !mesh.frustumCulled ||
            !material?.visible ||
            material.transparent ||
            material.transmission > 0 ||
            material.polygonOffset ||
            material.onBeforeCompile !==
              globalThis.THREE.Material.prototype.onBeforeCompile ||
            Array.isArray(material) ||
            Object.keys(mesh.geometry.morphAttributes).length ||
            mesh.customDepthMaterial ||
            mesh.customDistanceMaterial ||
            mesh.onBeforeRender !== Object3D.prototype.onBeforeRender ||
            mesh.onAfterRender !== Object3D.prototype.onAfterRender ||
            mesh.onBeforeShadow !== Object3D.prototype.onBeforeShadow ||
            mesh.onAfterShadow !== Object3D.prototype.onAfterShadow
          )
            return;
          for (
            let parent = mesh.parent;
            parent !== threeScene;
            parent = parent.parent
          ) {
            if (parent.isGroup && parent.renderOrder !== 0) return;
          }

          sceneLocal.multiplyMatrices(inverseScene, mesh.matrixWorld);
          const determinant = sceneLocal.determinant();
          // The instanced normal shader assumes orthogonal instance axes.
          // Reflect the whole batch when needed to preserve winding in Three.
          if (!Number.isFinite(determinant) || determinant === 0) return;
          sceneLocal.extractBasis(xAxis, yAxis, zAxis);
          xAxis.normalize();
          yAxis.normalize();
          zAxis.normalize();
          if (
            Math.max(
              Math.abs(xAxis.dot(yAxis)),
              Math.abs(xAxis.dot(zAxis)),
              Math.abs(yAxis.dot(zAxis)),
            ) > 1e-10
          )
            return;
          const handedness = Math.sign(determinant);
          const key = [
            ...cell,
            mesh.geometry.id,
            material.id,
            handedness,
            mesh.castShadow,
            mesh.receiveShadow,
            mesh.layers.mask,
            mesh.renderOrder,
          ].join('/');
          if (!clusters.has(key)) clusters.set(key, { handedness, meshes: [] });
          clusters.get(key).meshes.push(mesh);
        });
      }
    }

    const batches = [];
    for (const { handedness, meshes } of clusters.values()) {
      if (meshes.length < 2) continue;
      const first = meshes[0];
      const batch = new InstancedMesh(
        first.geometry,
        first.material,
        meshes.length,
      );
      batch.scale.x = handedness;
      batch.castShadow = first.castShadow;
      batch.receiveShadow = first.receiveShadow;
      batch.layers.mask = first.layers.mask;
      batch.renderOrder = first.renderOrder;
      batch.updateMatrix();
      const inverse = batch.matrix.clone().invert().multiply(inverseScene);
      const local = new Matrix4();
      for (let i = 0; i < meshes.length; i++) {
        batch.setMatrixAt(
          i,
          local.multiplyMatrices(inverse, meshes[i].matrixWorld),
        );
      }
      batch.instanceMatrix.needsUpdate = true;
      batch.computeBoundingSphere();
      batches.push({ batch, meshes });
    }

    const gl = three.getContext();
    const width = gl.drawingBufferWidth;
    const height = gl.drawingBufferHeight;
    const capture = () => {
      if (gl.isContextLost())
        throw new Error('The preview WebGL context was lost');
      // Separate a framebuffer read failure from a previously queued GL error.
      for (let i = 0; i < 16 && gl.getError() !== gl.NO_ERROR; i++) {}
      drawScene();
      const pixels = new Uint8Array(width * height * 4);
      const drawError = gl.getError();
      const previousRead = gl.getParameter(gl.READ_FRAMEBUFFER_BINDING);
      gl.bindFramebuffer(gl.READ_FRAMEBUFFER, null);
      try {
        gl.readPixels(0, 0, width, height, gl.RGBA, gl.UNSIGNED_BYTE, pixels);
      } finally {
        gl.bindFramebuffer(gl.READ_FRAMEBUFFER, previousRead);
      }
      const error = gl.getError();
      if (error !== gl.NO_ERROR) {
        throw new Error(
          'Could not read the preview framebuffer. WebGL error ' + error,
        );
      }
      if (drawError !== gl.NO_ERROR) drawErrors.add(drawError);
      return pixels;
    };
    const drawErrors = new Set();
    const comparePixels = (a, b) => {
      let differentPixels = 0;
      let pixelsOverOne = 0;
      let maxChannelDelta = 0;
      let litPixels = 0;
      for (let i = 0; i < a.length; i += 4) {
        if (a[i] || a[i + 1] || a[i + 2]) litPixels++;
        const delta = Math.max(
          Math.abs(a[i] - b[i]),
          Math.abs(a[i + 1] - b[i + 1]),
          Math.abs(a[i + 2] - b[i + 2]),
          Math.abs(a[i + 3] - b[i + 3]),
        );
        if (delta > 0) differentPixels++;
        if (delta > 1) pixelsOverOne++;
        maxChannelDelta = Math.max(maxChannelDelta, delta);
      }
      return { differentPixels, pixelsOverOne, maxChannelDelta, litPixels };
    };
    const before = capture();
    let instancedPixels;
    try {
      for (const { batch, meshes } of batches) {
        threeScene.add(batch);
        for (const mesh of meshes) mesh.visible = false;
      }
      results.frozenInstanced = await measureFrozen(drawScene);
      instancedPixels = comparePixels(before, capture());
    } finally {
      for (const { batch, meshes } of batches) {
        threeScene.remove(batch);
        batch.dispose();
        for (const mesh of meshes) mesh.visible = true;
      }
    }
    results.frozenBaselineRepeat = await measureFrozen(drawScene);
    const referencePixels = comparePixels(before, capture());
    const instancing = {
      batches: batches.length,
      meshes: batches.reduce((sum, entry) => sum + entry.meshes.length, 0),
      shadowCastingMeshes: batches.reduce(
        (sum, entry) =>
          sum + (entry.batch.castShadow ? entry.meshes.length : 0),
        0,
      ),
      width,
      height,
      instancedPixels,
      referencePixels,
    };

    // Compare a full redraw with static depth reuse. Move the car relative to
    // the held camera so the candidate must update its dynamic shadow.
    shadowCache.resetStats();
    shadowCache.setEnabled(true);
    results.frozenMixedShadowCache = await measureFrozen(drawScene);
    const mixedPixels = comparePixels(before, capture());
    const car = scene.getObjects('Player')[0]?.get3DRendererObject();
    if (!car) throw new Error('Missing the city car renderer');
    const originalX = car.position.x;
    let movedCar;
    try {
      car.position.x = originalX + 140;
      const mixed = capture();
      shadowCache.setEnabled(null);
      const full = capture();
      movedCar = {
        mixedAgainstFull: comparePixels(full, mixed),
        changedFromOriginal: comparePixels(before, full),
      };
    } finally {
      car.position.x = originalX;
      shadowCache.setEnabled(null);
    }
    const mixedShadowCache = {
      frozenPixels: mixedPixels,
      movedCar,
      ...shadowCache.getStats(),
    };

    // Reuse the already built shadow map at this exact camera position.
    drawScene();
    three.shadowMap.autoUpdate = false;
    results.frozenCachedShadows = await measureFrozen(drawScene);
    three.shadowMap.autoUpdate = true;

    // Resume with a stock Three-only pass on the same scene, camera and context.
    // Clear the state once after the last Pixi draw, then leave it to Three.
    three.resetState();
    results.frozenDirectThree = await measureFrozen(() => {
      three.info.reset();
      three.clear();
      three.render(threeScene, camera);
    });
    shadowCache.dispose();
    return {
      configuredFps,
      drivingShadowProjections,
      instancing,
      mixedShadowCache,
      drawErrors: [...drawErrors],
      results,
    };
  }, staticScenery);
  const file = testInfo.outputPath('city-driving-comparison.json');
  await writeFile(file, JSON.stringify(result, null, 2));
  await testInfo.attach('Driving render comparison', {
    path: file,
    contentType: 'application/json',
  });
};

module.exports = { compareDrivingRender };
