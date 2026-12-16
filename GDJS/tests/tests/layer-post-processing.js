// @ts-nocheck

describe('gdjs.LayerPixiRenderer (3D post-processing)', () => {
  const makeLayerData = (name) => ({
    name,
    visibility: true,
    effects: [],
    cameras: [],
    ambientLightColorR: 255,
    ambientLightColorG: 255,
    ambientLightColorB: 255,
    isLightingLayer: false,
    followBaseLayerCamera: false,
    renderingType: '3d',
    camera3DNearPlaneDistance: 3,
    camera3DFarPlaneDistance: 10000,
    camera3DFieldOfView: 45,
    cameraType: 'perspective',
  });

  const makeSceneData = (layers, backgroundColor) => ({
    layers,
    variables: [],
    r: backgroundColor[0],
    v: backgroundColor[1],
    b: backgroundColor[2],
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

  const makeEffectData = (effectType, doubleParameters = {}) => ({
    name: 'My' + effectType,
    effectType,
    stringParameters: {},
    booleanParameters: {},
    doubleParameters,
  });

  // A bloom that only applies to colors brighter than what the tests render.
  const bloomEffectData = makeEffectData('Scene3D::Bloom', {
    strength: 1,
    radius: 0,
    threshold: 2,
  });
  const ambientOcclusionEffectData = makeEffectData('Scene3D::SSAO');
  const brightnessEffectData = makeEffectData(
    'Scene3D::BrightnessAndContrast',
    { brightness: 0.3, contrast: 0 }
  );
  const lowContrastEffectData = makeEffectData(
    'Scene3D::BrightnessAndContrast',
    { brightness: 0, contrast: -0.5 }
  );

  /**
   * Add a flat colored quad, positioned in "game coordinates", to the 3D
   * objects of a layer.
   */
  const addQuad = (layer, color, x, y, width, height) => {
    const geometry = new PIXI3D.Geometry3D({
      positions: new Float32Array([
        -0.5, -0.5, 0, 0.5, -0.5, 0, -0.5, 0.5, 0, 0.5, 0.5, 0,
      ]),
      normals: new Float32Array([0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1]),
      uvs: new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]),
      indices: new Uint16Array([0, 1, 2, 2, 1, 3]),
    });
    const mesh = new PIXI3D.Mesh3D({
      geometry,
      material: new PIXI3D.FlatMaterial({
        baseColor: color,
        doubleSided: true,
      }),
    });
    mesh.position.set(x, y, 0);
    mesh.scale.set(width, height, 1);
    layer.getRenderer().add3DRendererObject(mesh);
    return mesh;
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

  const getWorld = scene => {
    const world = scene.getRenderer().getSceneView3D();
    if (!world) throw new Error('Missing 3D world');
    return world;
  };
  const makeSceneWithTwoLayers = async (
    backgroundColor = [0, 0, 255],
    layers = [makeLayerData(''), makeLayerData('Top')]
  ) => {
    runtimeGame = gdjs.getPixiRuntimeGame({
      propertiesOverrides: { antialiasingMode: 'none' },
    });
    gameContainer = document.createElement('div');
    document.body.appendChild(gameContainer);
    await runtimeGame.getRenderer().createStandardCanvas(gameContainer);

    const runtimeScene = new gdjs.RuntimeScene(runtimeGame);
    runtimeScene.loadFromScene({
      sceneData: makeSceneData(layers, backgroundColor),
      usedExtensionsWithVariablesData: [],
    });
    return runtimeScene;
  };

  /**
   * The base layer has a big red quad on the left of the screen, and the
   * layer on top of it only has a small green quad in its top left corner.
   */
  const makeSceneWithOverlappingQuads = async () => {
    const runtimeScene = await makeSceneWithTwoLayers();
    addQuad(runtimeScene.getLayer(''), 0xff0000, 200, 300, 400, 4000);
    // Separate the surfaces by depth rather than relying on coplanar draw order.
    const green = addQuad(runtimeScene.getLayer('Top'), 0x00ff00, 100, 100, 100, 100);
    green.position.z = 1;
    return runtimeScene;
  };

  afterEach(() => {
    if (runtimeGame) runtimeGame.dispose(true);
    if (gameContainer) gameContainer.remove();
    runtimeGame = null;
    gameContainer = null;
  });

  it('orders the shared view on load, moves, removal and recreation', async () => {
    const flat = name => ({ ...makeLayerData(name), renderingType: '2d' });
    const scene = await makeSceneWithTwoLayers(undefined, [
      flat(''), makeLayerData('World'), flat('HUD'),
    ]);
    const output = name => {
      const renderer = scene.getLayer(name).getRenderer();
      return renderer.getView3D() || renderer.getRendererObject();
    };
    const check = (...names) => {
      scene.renderAndStep(1000 / 60);
      const children = scene.getRenderer().getRendererObject().children;
      expect(children.length).to.be(names.length);
      names.forEach((name, index) => expect(children.indexOf(output(name))).to.be(index));
    };
    check('', 'World', 'HUD');
    scene.setLayerIndex('World', 2);
    check('', 'HUD', 'World');
    scene.removeLayer('World');
    check('', 'HUD');
    scene.addLayer(makeLayerData('World'));
    check('', 'HUD', 'World');
    scene.setLayerIndex('World', 1);
    check('', 'World', 'HUD');
    scene.addLayer(makeLayerData('Other'));
    check('', 'World', 'HUD');
    scene.removeLayer('World');
    check('', 'HUD', 'Other');
  });

  it('depth-tests the groups in one shared view', async () => {
    const runtimeScene = await makeSceneWithOverlappingQuads();
    runtimeScene.renderAndStep(1000 / 60);

    expect(readPixel(runtimeGame, 200, 300)).to.eql([255, 0, 0]);
    expect(readPixel(runtimeGame, 100, 100)).to.eql([0, 255, 0]);
    expect(readPixel(runtimeGame, 600, 300)).to.eql([0, 0, 255]);
  });

  it('excludes 2D lighting from spatial-only frames and hidden layers', async () => {
    const scene = await makeSceneWithOverlappingQuads();
    scene.addLayer({
      ...makeLayerData('Lighting'),
      renderingType: '2d',
      isLightingLayer: true,
      ambientLightColorR: 0,
    });
    const lighting = scene.getLayer('Lighting');
    const renderer = lighting.getRenderer();
    const renderLights = renderer.renderOnPixiRenderTexture.bind(renderer);
    let lightingPasses = 0;
    renderer.renderOnPixiRenderTexture = (pixiRenderer) => {
      ++lightingPasses;
      renderLights(pixiRenderer);
    };
    const redPixel = () => readPixel(runtimeGame, 200, 300);
    scene.render();
    expect(redPixel()).to.eql([0, 0, 0]);
    expect(lightingPasses).to.be(1);

    scene.render({ spatialOnly: true });
    expect(redPixel()).to.eql([255, 0, 0]);
    expect(lighting.isVisible()).to.be(true);
    expect(lightingPasses).to.be(1);

    scene.render();
    expect(redPixel()).to.eql([0, 0, 0]);
    expect(lightingPasses).to.be(2);
    lighting.show(false);
    scene.render();
    expect(redPixel()).to.eql([255, 0, 0]);
    expect(lightingPasses).to.be(2);
    lighting.show(true);
    scene.render();
    expect(redPixel()).to.eql([0, 0, 0]);
    expect(lightingPasses).to.be(3);
  });

  it('keeps depth and color identical while a mesh crosses between groups', async () => {
    const scene = await makeSceneWithTwoLayers();
    const base = scene.getLayer('').getRenderer();
    const top = scene.getLayer('Top').getRenderer();
    const view = base.getView3D();
    expect(top.getView3D()).to.be(view);
    addQuad(scene.getLayer(''), 0xff0000, 400, 300, 150, 150);
    const moving = addQuad(scene.getLayer('Top'), 0x00ff00, 400, 300, 100, 100);
    for (const z of [-20, 20, -10, 10]) {
      moving.position.z = z;
      scene.renderAndStep(1000 / 60);
      const split = readPixel(runtimeGame, 400, 300);
      expect(split).to.eql(z > 0 ? [0, 255, 0] : [255, 0, 0]);
      top.remove3DRendererObject(moving);
      base.add3DRendererObject(moving);
      scene.renderAndStep(1000 / 60);
      expect(readPixel(runtimeGame, 400, 300)).to.eql(split);
      expect(base.getView3D()).to.be(view);
      base.remove3DRendererObject(moving);
      top.add3DRendererObject(moving);
    }
  });

  [
    { name: 'a bloom', effects: [bloomEffectData] },
    { name: 'an ambient occlusion', effects: [ambientOcclusionEffectData] },
    {
      name: 'an ambient occlusion and a bloom',
      effects: [ambientOcclusionEffectData, bloomEffectData],
    },
  ].forEach(({ name, effects }) => {
    it(`keeps the layers below visible when a layer has ${name}`, async () => {
      const runtimeScene = await makeSceneWithOverlappingQuads();
      const topLayer = runtimeScene.getLayer('Top');
      effects.forEach((effectData) => getWorld(runtimeScene).addEffect(effectData));
      expect(getWorld(runtimeScene).hasPostProcessingPass()).to.be(true);

      // Render twice to check the result does not depend on the state left
      // by the previous frame.
      runtimeScene.renderAndStep(1000 / 60);
      runtimeScene.renderAndStep(1000 / 60);

      expect(readPixel(runtimeGame, 200, 300)).to.eql([255, 0, 0]);
      expect(readPixel(runtimeGame, 600, 300)).to.eql([0, 0, 255]);
      // And the object of the layer with the effect is still rendered.
      expect(readPixel(runtimeGame, 100, 100)).to.eql([0, 255, 0]);
    });
  });

  [
    {
      name: 'brightness',
      effectData: brightnessEffectData,
      expectedQuadColor: [76, 255, 76],
    },
    {
      name: 'contrast',
      effectData: lowContrastEffectData,
      expectedQuadColor: [64, 191, 64],
    },
  ].forEach(({ name, effectData, expectedQuadColor }) => {
    it(`applies ${name} across both groups of the world`, async () => {
      const runtimeScene = await makeSceneWithOverlappingQuads();
      getWorld(runtimeScene).addEffect(effectData);

      runtimeScene.renderAndStep(1000 / 60);

      expect(readPixel(runtimeGame, 100, 100)).to.eql(expectedQuadColor);
      const [low, high] = expectedQuadColor;
      expect(readPixel(runtimeGame, 200, 300)).to.eql([high, low, low]);
      expect(readPixel(runtimeGame, 600, 300)).to.eql([0, 0, 255]);
    });
  });

  it('keeps the background of a layer below visible when a layer has a bloom', async () => {
    const runtimeScene = await makeSceneWithOverlappingQuads();
    runtimeScene.getLayer('').getRenderer().getView3D().background = 0xffff00;
    getWorld(runtimeScene).addEffect(bloomEffectData);

    runtimeScene.renderAndStep(1000 / 60);

    expect(readPixel(runtimeGame, 600, 300)).to.eql([255, 255, 0]);
    expect(readPixel(runtimeGame, 200, 300)).to.eql([255, 0, 0]);
    expect(readPixel(runtimeGame, 100, 100)).to.eql([0, 255, 0]);
  });

  it('renders the background color of the scene on a layer with a post-processing effect', async () => {
    const runtimeScene = await makeSceneWithOverlappingQuads();
    getWorld(runtimeScene).addEffect(bloomEffectData);

    runtimeScene.renderAndStep(1000 / 60);

    expect(readPixel(runtimeGame, 600, 300)).to.eql([0, 0, 255]);
    expect(readPixel(runtimeGame, 200, 300)).to.eql([255, 0, 0]);
    expect(readPixel(runtimeGame, 100, 100)).to.eql([0, 255, 0]);
  });

  it('renders a glow proportional to the strength of the bloom, on any layer', async () => {
    /** @returns The intensity of the light added around a white quad. */
    const renderGlow = async (layerName, strength) => {
      const runtimeScene = await makeSceneWithTwoLayers([0, 0, 0]);
      const layer = runtimeScene.getLayer(layerName);
      addQuad(layer, 0xffffff, 400, 300, 200, 200);
      getWorld(runtimeScene).addEffect(
        makeEffectData('Scene3D::Bloom', {
          strength,
          radius: 0.5,
          threshold: 0.5,
        })
      );
      runtimeScene.renderAndStep(1000 / 60);

      const sRGBValue = readPixel(runtimeGame, 297, 300)[0] / 255;
      runtimeGame.dispose(true);
      gameContainer.remove();
      return Math.pow(sRGBValue, 2.2);
    };

    for (const layerName of ['', 'Top']) {
      const glow = await renderGlow(layerName, 0.2);
      const twiceStrongerGlow = await renderGlow(layerName, 0.4);
      expect(glow).to.be.greaterThan(0.01);
      expect(twiceStrongerGlow / glow).to.be.within(1.8, 2.2);
    }
    expect(await renderGlow('Top', 0.2)).to.be(await renderGlow('', 0.2));
  });

  it('renders a layer with a post-processing effect at the resolution of the canvas', async () => {
    // The canvas is not rendered at the pixel ratio of the device: neither
    // should the effects, or the layer would be scaled (so, smoothed) when
    // it's drawn on the canvas.
    const devicePixelRatio = window.devicePixelRatio;
    Object.defineProperty(window, 'devicePixelRatio', {
      value: 2,
      configurable: true,
    });
    try {
      const runtimeScene = await makeSceneWithOverlappingQuads();
      getWorld(runtimeScene).addEffect(bloomEffectData);

      // This is done by the game as soon as the game resolution is updated
      // (on startup or when the window is resized).
      runtimeScene.onGameResolutionResized();
      runtimeScene.renderAndStep(1000 / 60);

      const view3D = runtimeScene.getLayer('Top').getRenderer().getView3D();
      const gl = runtimeGame.getRenderer().getPIXIRenderer().gl;
      expect(view3D.width).to.be(gl.drawingBufferWidth);
      expect(view3D.height).to.be(gl.drawingBufferHeight);

      // The edges of the object are not smoothed.
      expect(readPixel(runtimeGame, 149, 100)).to.eql([0, 255, 0]);
      expect(readPixel(runtimeGame, 150, 100)).to.eql(
        readPixel(runtimeGame, 170, 100)
      );
    } finally {
      Object.defineProperty(window, 'devicePixelRatio', {
        value: devicePixelRatio,
        configurable: true,
      });
    }
  });
});
