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

  it('emits finite-tank bursts shorter than delta, caps runaway loops, populates boundsArea, and rescales particle textures', async () => {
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
      /** @type {any} */ ({
        name: 'ShortTankEmitter',
        type: 'ParticleSystem::ParticleEmitter',
        variables: [],
        behaviors: [],
        effects: [],
        rendererType: 'Point',
        rendererParam1: 8,
        rendererParam2: 8,
        textureParticleName: '',
        additive: false,
        tank: 10,
        flow: 1000,
        emitterForceMin: 10,
        emitterForceMax: 20,
        emitterAngleA: 0,
        emitterAngleB: 360,
        zoneRadius: 4,
        particleLifeTimeMin: 1,
        particleLifeTimeMax: 1,
        particleGravityX: 0,
        particleGravityY: 0,
        particleColor1: '255;255;255',
        particleColor2: '255;255;255',
        particleSize1: 100,
        particleSize2: 100,
        particleSizeRandomness1: 0,
        particleSizeRandomness2: 0,
        particleAlpha1: 255,
        particleAlpha2: 255,
        particleAngle1: 0,
        particleAngle2: 0,
        maxParticleNb: 100,
        destroyWhenNoParticles: false,
        jumpForwardInTimeOnCreation: 0,
      }),
      /** @type {any} */ ({
        name: 'InfiniteFlowEmitter',
        type: 'ParticleSystem::ParticleEmitter',
        variables: [],
        behaviors: [],
        effects: [],
        rendererType: 'Point',
        rendererParam1: 8,
        rendererParam2: 8,
        textureParticleName: '',
        additive: false,
        tank: -1,
        flow: -1,
        emitterForceMin: 0,
        emitterForceMax: 0,
        emitterAngleA: 0,
        emitterAngleB: 360,
        zoneRadius: 10,
        particleLifeTimeMin: 1,
        particleLifeTimeMax: 1,
        particleGravityX: 0,
        particleGravityY: 0,
        particleColor1: '255;255;255',
        particleColor2: '255;255;255',
        particleSize1: 100,
        particleSize2: 100,
        particleSizeRandomness1: 0,
        particleSizeRandomness2: 0,
        particleAlpha1: 255,
        particleAlpha2: 255,
        particleAngle1: 0,
        particleAngle2: 0,
        maxParticleNb: 25,
        destroyWhenNoParticles: false,
        jumpForwardInTimeOnCreation: 0,
      }),
    ];
    /** @type {Array<InstanceData>} */
    const instances = ['ShortTankEmitter', 'InfiniteFlowEmitter'].map(
      (name, idx) => ({
        name,
        persistentUuid: 'reg-emitter-' + idx,
        x: 150,
        y: 150,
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

    const { game, scene } = await createLoadedScene(
      resources,
      layers,
      objects,
      instances
    );

    // First frame (`delta = 1/60s > emitterLifetime = 0.0101s`) must emit particles, not 0.
    scene.renderAndStep(1000 / 60);

    const shortTank = /** @type {gdjs.ParticleEmitterObject} */ (
      scene.getInstancesOf('ShortTankEmitter')[0]
    );
    expect(shortTank.getParticleCount()).to.be.greaterThan(0);

    const infiniteFlow = /** @type {gdjs.ParticleEmitterObject} */ (
      scene.getInstancesOf('InfiniteFlowEmitter')[0]
    );
    expect(infiniteFlow.getParticleCount()).to.be(25);
    const particleContainer = infiniteFlow.getRendererObject().children[0];
    expect(particleContainer.boundsArea).to.be.ok();
    expect(particleContainer.boundsArea.width).to.be.greaterThan(0);
    expect(particleContainer.boundsArea.height).to.be.greaterThan(0);

    // Verify getOrCreateScaledTexture honors exact requested dimensions in Pixi v8.
    const pixiRenderer = game.getRenderer().getPIXIRenderer();
    expect(pixiRenderer).to.be.ok();
    if (!pixiRenderer) throw new Error('Expected PIXI Renderer');
    const imageManager = /** @type {gdjs.PixiImageManager} */ (
      game.getImageManager()
    );
    const scaledTex = imageManager.getOrCreateScaledTexture(
      'particle-tex',
      32,
      24,
      pixiRenderer
    );
    expect(Math.round(scaledTex.width)).to.be(32);
    expect(Math.round(scaledTex.height)).to.be(24);
  });

  it('preserves shared image URLs when unloading a 3D model and supports triangle-strip raycasting', () => {
    const modelManager = new gdjs.Model3DManager(
      /** @type {any} */ ({
        getResource: () => null,
        getRuntimeGame: () => gdjs.getPixiRuntimeGame(),
      })
    );
    /** @type {Array<string>} */
    const unloadedUrls = [];
    const origUnload = PIXI.Assets.unload;
    /** @type {any} */ (PIXI.Assets).unload = (/** @type {any} */ urls) => {
      if (Array.isArray(urls)) {
        unloadedUrls.push(...urls);
      } else if (typeof urls === 'string') {
        unloadedUrls.push(urls);
      }
      return Promise.resolve();
    };

    try {
      const sourceA = new PIXI3D.Scene3DSource({});
      sourceA._imageUrls.push('shared-tex.png', 'only-a.png');
      const sourceB = new PIXI3D.Scene3DSource({});
      sourceB._imageUrls.push('shared-tex.png', 'only-b.png');

      /** @type {any} */ (modelManager)._loadedSources.add(sourceA);
      /** @type {any} */ (modelManager)._loadedSources.add(sourceB);
      /** @type {any} */ (modelManager)._loadedModels.set(
        { name: 'ModelA' },
        sourceA
      );
      /** @type {any} */ (modelManager)._loadedModels.set(
        { name: 'ModelB' },
        sourceB
      );

      modelManager.unloadResource(/** @type {any} */ ({ name: 'ModelA' }));
      expect(unloadedUrls).to.eql(['only-a.png']);

      unloadedUrls.length = 0;
      modelManager.unloadResource(/** @type {any} */ ({ name: 'ModelB' }));
      expect(unloadedUrls).to.eql(['shared-tex.png', 'only-b.png']);
    } finally {
      PIXI.Assets.unload = origUnload;
    }

    // Raycast against a triangle-strip quad at z = 0.
    const stripGeo = new PIXI3D.Geometry3D({
      positions: new Float32Array([
        -1, -1, 0,
        1, -1, 0,
        -1, 1, 0,
        1, 1, 0,
      ]),
      indices: new Uint16Array([0, 1, 2, 3]),
      topology: 'triangle-strip',
    });
    const stripMesh = new PIXI3D.Mesh3D({
      geometry: stripGeo,
      material: new PIXI3D.FlatMaterial({ baseColor: 0xffffff }),
    });
    const ray = new PIXI3D.Ray(
      new PIXI3D.Vector3(0.5, 0.5, 5),
      new PIXI3D.Vector3(0, 0, -1)
    );
    const hits = gdjs.Pixi3DTools.raycastMeshes(ray, [stripMesh], false);
    expect(hits.length).to.be(1);
    expect(hits[0].object).to.be(stripMesh);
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

  it('destroys previous LightRuntimeObjectPixiRenderer geometry and buffers on updateMesh() and destroy()', async () => {
    /** @type {Array<LayerData>} */
    const layers = [
      {
        name: '',
        visibility: true,
        cameras: [],
        effects: [],
        ambientLightColorR: 30,
        ambientLightColorG: 30,
        ambientLightColorB: 30,
        isLightingLayer: false,
        followBaseLayerCamera: false,
        renderingType: '2d',
      },
      {
        name: 'Lighting',
        visibility: true,
        cameras: [],
        effects: [],
        ambientLightColorR: 120,
        ambientLightColorG: 120,
        ambientLightColorB: 120,
        isLightingLayer: true,
        followBaseLayerCamera: false,
        renderingType: '2d',
      },
    ];
    /** @type {Array<ObjectData>} */
    const objects = [
      /** @type {any} */ ({
        name: 'Torch',
        type: 'Lighting::LightObject',
        variables: [],
        behaviors: [],
        effects: [],
        content: {
          radius: 80,
          color: '255;200;120',
          texture: '',
          debugMode: false,
        },
      }),
    ];
    /** @type {Array<InstanceData>} */
    const instances = [
      {
        name: 'Torch',
        persistentUuid: 'torch-1',
        x: 120,
        y: 120,
        z: 0,
        angle: 0,
        rotationX: 0,
        rotationY: 0,
        layer: 'Lighting',
        zOrder: 1,
        customSize: false,
        width: 0,
        height: 0,
        depth: 0,
        locked: false,
        numberProperties: [],
        stringProperties: [],
        initialVariables: [],
      },
    ];

    const { scene } = await createLoadedScene([], layers, objects, instances);
    scene.renderAndStep(1000 / 60);

    const lightObj = /** @type {gdjs.LightRuntimeObject} */ (
      scene.getInstancesOf('Torch')[0]
    );
    expect(lightObj).to.be.ok();
    const renderer = /** @type {gdjs.LightRuntimeObjectPixiRenderer} */ (
      lightObj._renderer
    );
    expect(renderer._light).to.be.ok();
    if (!renderer._light) throw new Error('Expected Light mesh');

    const firstGeometry = renderer._light.geometry;
    const firstVertexBuffer = renderer._pixiVertexBuffer;
    const firstIndexBuffer = renderer._pixiIndexBuffer;
    expect(firstGeometry).to.be.ok();
    expect(firstVertexBuffer).to.be.ok();
    expect(firstIndexBuffer).to.be.ok();

    renderer.updateMesh();
    expect(firstGeometry.buffers).to.be(null);
    expect(firstVertexBuffer && firstVertexBuffer.destroyed).to.be(true);
    expect(firstIndexBuffer && firstIndexBuffer.destroyed).to.be(true);
    expect(renderer._light).to.be.ok();
    expect(renderer._light.geometry).to.not.be(firstGeometry);

    const secondGeometry = renderer._light.geometry;
    const secondVertexBuffer = renderer._pixiVertexBuffer;
    const secondIndexBuffer = renderer._pixiIndexBuffer;
    lightObj.deleteFromScene();
    scene.renderAndStep(1000 / 60);

    expect(secondGeometry.buffers).to.be(null);
    expect(secondVertexBuffer && secondVertexBuffer.destroyed).to.be(true);
    expect(secondIndexBuffer && secondIndexBuffer.destroyed).to.be(true);
    expect(renderer._light).to.be(null);
  });
});
