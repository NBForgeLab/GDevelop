// Executed in the city preview. Keep the WebGL prototype in the benchmark so
// it cannot affect other games or depend on undocumented Three.js state there.
function installDrivingShadowCacheProbe(scenery) {
  const scene = globalThis.playwrightSceneStack.getCurrentScene();
  const renderer = scene.getGame().getRenderer().getThreeRenderer();
  const shadowMap = renderer.shadowMap;
  const THREE = globalThis.THREE;
  const gl = renderer.getContext();
  const world = scene.getLayer('').getRenderer().getThreeScene();
  const staticCasters = new Set();
  for (const name of scenery) {
    for (const object of scene.getObjects(name)) {
      object.get3DRendererObject()?.traverse((mesh) => {
        if (mesh.type === 'Mesh' && mesh.castShadow) staticCasters.add(mesh);
      });
    }
  }
  let stats;
  let enabled = null;
  let previousProjection;
  const car = scene.getObjects('Player')[0]?.get3DRendererObject();
  const previousCar = new THREE.Matrix4();
  let cachedTarget = null;
  let cachedProjection;
  let cachedCasters;
  let excludedStaticCasters = [];
  const originalRender = shadowMap.render;
  const originalClear = renderer.clear;

  const resetStats = () => {
    stats = {
      shadowPasses: 0,
      sameProjection: 0,
      sameProjectionWithCarChange: 0,
      builds: 0,
      reuses: 0,
      depthCopies: 0,
      staticCasters: staticCasters.size,
    };
    previousProjection = undefined;
  };
  resetStats();

  const isVisibleCaster = (mesh, camera) => {
    if (!mesh.castShadow || !mesh.layers.test(camera.layers)) return false;
    for (let object = mesh; object?.visible; object = object.parent) {
      if (object === world) return true;
    }
    return false;
  };

  const staticCastersMatch = (camera) => {
    let visible = 0;
    for (const mesh of staticCasters) {
      if (!isVisibleCaster(mesh, camera)) continue;
      visible++;
      if (!cachedCasters.get(mesh)?.equals(mesh.matrixWorld)) return false;
    }
    return visible === cachedCasters.size;
  };

  const snapshotStaticCasters = (camera) => {
    const matrices = new Map();
    for (const mesh of staticCasters) {
      if (isVisibleCaster(mesh, camera))
        matrices.set(mesh, mesh.matrixWorld.clone());
    }
    return matrices;
  };

  // Three's PCF path stores native depth in two same-format framebuffers.
  // Keep one copy for static geometry. Clear the live target as usual, seed
  // it with static depth, then let Three depth-test the dynamic geometry.
  const copyDepth = (source, target) => {
    const sourceFramebuffer =
      renderer.properties.get(source).__webglFramebuffer;
    const targetFramebuffer =
      renderer.properties.get(target).__webglFramebuffer;
    if (!sourceFramebuffer || !targetFramebuffer) {
      throw new Error('Expected two initialized Three.js shadow framebuffers');
    }
    const { width, height } = source;
    renderer.state.bindFramebuffer(gl.READ_FRAMEBUFFER, sourceFramebuffer);
    try {
      gl.blitFramebuffer(
        0,
        0,
        width,
        height,
        0,
        0,
        width,
        height,
        gl.DEPTH_BUFFER_BIT,
        gl.NEAREST,
      );
    } finally {
      renderer.state.bindFramebuffer(gl.READ_FRAMEBUFFER, targetFramebuffer);
    }
    stats.depthCopies++;
  };

  const withoutCasters = (excluded, callback) => {
    for (const mesh of excluded) mesh.castShadow = false;
    try {
      callback();
    } finally {
      for (const mesh of excluded) mesh.castShadow = true;
    }
  };

  shadowMap.render = function (lights, renderScene, camera) {
    const renderAll = () =>
      originalRender.call(this, lights, renderScene, camera);
    const [light] = lights;
    if (
      enabled === null ||
      renderScene !== world ||
      !this.enabled ||
      !this.autoUpdate ||
      this.type !== THREE.PCFShadowMap ||
      lights.length !== 1 ||
      !light.isDirectionalLight ||
      !light.shadow.autoUpdate
    )
      return renderAll();

    const shadow = light.shadow;
    const projection = JSON.stringify([
      light.id,
      ...light.matrixWorld.elements,
      ...light.target.matrixWorld.elements,
      ...shadow.camera.projectionMatrix.elements,
      ...shadow.camera.up.toArray(),
      ...shadow.mapSize.toArray(),
      shadow.camera.coordinateSystem,
      renderer.state.buffers.depth.getReversed(),
      camera.layers.mask,
    ]);
    const sameProjection = previousProjection === projection;
    stats.shadowPasses++;
    if (sameProjection) {
      stats.sameProjection++;
      if (car && !previousCar.equals(car.matrixWorld)) {
        stats.sameProjectionWithCarChange++;
      }
    }
    previousProjection = projection;
    if (car) previousCar.copy(car.matrixWorld);

    // A changed projection uses the original pass. Build the static cache
    // only when there's evidence the projection is stable.
    const liveTarget = shadow.map;
    if (!enabled || !sameProjection || !liveTarget || shadow.needsUpdate)
      return renderAll();

    if (cachedProjection !== projection || !staticCastersMatch(camera)) {
      if (
        cachedTarget &&
        (cachedTarget.width !== liveTarget.width ||
          cachedTarget.height !== liveTarget.height)
      ) {
        cachedTarget.dispose();
        cachedTarget = null;
      }
      const dynamicCasters = [];
      world.traverseVisible((mesh) => {
        if (
          mesh.castShadow &&
          (mesh.isMesh || mesh.isLine || mesh.isPoints) &&
          !staticCasters.has(mesh)
        )
          dynamicCasters.push(mesh);
      });
      const casters = snapshotStaticCasters(camera);
      shadow.map = cachedTarget;
      try {
        withoutCasters(dynamicCasters, renderAll);
        cachedTarget = shadow.map;
      } finally {
        shadow.map = liveTarget;
      }
      cachedProjection = projection;
      cachedCasters = casters;
      excludedStaticCasters = [...casters.keys()];
      stats.builds++;
    } else {
      stats.reuses++;
    }
    renderer.clear = function (...args) {
      originalClear.apply(this, args);
      if (this.getRenderTarget() === liveTarget)
        copyDepth(cachedTarget, liveTarget);
    };
    try {
      return withoutCasters(excludedStaticCasters, renderAll);
    } finally {
      renderer.clear = originalClear;
    }
  };
  globalThis.playwrightDrivingShadowCache = {
    setEnabled(value) {
      enabled = value;
    },
    resetStats,
    getStats() {
      return { ...stats };
    },
    dispose() {
      shadowMap.render = originalRender;
      cachedTarget?.dispose();
      delete globalThis.playwrightDrivingShadowCache;
    },
  };
}

// The scene's parked SUVs and vans have dynamic physics bodies. They can
// move on collision, so only verified fixed scenery belongs in the cache.
const staticScenery = [
  'LargeBuildingA',
  'LargeBuildingF',
  'CommonTree',
  'RoadStraight',
  'RoadCrossroadPath',
  'RoadIntersectionPath',
  'RoadBend',
  'RoadSlantCurve',
  'Grass',
];

module.exports = { installDrivingShadowCacheProbe, staticScenery };
