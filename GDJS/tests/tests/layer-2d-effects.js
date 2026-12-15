// @ts-nocheck

describe('gdjs.LayerPixiRenderer (2D effects)', () => {
  const makeLayerData = (renderingType) => ({
    name: '',
    visibility: true,
    effects: [],
    cameras: [],
    ambientLightColorR: 255,
    ambientLightColorG: 255,
    ambientLightColorB: 255,
    isLightingLayer: false,
    followBaseLayerCamera: false,
    renderingType,
    camera3DNearPlaneDistance: 3,
    camera3DFarPlaneDistance: 10000,
    camera3DFieldOfView: 45,
    cameraType: 'perspective',
  });

  const makeSceneData = (layers) => ({
    layers,
    variables: [],
    r: 0,
    v: 0,
    b: 255,
    mangledName: 'Scene1',
    name: 'Scene1',
    stopSoundsOnStartup: false,
    title: '',
    behaviorsSharedData: [],
    objects: [],
    objectsGroups: [],
    instances: [],
    usedResources: [],
    uiSettings: {
      grid: false,
      gridType: 'rectangular',
      gridWidth: 10,
      gridHeight: 10,
      gridDepth: 10,
      gridOffsetX: 0,
      gridOffsetY: 0,
      gridOffsetZ: 0,
      gridColor: 0,
      gridAlpha: 1,
      snap: false,
      windowMask: false,
    },
  });

  const kawaseBlurEffectData = {
    name: 'MyKawaseBlur',
    effectType: 'KawaseBlur',
    stringParameters: {},
    booleanParameters: {},
    doubleParameters: { pixelizeX: 1, pixelizeY: 1, blur: 8, quality: 4 },
  };
  // The default values of the effect.
  const gaussianBlurEffectData = {
    name: 'MyBlur',
    effectType: 'Blur',
    stringParameters: {},
    booleanParameters: {},
    doubleParameters: { blur: 8, quality: 1, resolution: 2, kernelSize: 5 },
  };

  /** Read the color of one pixel of the canvas, in "game coordinates". */
  const readPixel = (runtimeGame, x, y) => {
    const gl = runtimeGame.getRenderer().getPIXIRenderer().gl;
    const pixel = new Uint8Array(4);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.readPixels(
      x,
      gl.drawingBufferHeight - 1 - y,
      1,
      1,
      gl.RGBA,
      gl.UNSIGNED_BYTE,
      pixel
    );
    return [pixel[0], pixel[1], pixel[2]];
  };

  let runtimeGame = null;
  let gameContainer = null;

  /**
   * Render a 800x600 scene with a blue background and a layer containing
   * a green rectangle.
   */
  const renderLayerWithRectangle = async (
    withWorld,
    rectangle,
    effectData
  ) => {
    runtimeGame = gdjs.getPixiRuntimeGame({
      propertiesOverrides: { antialiasingMode: 'none' },
    });
    gameContainer = document.createElement('div');
    document.body.appendChild(gameContainer);
    await runtimeGame.getRenderer().createStandardCanvas(gameContainer);

    const runtimeScene = new gdjs.RuntimeScene(runtimeGame);
    runtimeScene.loadFromScene({
      sceneData: makeSceneData(
        withWorld
          ? [{ ...makeLayerData('3d'), name: 'World' }, makeLayerData('2d')]
          : [makeLayerData('2d')]
      ),
      usedExtensionsWithVariablesData: [],
    });
    const layer = runtimeScene.getLayer('');
    const graphics = new PIXI.Graphics();
    graphics.rect(rectangle.x, rectangle.y, rectangle.width, rectangle.height);
    graphics.fill(0x00ff00);
    layer.getRenderer().getRendererObject().addChild(graphics);
    layer.addEffect(effectData);

    runtimeScene.onGameResolutionResized();
    runtimeScene.renderAndStep(1000 / 60);
    return { runtimeScene, layer };
  };

  afterEach(() => {
    if (runtimeGame) runtimeGame.dispose(true);
    if (gameContainer) gameContainer.remove();
    runtimeGame = null;
    gameContainer = null;
  });

  it('preserves layer coverage and retires both Pixi blur passes on kernel changes', async () => {
    const { runtimeScene, layer } = await renderLayerWithRectangle(
      '2d',
      { x: 0, y: 0, width: 400, height: 600 },
      gaussianBlurEffectData
    );
    const wrapper = layer.getRendererEffects().MyBlur;
    const blur = wrapper.pixiFilter;
    const initial = wrapper.getNetworkSyncData();
    const previousX = blur.blurXFilter;
    const previousY = blur.blurYFilter;
    const released = [];
    previousX.on('destroy', () => released.push('x'));
    previousY.on('destroy', () => released.push('y'));
    layer.setEffectDoubleParameter('MyBlur', 'quality', 2);
    layer.setEffectDoubleParameter('MyBlur', 'kernelSize', 11);
    expect(released).to.eql(['x', 'y']);
    const currentX = blur.blurXFilter;
    for (const invalid of [11, 4, 6, NaN])
      layer.setEffectDoubleParameter('MyBlur', 'kernelSize', invalid);
    layer.setEffectDoubleParameter('MyBlur', 'quality', 0);
    layer.setEffectDoubleParameter('MyBlur', 'resolution', 0);
    expect(currentX).to.be(blur.blurXFilter);
    expect(blur.quality).to.be(2);
    expect(blur.blurYFilter.quality).to.be(2);
    expect(blur.resolution).to.be(2);
    expect(blur.padding).to.be(0);
    runtimeScene.renderAndStep(1000 / 60);
    expect(readPixel(runtimeGame, 0, 300)).to.eql([0, 255, 0]);
    expect(readPixel(runtimeGame, 400, 300)[1]).to.be.within(50, 200);
    wrapper.updateFromNetworkSyncData(initial);
    expect(wrapper.getNetworkSyncData()).to.eql(initial);
    const lastX = blur.blurXFilter,
      lastY = blur.blurYFilter;
    lastX.on('destroy', () => released.push('final-x'));
    lastY.on('destroy', () => released.push('final-y'));
    layer.removeEffect('MyBlur');
    expect(released).to.eql(['x', 'y', 'final-x', 'final-y']);
  });

  const green = [0, 255, 0];
  const blue = [0, 0, 255];

  [
    { effectName: 'Kawase blur', effectData: kawaseBlurEffectData },
    { effectName: 'Gaussian blur', effectData: gaussianBlurEffectData },
  ].forEach(({ effectName, effectData }) => {
    [
      { layerType: '2D', withWorld: false },
      { layerType: '2D HUD above a 3D world', withWorld: true },
    ].forEach(({ layerType, withWorld }) => {
      describe(`${effectName} on a ${layerType} layer`, () => {
        it('has no seam on the edges of the screen when the layer does not cover the whole screen', async () => {
          await renderLayerWithRectangle(
            withWorld,
            { x: 100, y: 100, width: 1000, height: 800 },
            effectData
          );

          expect(readPixel(runtimeGame, 400, 300)).to.eql(green);
          expect(readPixel(runtimeGame, 799, 300)).to.eql(green);
          expect(readPixel(runtimeGame, 400, 599)).to.eql(green);
          expect(readPixel(runtimeGame, 799, 599)).to.eql(green);
          // The part of the screen that the layer does not cover is untouched.
          expect(readPixel(runtimeGame, 0, 0)).to.eql(blue);
        });

        [
          {
            name: 'covers exactly the screen',
            rectangle: { x: 0, y: 0, width: 800, height: 600 },
          },
          {
            name: 'is bigger than the screen',
            rectangle: { x: -100, y: -100, width: 1200, height: 1000 },
          },
        ].forEach(({ name, rectangle }) => {
          it(`has no seam on the edges of the screen when the layer ${name}`, async () => {
            await renderLayerWithRectangle(
              withWorld,
              rectangle,
              effectData
            );

            expect(readPixel(runtimeGame, 400, 300)).to.eql(green);
            expect(readPixel(runtimeGame, 0, 300)).to.eql(green);
            expect(readPixel(runtimeGame, 799, 300)).to.eql(green);
            expect(readPixel(runtimeGame, 400, 0)).to.eql(green);
            expect(readPixel(runtimeGame, 400, 599)).to.eql(green);
            expect(readPixel(runtimeGame, 0, 0)).to.eql(green);
            expect(readPixel(runtimeGame, 799, 599)).to.eql(green);
          });
        });

        it('blurs the borders of what is inside the screen', async () => {
          await renderLayerWithRectangle(
            withWorld,
            { x: 0, y: 0, width: 400, height: 600 },
            effectData
          );

          expect(readPixel(runtimeGame, 300, 300)).to.eql(green);
          expect(readPixel(runtimeGame, 500, 300)).to.eql(blue);
          const borderColor = readPixel(runtimeGame, 400, 300);
          expect(borderColor[1]).to.be.within(50, 200);
          expect(borderColor[2]).to.be.within(50, 200);
        });
      });
    });
  });
});
