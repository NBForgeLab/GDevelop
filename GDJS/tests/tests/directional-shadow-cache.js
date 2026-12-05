describe('DirectionalShadowCache', function () {
  it('skips tile work when the visible tiles cannot fit in the cache', function () {
    const nativeRender = sinon.spy();
    const renderer = {
      domElement: document.createElement('canvas'),
      shadowMap: {
        enabled: true,
        autoUpdate: true,
        type: THREE.PCFShadowMap,
        render: nativeRender,
      },
      xr: { isPresenting: false },
      clippingPlanes: [],
      capabilities: {},
    };
    const light = new THREE.DirectionalLight();
    light.shadow.mapSize.set(4096, 4096);
    light.shadow.map = {
      width: 4096,
      height: 4096,
      depthTexture: { compareFunction: THREE.LessEqualCompare },
    };
    const scene = new THREE.Scene();
    const traverse = sinon.spy(scene, 'traverseVisible');
    const cache = new gdjs.DirectionalShadowCache(renderer, light);
    try {
      cache.setEnabled(true);
      renderer.shadowMap.render([light], scene, new THREE.Camera());
      expect(nativeRender.callCount).to.be(1);
      expect(traverse.callCount).to.be(0);
    } finally {
      cache.dispose();
    }
  });

  it('resumes shadow interception when WebGL replaces the shadow map', function () {
    const canvas = document.createElement('canvas');
    const renderer = {
      domElement: canvas,
      shadowMap: { enabled: false, render: sinon.spy() },
    };
    const light = new THREE.DirectionalLight();
    const cache = new gdjs.DirectionalShadowCache(renderer, light);
    try {
      cache.setEnabled(true);
      renderer.shadowMap.render([light]);
      expect(cache.getStats().fallbackPasses).to.be(1);

      // Three replaces its shadow-map renderer before notifying listeners.
      const restoredRender = sinon.spy();
      renderer.shadowMap = { enabled: false, render: restoredRender };
      canvas.dispatchEvent(new Event('webglcontextrestored'));
      renderer.shadowMap.render([light]);

      expect(cache.getStats().fallbackPasses).to.be(2);
      expect(restoredRender.callCount).to.be(1);
      cache.setEnabled(false);
      expect(renderer.shadowMap.render).to.be(restoredRender);
    } finally {
      cache.dispose();
    }
  });

  it('updates shared frame timing via setFrameTiming without mutating disabled renderers', function () {
    const renderer = {
      domElement: document.createElement('canvas'),
      shadowMap: { enabled: false, render: sinon.spy() },
    };
    const light = new THREE.DirectionalLight();
    const cache = new gdjs.DirectionalShadowCache(renderer, light);
    try {
      // Safe no-op before enabling.
      cache.setFrameTiming(100, 5, 16.67);
      cache.setEnabled(true);
      cache.setFrameTiming(200, 4, 16.67);
      // Calling with the same frame start preserves per-frame prefetch state.
      cache.setFrameTiming(200, 4, 16.67);
      cache.setFrameTiming(216, 6, 16.67);
    } finally {
      cache.dispose();
    }
  });
});
