// @ts-check

describe('Pixi migration - models and extensions', function () {
  this.timeout(20000);

  /** @type {gdjs.RuntimeGame | null} */
  let runtimeGame = null;
  /** @type {HTMLDivElement | null} */
  let gameContainer = null;

  afterEach(() => {
    if (runtimeGame) runtimeGame.dispose(true);
    if (gameContainer) gameContainer.remove();
    runtimeGame = null;
    gameContainer = null;
  });

  /**
   * @param {Array<ResourceData>} resources
   * @param {Array<LayerData>} layers
   * @param {Array<ObjectData>} objects
   * @param {Array<InstanceData>} [instances]
   */
  const createLoadedScene = async (
    resources,
    layers,
    objects,
    instances = []
  ) => {
    /** @type {LayoutData} */
    const sceneData = {
      name: 'Main',
      mangledName: 'Main',
      title: '',
      r: 30,
      v: 40,
      b: 60,
      stopSoundsOnStartup: true,
      renderer3DWorldScale: 100,
      variables: [],
      behaviorsSharedData: [],
      usedResources: resources.map((r) => ({ name: r.name })),
      objectsGroups: [],
      layers,
      objects,
      instances,
      uiSettings: /** @type {any} */ ({
        grid: false,
        gridType: 'rectangular',
        gridWidth: 32,
        gridHeight: 32,
        gridDepth: 32,
        gridOffsetX: 0,
        gridOffsetY: 0,
        gridOffsetZ: 0,
        gridColor: 0,
        gridAlpha: 0.8,
        snap: false,
        zoomFactor: 1,
        windowMask: false,
        selectedLayer: '',
      }),
    };

    const projectData = gdjs.createProjectData({
      propertiesOverrides: { windowWidth: 480, windowHeight: 270 },
      resources: { resources },
      layouts: [sceneData],
    });

    const game = new gdjs.RuntimeGame(projectData);
    runtimeGame = game;
    gameContainer = document.createElement('div');
    document.body.appendChild(gameContainer);
    await game.getRenderer().createStandardCanvas(gameContainer);

    if (resources.length > 0) {
      await /** @type {any} */ (game)._resourcesLoader.loadResources(
        resources.map((r) => r.name),
        () => {}
      );
    }

    const scene = new gdjs.RuntimeScene(game);
    scene.loadFromScene(game.getSceneAndExtensionsData('Main'));
    return { game, scene };
  };

  it('applies, updates, and removes Scene3D::Skybox with PIXI.CubeTexture cleanly', async () => {
    /** @type {Array<ResourceData>} */
    const resources = [
      {
        kind: 'image',
        name: 'sky-white',
        file: 'base/GDJS/tests/tests-utils/assets/white-16x16.jpg',
        metadata: '',
        userAdded: false,
      },
    ];
    /** @type {Array<LayerData>} */
    const layers = [
      {
        name: '',
        visibility: true,
        cameras: [],
        effects: [
          {
            name: 'Sky',
            effectType: 'Scene3D::Skybox',
            doubleParameters: {
              environmentIntensity: 0.8,
              backgroundIntensity: 1.0,
            },
            stringParameters: {
              rightFaceResourceName: 'sky-white',
              leftFaceResourceName: 'sky-white',
              topFaceResourceName: 'sky-white',
              bottomFaceResourceName: 'sky-white',
              frontFaceResourceName: 'sky-white',
              backFaceResourceName: 'sky-white',
              top: 'Y-',
            },
            booleanParameters: {},
          },
        ],
        ambientLightColorR: 200,
        ambientLightColorG: 200,
        ambientLightColorB: 200,
        isLightingLayer: false,
        followBaseLayerCamera: false,
        renderingType: '3d',
        camera3DNearPlaneDistance: 3,
        camera3DFarPlaneDistance: 10000,
        camera3DFieldOfView: 45,
        cameraType: 'perspective',
      },
    ];

    const { scene } = await createLoadedScene(resources, layers, []);
    const layer = scene.getLayer('');
    const view3D = layer.getRenderer().getView3D();
    expect(view3D).to.be.ok();
    if (!view3D) throw new Error('Expected View3D');

    expect(view3D.background instanceof PIXI.CubeTexture).to.be(true);
    expect(view3D.environment instanceof PIXI.CubeTexture).to.be(true);

    // Parameter updates and effect toggle/removal must not throw.
    layer.setEffectDoubleParameter('Sky', 'environmentIntensity', 0.5);
    layer.setEffectDoubleParameter('Sky', 'backgroundIntensity', 0.7);
    scene.renderAndStep(1000 / 60);

    layer.enableEffect('Sky', false);
    expect(view3D.background instanceof PIXI.CubeTexture).to.be(false);
    expect(view3D.environment).to.be(null);

    layer.enableEffect('Sky', true);
    expect(view3D.background instanceof PIXI.CubeTexture).to.be(true);
    scene.renderAndStep(1000 / 60);
  });

  it('emits, renders, updates, and destroys ParticleEmitterObject across Point, Line, and Quad modes in Pixi v8', async () => {
    /**
     * @param {string} name
     * @param {string} rendererType
     * @param {string} textureParticleName
     * @returns {ObjectData}
     */
    const makeEmitterData = (name, rendererType, textureParticleName) =>
      /** @type {any} */ ({
        name,
        type: 'ParticleSystem::ParticleEmitter',
        variables: [],
        behaviors: [],
        effects: [],
        rendererType,
        rendererParam1: 6,
        rendererParam2: 2,
        textureParticleName,
        additive: false,
        tank: 20,
        flow: 120,
        emitterForceMin: 20,
        emitterForceMax: 40,
        emitterAngleA: 0,
        emitterAngleB: 360,
        zoneRadius: 4,
        particleLifeTimeMin: 0.2,
        particleLifeTimeMax: 0.4,
        particleGravityX: 0,
        particleGravityY: 10,
        particleColor1: '255;120;40',
        particleColor2: '255;255;255',
        particleSize1: 100,
        particleSize2: 50,
        particleSizeRandomness1: 0,
        particleSizeRandomness2: 0,
        particleAlpha1: 255,
        particleAlpha2: 0,
        particleAngle1: 0,
        particleAngle2: 90,
        maxParticleNb: 64,
        destroyWhenNoParticles: false,
        jumpForwardInTimeOnCreation: 0,
      });

    /** @type {Array<ResourceData>} */
    const resources = [
      {
        kind: 'image',
        name: 'particle-tex',
        file: 'base/GDJS/tests/tests-utils/assets/white-16x16.jpg',
        metadata: '',
        userAdded: false,
      },
    ];
    /** @type {Array<LayerData>} */
    const layers = [
      {
        name: '',
        visibility: true,
        cameras: [],
        effects: [],
        ambientLightColorR: 255,
        ambientLightColorG: 255,
        ambientLightColorB: 255,
        isLightingLayer: false,
        followBaseLayerCamera: false,
        renderingType: '2d',
      },
    ];
    const objects = [
      makeEmitterData('PointEmitter', 'Point', ''),
      makeEmitterData('LineEmitter', 'Line', ''),
      makeEmitterData('QuadEmitter', 'Quad', 'particle-tex'),
    ];
    /** @type {Array<InstanceData>} */
    const instances = ['PointEmitter', 'LineEmitter', 'QuadEmitter'].map(
      (name, idx) => ({
        name,
        persistentUuid: 'emitter-' + idx,
        x: 100 + idx * 80,
        y: 120,
        z: 0,
        angle: 0,
        rotationX: 0,
        rotationY: 0,
        layer: '',
        zOrder: 1,
        customSize: false,
        width: 0,
        height: 0,
        depth: 0,
        locked: false,
        numberProperties: [],
        stringProperties: [],
        initialVariables: [],
      })
    );

    const { scene } = await createLoadedScene(
      resources,
      layers,
      objects,
      instances
    );

    for (let i = 0; i < 6; i++) {
      scene.renderAndStep(1000 / 60);
    }

    for (const name of ['PointEmitter', 'LineEmitter', 'QuadEmitter']) {
      const emitter = /** @type {gdjs.ParticleEmitterObject} */ (
        scene.getInstancesOf(name)[0]
      );
      expect(emitter).to.be.ok();
      expect(emitter.getParticleCount()).to.be.greaterThan(0);
      expect(emitter.getRendererObject() instanceof PIXI.Container).to.be(true);
    }

    // Stop flow and advance beyond max lifetime: particles must drain cleanly to 0.
    const pointEmitter = /** @type {gdjs.ParticleEmitterObject} */ (
      scene.getInstancesOf('PointEmitter')[0]
    );
    pointEmitter.setFlow(0);
    for (let i = 0; i < 40; i++) {
      scene.renderAndStep(1000 / 60);
    }
    expect(pointEmitter.getParticleCount()).to.be(0);
  });

  it('loads and renders Model3DRuntimeObject across Basic, StandardWithoutMetalness, and KeepOriginal materials with @pixi/3d', async () => {
    /**
     * @param {string} name
     * @param {string} modelResourceName
     * @param {'Basic' | 'StandardWithoutMetalness' | 'KeepOriginal'} materialType
     * @returns {ObjectData}
     */
    const makeModelData = (name, modelResourceName, materialType) =>
      /** @type {any} */ ({
        name,
        type: 'Scene3D::Model3DObject',
        variables: [],
        behaviors: [],
        effects: [],
        content: {
          width: 60,
          height: 60,
          depth: 60,
          modelResourceName,
          rotationX: 0,
          rotationY: 0,
          rotationZ: 0,
          keepAspectRatio: true,
          materialType,
          originLocation: 'ObjectCenter',
          centerLocation: 'ObjectCenter',
          animations: [],
          crossfadeDuration: 0,
          isCastingShadow: false,
          isReceivingShadow: false,
        },
      });

    /** @type {Array<ResourceData>} */
    const resources = [
      {
        kind: 'model3D',
        name: 'ramp.glb',
        file: 'base/GDJS/tests/tests-utils/assets/ramp.glb',
        metadata: '',
        userAdded: false,
      },
      {
        kind: 'model3D',
        name: 'textured-triangle-red-1.glb',
        file: 'base/GDJS/tests/tests-utils/assets/textured-triangle-red-1.glb',
        metadata: '',
        userAdded: false,
      },
    ];
    /** @type {Array<LayerData>} */
    const layers = [
      {
        name: '',
        visibility: true,
        cameras: [],
        effects: [],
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
      },
    ];
    const objects = [
      makeModelData('RampBasic', 'ramp.glb', 'Basic'),
      makeModelData(
        'TriMatNoMetal',
        'textured-triangle-red-1.glb',
        'StandardWithoutMetalness'
      ),
      makeModelData('RampOriginal', 'ramp.glb', 'KeepOriginal'),
    ];
    /** @type {Array<InstanceData>} */
    const instances = objects.map((objData, idx) => ({
      name: objData.name,
      persistentUuid: 'model-' + idx,
      x: 100 + idx * 120,
      y: 135,
      z: 0,
      angle: 0,
      rotationX: 0,
      rotationY: 0,
      layer: '',
      zOrder: 1,
      customSize: true,
      width: 60,
      height: 60,
      depth: 60,
      locked: false,
      numberProperties: [],
      stringProperties: [],
      initialVariables: [],
    }));

    const { scene } = await createLoadedScene(
      resources,
      layers,
      objects,
      instances
    );
    scene.renderAndStep(1000 / 60);

    for (const objData of objects) {
      const modelObj = /** @type {gdjs.Model3DRuntimeObject} */ (
        scene.getInstancesOf(objData.name)[0]
      );
      expect(modelObj).to.be.ok();
      expect(modelObj.get3DRendererObject() instanceof PIXI3D.Container3D).to.be(
        true
      );
      expect(modelObj.getWidth()).to.be.greaterThan(0);
      expect(modelObj.getHeight()).to.be.greaterThan(0);
      expect(modelObj.getDepth()).to.be.greaterThan(0);
    }
  });
});
