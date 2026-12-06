// @ts-check

describe('Scene3D::DirectionalLight', () => {
  /**
   * @param {'Z+' | 'Y-'} top
   * @param {'fittedToCameraView' | 'centeredAroundCamera'} shadowRenderingMode
   * @returns {EffectData}
   */
  const makeDirectionalLightEffectData = (top, shadowRenderingMode) => ({
    name: 'Sun',
    effectType: 'Scene3D::DirectionalLight',
    stringParameters: { top, shadowQuality: 'medium', shadowRenderingMode },
    booleanParameters: { isCastingShadow: true },
    doubleParameters: {
      // A vertical light is a special case for the "Y-" top.
      elevation: top === 'Y-' ? 90 : 37,
      rotation: 23,
      intensity: 1,
      frustumSize: 4000,
      distanceFromCamera: 1500,
      minimumShadowBias: 0,
      shadowDistance: 1500,
      shadowIntensity: 0.6,
      shadowSoftness: 2.5,
    },
  });

  /**
   * @param {EffectData} effectData
   * @returns {Promise<gdjs.RuntimeLayer>}
   */
  const make3DLayerWithEffect = async (effectData) => {
    const runtimeGame = gdjs.getPixiRuntimeGame();
    await runtimeGame
      .getRenderer()
      .createStandardCanvas(document.createElement('div'));
    const runtimeScene = new gdjs.RuntimeScene(runtimeGame);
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
      followBaseLayerCamera: true,
    });
    return runtimeScene.getLayer('');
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

  for (const top of /** @type {Array<'Z+' | 'Y-'>} */ (['Z+', 'Y-'])) {
    for (const shadowRenderingMode of /** @type {Array<'fittedToCameraView' | 'centeredAroundCamera'>} */ ([
      'fittedToCameraView',
      'centeredAroundCamera',
    ])) {
      it(`updates directional light orientation and shadow configuration when camera moves (top: ${top}, rendering mode: ${shadowRenderingMode})`, async () => {
        const layer = await make3DLayerWithEffect(
          makeDirectionalLightEffectData(top, shadowRenderingMode)
        );
        const light = getDirectionalLight(layer);
        const shadowCaster = new PIXI3D.Mesh3D({
          geometry: new PIXI3D.CubeGeometry({ width: 1, height: 1, depth: 1 }),
          material: new PIXI3D.Material3D(),
          castShadow: true,
        });
        layer.getRenderer().getView3D()?.root.addChild(shadowCaster);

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
            if (!light.shadow.bounds) {
              throw new Error('Expected centered shadow bounds');
            }
            const center = new PIXI3D.Vector3();
            light.shadow.bounds.getCenter(center);
            expect(Math.abs(center.x - (123.4 + i * 37.3) / 100)).to.be.below(
              0.001
            );
            expect(
              Math.abs(center.y - -(-55.1 + i * 13.7) / 100)
            ).to.be.below(0.001);
          }
        }
      });
    }
  }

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

  it('applies the shadow quality, softness, and clamped intensity parameter', async () => {
    const layer = await make3DLayerWithEffect(
      makeDirectionalLightEffectData('Z+', 'centeredAroundCamera')
    );
    const view3D = layer.getRenderer().getView3D();
    if (!view3D) throw new Error('Expected a View3D.');
    renderLayer(layer);
    expect(view3D.shadowQuality).to.be('medium');
    expect(view3D.shadowFilter).to.be('pcf-high');
    expect(
      layer.getRendererEffects()['Sun'].getDoubleParameter('shadowIntensity')
    ).to.be(0.6);

    layer.setEffectDoubleParameter('Sun', 'shadowIntensity', 2);
    layer.setEffectDoubleParameter('Sun', 'shadowSoftness', 0);
    renderLayer(layer);
    expect(
      layer.getRendererEffects()['Sun'].getDoubleParameter('shadowIntensity')
    ).to.be(1);
    expect(view3D.shadowFilter).to.be('hard');
  });

  it('applies a shadow frustum size changed after the first rendering', async () => {
    const layer = await make3DLayerWithEffect(
      makeDirectionalLightEffectData('Z+', 'centeredAroundCamera')
    );
    const light = getDirectionalLight(layer);
    renderLayer(layer);
    const initialSize = new PIXI3D.Vector3();
    light.shadow.bounds?.getSize(initialSize);
    // The world scale is 100.
    expect(Math.abs(initialSize.x - 4000 / 100)).to.be.below(0.001);

    layer.setEffectDoubleParameter('Sun', 'frustumSize', 1000);
    renderLayer(layer);
    const updatedSize = new PIXI3D.Vector3();
    light.shadow.bounds?.getSize(updatedSize);
    expect(Math.abs(updatedSize.x - 1000 / 100)).to.be.below(0.001);
  });
});
