// @ts-check

describe('Scene3D::DirectionalLight', () => {
  /** @type {gdjs.RuntimeGame | null} */
  let runtimeGame = null;
  /** @type {gdjs.RuntimeLayer | null} */
  let runtimeLayer = null;
  /** @type {PIXI3D.Mesh3D | null} */
  let shadowCaster = null;

  afterEach(() => {
    // The test scene is created directly, outside the game's scene stack.
    try {
      shadowCaster?.destroy({ geometry: true, material: true });
      runtimeLayer?.getRenderer().destroy();
    } finally {
      runtimeGame?.dispose(true);
      shadowCaster = null;
      runtimeLayer = null;
      runtimeGame = null;
    }
  });

  /**
   * @param {'Z+' | 'Y-'} top
   * @param {'fittedToCameraView' | 'fitToCasters'} shadowRenderingMode
   * @returns {EffectData}
   */
  const makeDirectionalLightEffectData = (top, shadowRenderingMode) => ({
    name: 'Sun',
    effectType: 'Scene3D::DirectionalLight',
    stringParameters: {
      top,
      shadowQuality: 'medium',
      shadowFilter: 'pcf-high',
      shadowRenderingMode,
    },
    booleanParameters: { isCastingShadow: true },
    doubleParameters: {
      // A vertical light is a special case for the "Y-" top.
      elevation: top === 'Y-' ? 90 : 37,
      rotation: 23,
      intensity: 1,
      shadowCascades: 3,
      minimumShadowBias: 0,
      shadowDistance: 1500,
      shadowLambda: 0.5,
    },
  });

  /**
   * @param {EffectData} effectData
   * @param {number} [worldScale]
   * @returns {Promise<gdjs.RuntimeLayer>}
   */
  const make3DLayerWithEffect = async (effectData, worldScale = 100) => {
    runtimeGame = gdjs.getPixiRuntimeGame();
    await runtimeGame
      .getRenderer()
      .createStandardCanvas(document.createElement('div'));
    const runtimeScene = new gdjs.RuntimeScene(runtimeGame);
    runtimeScene.setRenderer3DWorldScale(worldScale);
    runtimeScene.addLayer({
      name: '',
      renderingType: '3d',
      visibility: true,
      effects: [effectData],
      cameras: [],
      ambientLightColorR: 0,
      ambientLightColorG: 0,
      ambientLightColorB: 0,
      isLightingLayer: false,
      followBaseLayerCamera: false,
    });
    runtimeLayer = runtimeScene.getLayer('');
    return runtimeLayer;
  };

  /** @param {gdjs.RuntimeLayer} layer */
  const addShadowCaster = (layer) => {
    shadowCaster = new PIXI3D.Mesh3D({
      geometry: new PIXI3D.CubeGeometry({ width: 10, height: 10, depth: 10 }),
      material: new PIXI3D.Material3D(),
      castShadow: true,
    });
    // Adding to the layer's world container activates the 3D render pass.
    layer.getRenderer().add3DRendererObject(shadowCaster);
  };

  /**
   * @param {gdjs.RuntimeLayer} layer
   */
  const renderLayer = (layer) => {
    const runtimeScene = layer.getRuntimeScene();
    const view3D = layer.getRenderer().getView3D();
    const camera3D = layer.getRenderer().getCamera3D();
    if (!view3D || !camera3D) {
      throw new Error('The layer is not rendered with @pixi/3d.');
    }
    runtimeScene.render();
  };

  /**
   * @param {gdjs.RuntimeLayer} layer
   * @returns {PIXI3D.DirectionalLight}
   */
  const getDirectionalLight = (layer) => {
    const view3D = layer.getRenderer().getView3D();
    const light =
      view3D &&
      view3D.root.children.find(
        (child) => child instanceof PIXI3D.DirectionalLight
      );
    if (!(light instanceof PIXI3D.DirectionalLight)) {
      throw new Error('The directional light is not in the View3D root.');
    }
    return light;
  };

  for (const shadowRenderingMode of /** @type {const} */ ([
    'fittedToCameraView',
    'fitToCasters',
  ])) {
    for (const worldScale of [50, 100]) {
      const settings = `${shadowRenderingMode}, world scale ${worldScale}`;

      it(`keeps explicit shadow depth bias normalized across qualities (${settings})`, async () => {
        const data = makeDirectionalLightEffectData('Z+', shadowRenderingMode);
        data.doubleParameters.minimumShadowBias = 0.0004;
        data.doubleParameters.shadowNormalBias = 0;
        const layer = await make3DLayerWithEffect(data, worldScale);
        const { shadow } = getDirectionalLight(layer);
        for (const quality of ['low', 'medium', 'high']) {
          layer.setEffectStringParameter('Sun', 'shadowQuality', quality);
          renderLayer(layer);
          expect(layer.getRenderer().getView3D()?.shadowQuality).to.be(quality);
          expect(shadow.bias).to.be(0.0004);
          expect(shadow.normalBias).to.be(undefined);
        }
        layer.setEffectDoubleParameter('Sun', 'minimumShadowBias', 0);
        renderLayer(layer);
        expect(shadow.bias).to.be(0.001);
      });

      it(`converts normal bias from scene units across qualities (${settings})`, async () => {
        const data = makeDirectionalLightEffectData('Z+', shadowRenderingMode);
        data.doubleParameters.shadowNormalBias = 2.5;
        const layer = await make3DLayerWithEffect(data, worldScale);
        const { shadow } = getDirectionalLight(layer);
        for (const quality of ['low', 'medium', 'high']) {
          layer.setEffectStringParameter('Sun', 'shadowQuality', quality);
          renderLayer(layer);
          expect(layer.getRenderer().getView3D()?.shadowQuality).to.be(quality);
          expect(shadow.bias).to.be(0.001);
          expect(shadow.normalBias).to.be(2.5 / worldScale);
          if (shadowRenderingMode === 'fittedToCameraView') {
            expect(shadow.maxDistance).to.be(1500 / worldScale);
          } else {
            expect(shadow.cascades).to.be(undefined);
            expect(shadow.maxDistance).to.be(undefined);
          }
        }
        layer.setEffectDoubleParameter('Sun', 'shadowNormalBias', 0);
        renderLayer(layer);
        expect(shadow.normalBias).to.be(undefined);
      });
    }

    for (const top of /** @type {const} */ (['Z+', 'Y-'])) {
      it(`updates directional light orientation and shadow configuration when camera moves (top: ${top}, rendering mode: ${shadowRenderingMode})`, async () => {
        const layer = await make3DLayerWithEffect(
          makeDirectionalLightEffectData(top, shadowRenderingMode)
        );
        const light = getDirectionalLight(layer);
        addShadowCaster(layer);

        for (let i = 0; i < 4; i++) {
          layer.setCameraX(123.4 + i * 37.3, 0);
          layer.setCameraY(-55.1 + i * 13.7, 0);
          layer.setCameraRotation(i * 17, 0);
          layer.setCameraRotationX(i * 11, 0);
          renderLayer(layer);

          if (shadowRenderingMode === 'fittedToCameraView') {
            expect(light.shadow.cascades).to.be(3);
            expect(light.shadow.bounds).to.be(undefined);
            // The world scale is 100.
            expect(light.shadow.maxDistance).to.be(1500 / 100);
          } else {
            expect(light.shadow.cascades).to.be(undefined);
            expect(light.shadow.bounds).to.be(undefined);
          }
        }
      });
    }
  }

  it('preserves shadow offsets as the camera moves a caster across both cascade splits', async () => {
    const data = makeDirectionalLightEffectData('Z+', 'fittedToCameraView');
    data.doubleParameters.minimumShadowBias = 0.001;
    data.doubleParameters.shadowNormalBias = 2.5;
    const layer = await make3DLayerWithEffect(data);
    addShadowCaster(layer);
    const light = getDirectionalLight(layer);
    layer.setCameraX(0);
    layer.setCameraY(0);
    renderLayer(layer);

    // Inspect the actual split depths and offsets submitted by Pixi's shadow pass.
    const splits = light._gpuShadowData?.cascades?.[0].splits;
    if (!splits) throw new Error('Expected rendered shadow cascades.');
    expect(splits.length).to.be(3);
    for (const split of splits.slice(0, 2)) {
      for (const depth of [split - 0.1, split + 0.1]) {
        // The camera looks down -Z at the stationary caster at the origin.
        layer.setCameraZ(depth * 100, null);
        renderLayer(layer);
        const camera = layer.getRenderer().getCamera3D();
        if (!camera) throw new Error('Expected a 3D camera.');
        expect(Math.abs(camera.position.z - depth)).to.be.below(0.001);
        const cascades = light._gpuShadowData?.cascades;
        if (!cascades) throw new Error('Expected rendered shadow cascades.');
        expect(cascades.length).to.be(3);
        for (const cascade of cascades) {
          expect(cascade.bias).to.be(0.001);
          expect(cascade.normalBias).to.be(2.5 / 100);
        }
      }
    }
  });

  it('uses cascaded shadows up to the shadow distance when fitted to camera view', async () => {
    const layer = await make3DLayerWithEffect(
      makeDirectionalLightEffectData('Z+', 'fittedToCameraView')
    );
    const light = getDirectionalLight(layer);
    layer.setCameraX(1234, 0);
    layer.setCameraY(-567, 0);
    layer.setCameraRotation(30, 0);
    layer.setCameraRotationX(70, 0);
    renderLayer(layer);

    expect(light.shadow.cascades).to.be(3);
    expect(light.shadow.maxDistance).to.be(1500 / 100);
    expect(light.shadow.bounds).to.be(undefined);
  });

  it('restores the view filter, cascades and per-light offsets on network sync', async () => {
    const layer = await make3DLayerWithEffect(
      makeDirectionalLightEffectData('Z+', 'fitToCasters')
    );
    const view3D = layer.getRenderer().getView3D();
    if (!view3D) throw new Error('Expected a View3D.');
    renderLayer(layer);
    expect(view3D.shadowQuality).to.be('medium');
    expect(view3D.shadowFilter).to.be('pcf-high');
    const sun = layer.getRendererEffects()['Sun'];
    const light = getDirectionalLight(layer);
    const initial = JSON.parse(JSON.stringify(sun.getNetworkSyncData()));
    layer.setEffectStringParameter('Sun', 'shadowFilter', 'hard');
    layer.setEffectDoubleParameter('Sun', 'shadowNormalBias', 3);
    layer.setEffectDoubleParameter('Sun', 'minimumShadowBias', 0.002);
    layer.setEffectStringParameter('Sun', 'shadowQuality', 'low');
    layer.setEffectStringParameter(
      'Sun',
      'shadowRenderingMode',
      'fittedToCameraView'
    );
    renderLayer(layer);
    expect(view3D.shadowFilter).to.be('hard');
    const changed = JSON.parse(JSON.stringify(sun.getNetworkSyncData()));
    sun.updateFromNetworkSyncData(initial);
    renderLayer(layer);
    expect(view3D.shadowFilter).to.be('pcf-high');
    expect(view3D.shadowQuality).to.be('medium');
    expect(light.shadow.cascades).to.be(undefined);
    expect(light.shadow.normalBias).to.be(undefined);
    sun.updateFromNetworkSyncData(changed);
    renderLayer(layer);
    expect(view3D.shadowQuality).to.be('low');
    expect(view3D.shadowFilter).to.be('hard');
    expect(light.shadow.cascades).to.be(3);
    expect(light.shadow.bias).to.be(0.002);
    expect(light.shadow.normalBias).to.be(0.03);
  });

  it('reuses the camera box, follows the Pixi camera and clears bounds on mode changes', async () => {
    const layer = await make3DLayerWithEffect(
      makeDirectionalLightEffectData('Z+', 'fittedToCameraView')
    );
    const shadow = getDirectionalLight(layer).shadow;
    layer.setEffectStringParameter('Sun', 'shadowRenderingMode', 'cameraBox');
    renderLayer(layer);
    const box = shadow.bounds;
    if (!box) throw Error('Missing shadow bounds');
    const size = new PIXI3D.Vector3();
    box.getSize(size);
    expect(size.x).to.be(40);
    layer.setCameraX(350, 0);
    layer.setCameraY(-250, 0);
    layer.setEffectDoubleParameter('Sun', 'shadowBoxSize', 1000);
    renderLayer(layer);
    expect(shadow.bounds).to.be(box);
    box.getSize(size);
    expect(size.x).to.be(10);
    const center = new PIXI3D.Vector3();
    box.getCenter(center);
    expect(center.x).to.be(3.5);
    expect(center.y).to.be(2.5);
    for (const mode of ['fitToCasters', 'fittedToCameraView']) {
      layer.setEffectStringParameter('Sun', 'shadowRenderingMode', mode);
      renderLayer(layer);
      expect(shadow.bounds).to.be(undefined);
      expect(shadow.cascades).to.be(mode === 'fitToCasters' ? undefined : 3);
    }
  });

  it('applies native filter, quality, split count and distribution from events', async () => {
    const layer = await make3DLayerWithEffect(
      makeDirectionalLightEffectData('Z+', 'fittedToCameraView')
    );
    const view = layer.getRenderer().getView3D();
    const light = getDirectionalLight(layer);
    layer.setEffectStringParameter('Sun', 'shadowQuality', 'ultra');
    expect(view?.shadowQuality).to.be('ultra');
    layer.setEffectStringParameter('Sun', 'shadowQuality', 'medium');
    for (const filter of ['pcf', 'hard', 'pcf-high']) {
      layer.setEffectStringParameter('Sun', 'shadowFilter', filter);
      expect(view?.shadowFilter).to.be(filter);
    }
    layer.setEffectStringParameter('Sun', 'shadowFilter', 'unknown');
    expect(view?.shadowFilter).to.be('pcf-high');
    addShadowCaster(layer);
    for (const n of [1, 2, 3, 4]) {
      layer.setEffectDoubleParameter('Sun', 'shadowCascades', n);
      layer.setEffectDoubleParameter('Sun', 'shadowLambda', n / 4);
      renderLayer(layer);
      expect(light.shadow.cascades).to.be(n);
      expect(light.shadow.lambda).to.be(n / 4);
    }
    layer.setEffectDoubleParameter('Sun', 'shadowCascades', 5);
    layer.setEffectDoubleParameter('Sun', 'shadowLambda', -3);
    renderLayer(layer);
    expect(light.shadow.cascades).to.be(4);
    expect(light.shadow.lambda).to.be(0);
    layer.setEffectBooleanParameter('Sun', 'isCastingShadow', false);
    expect(light.castShadow).to.be(false);
    expect(layer.isEffectEnabled('Sun')).to.be(true);
  });
});
