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

  describe('2D PixiFilter replacement', () => {
    const manager = new gdjs.EffectsManager();
    /** @type {PIXI.Container} */
    let container;
    const target = /** @type {gdjs.EffectsTarget} */ (
      /** @type {unknown} */ ({
        getName: () => 'Test object',
        getRendererObject: () => container,
      })
    );
    /** @type {Record<string, gdjs.PixiFiltersTools.PixiFilter>} */
    let effects;

    /** @param {string} effectType */
    const replaceMiddle = (effectType) =>
      manager.addEffect(
        {
          name: 'Middle',
          effectType,
          doubleParameters: { thickness: 9, blur: 7 },
          stringParameters: {},
          booleanParameters: {},
        },
        effects,
        target
      );

    beforeEach(() => {
      container = new PIXI.Container();
      effects = {};
      for (const name of ['First', 'Middle', 'Last']) {
        const added = manager.addEffect(
          {
            name,
            effectType: 'Outline',
            doubleParameters: { thickness: 2 },
            stringParameters: {},
            booleanParameters: {},
          },
          effects,
          target
        );
        expect(added).to.be(true);
      }
      manager.enableEffect(effects, target, 'Middle', false);
    });

    afterEach(() => {
      for (const filter of container.filters) filter.destroy();
      container.destroy();
    });

    it('keeps the slot and disabled state when changing filter type', () => {
      const [first, original, last] = container.filters;
      expect(replaceMiddle('Blur')).to.be(true);
      const replacement = effects.Middle;
      expect(replacement.pixiFilter).not.to.be(original);
      expect(replacement.getDoubleParameter('blur')).to.be(7);
      expect(replacement.pixiFilter.enabled).to.be(false);
      expect(container.filters.length).to.be(3);
      expect(container.filters[0]).to.be(first);
      expect(container.filters[1]).to.be(replacement.pixiFilter);
      expect(container.filters[2]).to.be(last);

      expect(manager.removeEffect(effects, target, 'Middle')).to.be(true);
      expect(container.filters.length).to.be(2);
      expect(container.filters[0]).to.be(first);
      expect(container.filters[1]).to.be(last);
    });

    /** @param {string} effectType */
    const expectRollback = (effectType) => {
      const original = effects.Middle;
      const filters = [...container.filters];
      expect(replaceMiddle(effectType)).to.be(false);
      expect(effects.Middle).to.be(original);
      expect(original.getDoubleParameter('thickness')).to.be(2);
      expect(original.pixiFilter.enabled).to.be(false);
      expect(container.filters.length).to.be(filters.length);
      filters.forEach((filter, index) => {
        expect(container.filters[index]).to.be(filter);
      });
    };

    it('ignores replacement parameters for an unknown type', () => {
      expectRollback('Test::UnknownFilter');
    });

    it('preserves the original when construction throws', () => {
      gdjs.PixiFiltersTools.registerFilterCreator('Test::FailedCreation', {
        makeFilter: () => {
          throw new Error('Simulated filter construction failure');
        },
      });
      expectRollback('Test::FailedCreation');
    });

    it('detaches and destroys a candidate that fails after attaching', () => {
      const creator = gdjs.PixiFiltersTools.getFilterCreator('Outline');
      if (!creator) throw new Error('Expected Outline filter creator');
      let attached = false;
      let destroyed = false;
      gdjs.PixiFiltersTools.registerFilterCreator('Test::FailedApply', {
        makeFilter: (target, data) => {
          const candidate = creator.makeFilter(target, data);
          if (!(candidate instanceof gdjs.PixiFiltersTools.PixiFilter)) {
            throw new Error('Expected a PixiFilter');
          }
          candidate.pixiFilter.on('destroy', () => {
            destroyed = true;
          });
          const apply = candidate.applyEffect.bind(candidate);
          candidate.applyEffect = (target) => {
            attached = apply(target);
            return false;
          };
          return candidate;
        },
      });
      expectRollback('Test::FailedApply');
      expect(attached).to.be(true);
      expect(destroyed).to.be(true);
    });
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
      environmentEffects: layers.reduce((effects, layer) => layer.renderingType === '3d' ? effects.concat(layer.effects) : effects, /** @type {EffectData[]} */ ([])),
      layers: layers.map(layer => layer.renderingType === '3d' ? { ...layer, effects: [] } : layer),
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
    const layer = scene.getRenderer().getSceneView3D();
    if (!layer) throw new Error('Missing world');
    const view3D = layer.view;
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

  it('raycasts against a triangle-strip quad', () => {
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

  it('destroys _debugLight and previous PIXI.Shader instances (preserving cached GlProgram) in LightRuntimeObjectPixiRenderer.updateMesh() and destroy()', async () => {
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
      {
        name: 'Lighting',
        visibility: true,
        cameras: [],
        effects: [],
        ambientLightColorR: 10,
        ambientLightColorG: 10,
        ambientLightColorB: 10,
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
          debugMode: true,
        },
      }),
    ];
    /** @type {Array<InstanceData>} */
    const instances = [
      {
        name: 'Torch',
        persistentUuid: 'torch-debug-1',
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
      usedResources: [],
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
      resources: { resources: [] },
      layouts: [sceneData],
    });
    const game = new gdjs.RuntimeGame(projectData, { isPreview: true });
    runtimeGame = game;
    gameContainer = document.createElement('div');
    document.body.appendChild(gameContainer);
    await game.getRenderer().createStandardCanvas(gameContainer);
    const scene = new gdjs.RuntimeScene(game);
    scene.loadFromScene(game.getSceneAndExtensionsData('Main'));
    scene.renderAndStep(1000 / 60);

    const lightObj = /** @type {gdjs.LightRuntimeObject} */ (
      scene.getInstancesOf('Torch')[0]
    );
    expect(lightObj).to.be.ok();
    const renderer = /** @type {gdjs.LightRuntimeObjectPixiRenderer} */ (
      lightObj._renderer
    );
    expect(renderer._light).to.be.ok();
    expect(renderer._debugLight).to.be.ok();
    if (!renderer._light || !renderer._debugLight) {
      throw new Error('Expected Light mesh and _debugLight container');
    }

    const debugLight = renderer._debugLight;
    const lightingLayer = scene.getLayer('Lighting');
    const layerContainer = lightingLayer.getRenderer().getRendererObject();
    expect(debugLight.parent).to.be(layerContainer);
    expect(layerContainer.children.indexOf(debugLight)).to.not.be(-1);

    const firstShader = renderer._light.shader;
    expect(firstShader).to.be.ok();
    if (!firstShader) throw new Error('Expected first shader');
    const firstGlProgram = firstShader.glProgram;
    expect(firstGlProgram).to.be.ok();

    renderer.updateMesh();
    expect(/** @type {any} */ (firstShader)._destroyed).to.be(true);
    expect(firstShader.glProgram).to.be(null);
    expect(firstGlProgram.fragment).to.not.be(null);
    expect(firstGlProgram.vertex).to.not.be(null);
    expect(renderer._light.shader).to.not.be(firstShader);
    expect(
      renderer._light.shader && renderer._light.shader.glProgram
    ).to.be(firstGlProgram);

    const secondShader = renderer._light.shader;
    expect(secondShader).to.be.ok();
    if (!secondShader) throw new Error('Expected second shader');
    lightObj.deleteFromScene();
    scene.renderAndStep(1000 / 60);

    expect(/** @type {any} */ (secondShader)._destroyed).to.be(true);
    expect(secondShader.glProgram).to.be(null);
    expect(firstGlProgram.fragment).to.not.be(null);
    expect(firstGlProgram.vertex).to.not.be(null);
    expect(debugLight.parent).to.be(null);
    expect(layerContainer.children.indexOf(debugLight)).to.be(-1);
    expect(debugLight.destroyed).to.be(true);
    expect(renderer._debugLight).to.be(null);
    expect(renderer._light).to.be(null);

    // A second light reusing the cached GlProgram still renders cleanly.
    const secondLight = /** @type {gdjs.LightRuntimeObject | null} */ (
      scene.createObject('Torch')
    );
    expect(secondLight).to.be.ok();
    if (secondLight) {
      secondLight.setLayer('Lighting');
      secondLight.setPosition(240, 135);
      scene.renderAndStep(1000 / 60);
      const secondRenderer = /** @type {gdjs.LightRuntimeObjectPixiRenderer} */ (
        secondLight._renderer
      );
      expect(
        secondRenderer._light &&
          secondRenderer._light.shader &&
          secondRenderer._light.shader.glProgram
      ).to.be(firstGlProgram);
    }
  });

  it('inverts single-sided Model3D front-face winding on odd flips without mutating shared materials', async () => {
    /** @type {Array<ResourceData>} */
    const resources = [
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
    /** @type {Array<ObjectData>} */
    const objects = [
      /** @type {any} */ ({
        name: 'SingleSidedShared',
        type: 'Scene3D::Model3DObject',
        variables: [],
        behaviors: [],
        effects: [],
        content: {
          width: 60,
          height: 60,
          depth: 60,
          modelResourceName: 'textured-triangle-red-1.glb',
          rotationX: 0,
          rotationY: 0,
          rotationZ: 0,
          keepAspectRatio: true,
          materialType: 'KeepOriginal',
          originLocation: 'ObjectCenter',
          centerLocation: 'ObjectCenter',
          animations: [],
          crossfadeDuration: 0,
          isCastingShadow: false,
          isReceivingShadow: false,
        },
      }),
    ];
    /** @type {Array<InstanceData>} */
    const instances = [
      {
        name: 'SingleSidedShared',
        persistentUuid: 'tri-a',
        x: 120,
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
      },
      {
        name: 'SingleSidedShared',
        persistentUuid: 'tri-b',
        x: 260,
        y: 135,
        z: 0,
        angle: 0,
        rotationX: 0,
        rotationY: 0,
        layer: '',
        zOrder: 2,
        customSize: true,
        width: 60,
        height: 60,
        depth: 60,
        locked: false,
        numberProperties: [],
        stringProperties: [],
        initialVariables: [],
      },
    ];

    const { game, scene } = await createLoadedScene(
      resources,
      layers,
      objects,
      instances
    );
    scene.renderAndStep(1000 / 60);

    const models = /** @type {Array<gdjs.Model3DRuntimeObject>} */ (
      scene.getInstancesOf('SingleSidedShared')
    );
    expect(models.length).to.be(2);
    const [modelA, modelB] = models;
    const view = scene.getLayer('').getRenderer().getView3D();
    if (!view) throw new Error('Expected a 3D view for the ramp models.');
    view.root.addChild(new PIXI3D.DirectionalLight({ castShadow: true }));

    /**
     * @param {gdjs.Model3DRuntimeObject} obj
     * @returns {PIXI3D.Mesh3D[]}
     */
    const getSingleSidedMeshes = (obj) => {
      /** @type {PIXI3D.Mesh3D[]} */
      const meshes = [];
      obj.get3DRendererObject().traverse((child) => {
        if (
          child instanceof PIXI3D.Mesh3D &&
          child.material &&
          !child.material.doubleSided
        ) {
          meshes.push(child);
        }
      });
      return meshes;
    };

    // Two meshes of each instance draw the same geometry and material.
    for (const model of models) {
      const mesh = getSingleSidedMeshes(model)[0];
      if (!mesh?.parent) throw new Error('Expected an attached ramp mesh.');
      mesh.castShadow = true;
      mesh.parent.addChild(
        new PIXI3D.Mesh3D({
          geometry: mesh.geometry,
          material: mesh.material,
          castShadow: false,
        })
      );
    }
    scene.renderAndStep(1000 / 60);
    const meshesA = getSingleSidedMeshes(modelA);
    const meshesB = getSingleSidedMeshes(modelB);
    expect(meshesA.length).to.be.greaterThan(0);
    expect(meshesB.length).to.be(meshesA.length);
    for (let i = 0; i < meshesA.length; i++) {
      expect(meshesA[i].material).to.be(meshesB[i].material);
      expect(meshesA[i].material.state.clockwiseFrontFace).to.be(false);
    }

    const renderer = game.getRenderer().getPIXIRenderer();
    if (!renderer || !('gl' in renderer)) throw new Error('Expected WebGL.');
    const { gl } = renderer;
    const pixels = new Uint8Array(120 * 120 * 4);
    const countRedPixels = () => {
      // Sample only the region containing model A, allowing the triangle to move when flipped.
      gl.readPixels(60, 75, 120, 120, gl.RGBA, gl.UNSIGNED_BYTE, pixels);
      let count = 0;
      for (let i = 0; i < pixels.length; i += 4) {
        if (pixels[i] > pixels[i + 1] + 20 && pixels[i] > pixels[i + 2] + 20) {
          count++;
        }
      }
      return count;
    };
    expect(countRedPixels()).to.be.greaterThan(0);

    // Odd flip (flipX) clones single-sided material for modelA and sets clockwiseFrontFace = true.
    modelA.flipX(true);
    scene.renderAndStep(1000 / 60);
    const clonedMaterialsA = meshesA.map((m, i) => {
      expect(m.material).to.not.be(meshesB[i].material);
      expect(m.material.state.clockwiseFrontFace).to.be(true);
      expect(meshesB[i].material.state.clockwiseFrontFace).to.be(false);
      return m.material;
    });

    const getBatchKey = (/** @type {PIXI3D.Mesh3D} */ mesh) =>
      mesh._passCache[PIXI3D.RenderPassBit.OPAQUE].batchKey;
    const mirroredKeys = meshesA.map(getBatchKey);
    const shadowPass = PIXI3D.RenderPassBit.SHADOW;
    expect(meshesA[0]._passCache[shadowPass].state.clockwiseFrontFace).to.be(
      false
    );
    expect(meshesB[0]._passCache[shadowPass].state.clockwiseFrontFace).to.be(
      true
    );
    expect(meshesA[1].renderPassMask & shadowPass).to.be(0);
    expect(countRedPixels()).to.be.greaterThan(0);

    // Draw the flipped geometry with the original winding as a negative control.
    for (let i = 0; i < meshesA.length; i++) {
      meshesA[i].material = meshesB[i].material;
    }
    scene.getRenderer().render();
    expect(countRedPixels()).to.be(0);
    scene.renderAndStep(1000 / 60);
    expect(countRedPixels()).to.be.greaterThan(0);

    // Both draw commands must be rebuilt even though the meshes share a material.
    modelA.flipY(true);
    scene.renderAndStep(1000 / 60);
    for (let i = 0; i < meshesA.length; i++) {
      expect(meshesA[i].material.state.clockwiseFrontFace).to.be(false);
      expect(getBatchKey(meshesA[i])).not.to.be(mirroredKeys[i]);
    }

    // A negative transform inside the glTF scene reverses only that mesh.
    meshesA[0].scale.x *= -1;
    scene.renderAndStep(1000 / 60);
    expect(meshesA[0].material.state.clockwiseFrontFace).to.be(true);
    expect(meshesA[1].material.state.clockwiseFrontFace).to.be(false);

    // Deleting modelA destroys its cloned materials without touching modelB's shared material.
    modelA.deleteFromScene();
    scene.renderAndStep(1000 / 60);
    for (const clonedMat of clonedMaterialsA) {
      expect(clonedMat.destroyed).to.be(true);
    }
    for (const meshB of meshesB) {
      expect(meshB.material.destroyed).to.be(false);
    }
  });

  it('keeps a mirrored mesh with a placeholder material out of render passes', () => {
    const winding = new PIXI3D.Model3DWinding(PIXI3D, { shadowFrontFaceClockwise: true });
    const mesh = new PIXI3D.Mesh3D({ geometry: new PIXI3D.CubeGeometry() });
    mesh.scale.x = -1;
    try {
      winding.update(mesh);
      expect(mesh.material).to.be(PIXI3D.BaseMaterial3D.EMPTY);
      expect(mesh.renderPassMask).to.be(0);
    } finally {
      mesh.destroy({ geometry: true });
      winding.destroy();
    }
  });

  it('draws the shadow of a single-sided glTF model on the opposite side after a flip', async () => {
    const size = 128;
    const app = new PIXI.Application();
    await app.init({ width: size, height: size, preference: 'webgl', autoStart: false });

    const winding = new PIXI3D.Model3DWinding(PIXI3D, { shadowFrontFaceClockwise: true });
    /** @type {PIXI3D.Scene3DSource | undefined} */
    let source;
    const planeGeometry = new PIXI3D.PlaneGeometry({ width: 6, height: 6 });
    const planeMaterial = new PIXI3D.Material3D({ baseColor: 0xffffff, metallic: 0 });
    try {
      const url = new URL(
        'base/GDJS/tests/tests-utils/assets/textured-triangle-red-1.glb',
        document.baseURI
      );
      const { json, buffers } = PIXI3D.glbToGltf(await (await fetch(url)).arrayBuffer());
      source = await PIXI3D.parseModel3DWithOwnedTextures(PIXI, PIXI3D, json, buffers, url);

      const view = new PIXI3D.View3D({ autoResize: true, shadowQuality: 'medium' });
      view.camera.mode = 'orthographic';
      view.camera.orthographicSize = 3;
      view.camera.position.set(0, 0, 10);
      app.stage.addChild(view);

      const sun = new PIXI3D.DirectionalLight({
        intensity: 3,
        castShadow: true,
        shadow: { bounds: PIXI3D.Box.fromCenterSize({ x: 0, y: 1, z: 0 }, 8) },
      });
      sun.position.set(0, 2, 2);
      sun.lookAt({ x: 0, y: 0, z: 0 });
      view.root.addChild(sun);
      const receiver = new PIXI3D.Mesh3D({
        geometry: planeGeometry,
        material: planeMaterial,
        castShadow: false,
        receiveShadow: true,
      });
      view.root.addChild(receiver);

      const model = new PIXI3D.Model3D(source);
      // Place the front-facing triangle above the orthographic camera view so it
      // stays out of frame while casting its shadow onto the receiver below.
      model.position.set(0, 2, 2);
      model.scale.set(1.2, 1.2, 1.2);
      view.root.addChild(model);
      /** @type {PIXI3D.Mesh3D[]} */
      const meshes = [];
      model.traverse((node) => {
        if (node instanceof PIXI3D.Mesh3D) {
          node.castShadow = false;
          meshes.push(node);
        }
      });
      expect(meshes.length).to.be(1);

      if (!('gl' in app.renderer)) throw new Error('Expected WebGL.');
      const { gl } = app.renderer;
      const renderPixels = () => {
        app.render();
        const pixels = new Uint8Array(size * size * 4);
        gl.readPixels(0, 0, size, size, gl.RGBA, gl.UNSIGNED_BYTE, pixels);
        return pixels;
      };
      const unshadowed = renderPixels();
      const countShadowPixels = () => {
        const pixels = renderPixels();
        const counts = { left: 0, right: 0 };
        for (let y = 0; y < size; y++) {
          for (let x = 0; x < size; x++) {
            const offset = (y * size + x) * 4;
            if (unshadowed[offset] - pixels[offset] > 20) {
              if (x < size / 2) counts.left++;
              else counts.right++;
            }
          }
        }
        return counts;
      };

      const [mesh] = meshes;
      const originalMaterial = mesh.material;
      mesh.castShadow = true;
      const beforeFlip = countShadowPixels();
      expect(beforeFlip.right).to.be.greaterThan(30);
      expect(beforeFlip.left).to.be.lessThan(beforeFlip.right / 4);

      model.scale.x *= -1;
      const uncorrected = countShadowPixels();
      expect(uncorrected.left + uncorrected.right).to.be(0);

      winding.update(model);
      const afterFlip = countShadowPixels();
      expect(afterFlip.left).to.be.greaterThan(30);
      expect(afterFlip.right).to.be.lessThan(afterFlip.left / 4);

      mesh.material = originalMaterial;
      const withoutShadowOverride = countShadowPixels();
      expect(withoutShadowOverride.left + withoutShadowOverride.right).to.be(0);
    } finally {
      app.destroy(false, { children: true });
      winding.destroy();
      source?.destroy();
      planeGeometry.destroy();
      planeMaterial.destroy();
    }
  });

  it('reverses the shadow pass winding supplied by the renderer', () => {
    for (const shadowFrontFaceClockwise of [true, false]) {
      const winding = new PIXI3D.Model3DWinding(PIXI3D, { shadowFrontFaceClockwise });
      const original = new PIXI3D.Material3D({ doubleSided: true });
      const mesh = new PIXI3D.Mesh3D({ geometry: new PIXI3D.CubeGeometry(), material: original });
      mesh.scale.x = -1;
      try {
        winding.update(mesh);
        expect(mesh.material.state.culling).to.be(false);
        expect(mesh.material.state.clockwiseFrontFace).to.be(true);
        expect(mesh.material._passes[PIXI3D.RenderPassBit.SHADOW].state?.clockwiseFrontFace).to.be(!shadowFrontFaceClockwise);
      } finally {
        mesh.destroy({ geometry: true });
        winding.destroy();
        original.destroy();
      }
    }
  });

  it('loads glTF textures without changing the input image URLs or texture selection', async () => {
    const canvas = document.createElement('canvas');
    canvas.width = 2;
    canvas.height = 2;
    const images = [
      Object.freeze({ uri: 'white-16x16.jpg' }),
      Object.freeze({ uri: canvas.toDataURL('image/webp') }),
    ];
    const textures = [Object.freeze({ source: 0, extensions: { EXT_texture_webp: { source: 1 } } })];
    const data = { asset: { version: '2.0' }, images, textures };
    const url = new URL('base/GDJS/tests/tests-utils/assets/reusable.gltf', document.baseURI);
    const model = await PIXI3D.parseModel3DWithOwnedTextures(PIXI, PIXI3D, data, [], url);
    try {
      expect(images[0].uri).to.be('white-16x16.jpg');
      expect(textures[0].source).to.be(0);
      expect(model.textures[0].width).to.be(2);
    } finally {
      model.destroy();
    }
  });

  it('preserves distinct samplers for textures using the same glTF image', async () => {
    const url = new URL(
      'base/GDJS/tests/tests-utils/assets/model.gltf',
      document.baseURI
    );
    const source = await PIXI3D.parseModel3DWithOwnedTextures(
      PIXI,
      PIXI3D,
      {
        asset: { version: '2.0' },
        images: [{ uri: 'white-16x16.jpg' }],
        samplers: [{ wrapS: 33071 }, { wrapS: 10497 }],
        textures: [
          { source: 0, sampler: 0 },
          { source: 0, sampler: 1 },
          { source: 0, sampler: 0 },
        ],
      },
      [],
      url
    );
    const [clamped, repeated, shared] = source.textures;
    try {
      expect(clamped.source.style.addressModeU).to.be('clamp-to-edge');
      expect(repeated.source.style.addressModeU).to.be('repeat');
      expect(clamped.source).not.to.be(repeated.source);
      expect(shared.source).to.be(clamped.source);
    } finally {
      source.destroy();
    }
    expect(clamped.destroyed).to.be(true);
    expect(repeated.destroyed).to.be(true);
  });

  it('keeps textures alive while unloading another model that references the same image', async () => {
    /** @type {ResourceData[]} */
    const resources = ['clamp', 'repeat', 'clamp-alias'].map((name) => ({
      kind: 'model3D',
      name,
      file:
        'base/GDJS/tests/tests-utils/assets/texture-sampler-' +
        name.replace('-alias', '') +
        '.gltf',
      metadata: '',
      userAdded: false,
    }));
    const manager = new gdjs.Model3DManager(
      /** @type {any} */ ({
        getResource: (/** @type {string} */ name) =>
          resources.find((resource) => resource.name === name),
        getRuntimeGame: () => gdjs.getPixiRuntimeGame(),
        getFullUrl: (/** @type {string} */ url) => url,
        checkIfCredentialsRequired: () => false,
      })
    );
    const textureUrl = new URL(
      'base/GDJS/tests/tests-utils/assets/white-16x16.jpg',
      document.baseURI
    ).href;
    const externalTexture = await PIXI.Assets.load(textureUrl);
    try {
      await Promise.all(
        resources.map(({ name }) => manager.loadResource(name))
      );
      await Promise.all(
        resources.map(({ name }) => manager.processResource(name))
      );
      expect(manager.getModel('clamp-alias')).to.be(manager.getModel('clamp'));
      const [first, second] = resources.map(
        ({ name }) => manager.getRequiredModel(name).textures[0]
      );
      expect(first.source.style.addressModeU).to.be('clamp-to-edge');
      expect(second.source.style.addressModeU).to.be('repeat');

      manager.unloadResource(resources[0]);
      expect(first.destroyed).to.be(false);
      manager.unloadResource(resources[2]);
      expect(first.destroyed).to.be(true);
      expect(second.destroyed).to.be(false);
      expect(second.source.destroyed).to.be(false);
      expect(PIXI.Assets.cache.has(textureUrl)).to.be(true);
      expect(PIXI.Assets.cache.get(textureUrl)).to.be(externalTexture);

      manager.unloadResource(resources[1]);
      expect(second.destroyed).to.be(true);

      await manager.loadResource('repeat');
      const pending = manager.processResource('repeat');
      manager.unloadResource(resources[1]);
      await pending;
      expect(manager.getModel('repeat')).to.be(manager.getModel('missing'));

      await manager.loadResource('repeat');
      await manager.processResource('repeat');
      expect(manager.getRequiredModel('repeat').textures[0].destroyed).to.be(
        false
      );
    } finally {
      manager.dispose();
      await PIXI.Assets.unload(textureUrl);
    }
  });

  it('reports a malformed model and keeps the fallback available', async () => {
    /** @type {ResourceData} */
    const resource = {
      name: 'malformed',
      file: 'base/GDJS/tests/tests-utils/assets/white-16x16.jpg',
      kind: 'model3D',
      metadata: '',
      userAdded: false,
    };
    const manager = new gdjs.Model3DManager(
      /** @type {any} */ ({
        getResource: () => resource,
        getRuntimeGame: () => gdjs.getPixiRuntimeGame(),
        getFullUrl: (/** @type {string} */ url) => url,
        checkIfCredentialsRequired: () => false,
      })
    );
    const output = gdjs.Logger.getLoggerOutput();
    const log = sinon.spy();
    gdjs.Logger.setLoggerOutput({ log });
    try {
      await manager.loadResource(resource.name);
      await manager.processResource(resource.name);
      expect(
        log.calledWith('Model3DManager', sinon.match(resource.file), 'error')
      ).to.be(true);
      expect(manager.getModel(resource.name)).to.be(
        manager.getModel('missing')
      );
    } finally {
      gdjs.Logger.setLoggerOutput(output);
      manager.dispose();
    }
  });

  /**
   * Build an in-memory glTF + binary buffer (and optional GLB) whose single
   * unlit red triangle lies at `[bindMinX..bindMaxX, -0.5..0.5, 0]` in bind pose
   * and shifts by `+shiftX` via skeletal bone 0 at `t >= 0.01`.
   *
   * @param {{ bindMinX?: number, bindMaxX?: number, shiftX?: number, includeUnskinnedTwin?: boolean }} [options]
   */
  const createSkinnedGltfFixture = (options = {}) => {
    const bindMinX = options.bindMinX ?? -0.5;
    const bindMaxX = options.bindMaxX ?? 0.5;
    const bindMidX = (bindMinX + bindMaxX) / 2;
    const shiftX = options.shiftX ?? 0;
    const includeUnskinnedTwin = !!options.includeUnskinnedTwin;

    const positions = new Float32Array([
      bindMinX, -0.5, 0,
      bindMaxX, -0.5, 0,
      bindMidX, 0.5, 0,
    ]);
    const normals = new Float32Array([0, 0, 1, 0, 0, 1, 0, 0, 1]);
    const joints = new Uint8Array([0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0]);
    const weights = new Float32Array([1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0]);
    const indices = new Uint16Array([0, 1, 2]);
    const inverseBindMatrices = new Float32Array([
      1, 0, 0, 0,
      0, 1, 0, 0,
      0, 0, 1, 0,
      0, 0, 0, 1,
    ]);
    const animTimes = new Float32Array([0, 0.01]);
    const animTranslations = new Float32Array([0, 0, 0, shiftX, 0, 0]);

    /** @type {Array<{ bytes: Uint8Array, byteOffset: number, byteLength: number }>} */
    const chunks = [];
    let cursor = 0;
    /** @param {ArrayBufferView} view */
    const appendView = (view) => {
      const bytes = new Uint8Array(
        view.buffer,
        view.byteOffset,
        view.byteLength
      );
      const entry = {
        bytes,
        byteOffset: cursor,
        byteLength: bytes.byteLength,
      };
      chunks.push(entry);
      cursor += Math.ceil(bytes.byteLength / 4) * 4;
      return chunks.length - 1;
    };

    const posView = appendView(positions);
    const normView = appendView(normals);
    const jointView = appendView(joints);
    const weightView = appendView(weights);
    const idxView = appendView(indices);
    const ibmView = appendView(inverseBindMatrices);
    const timeView = appendView(animTimes);
    const transView = appendView(animTranslations);

    const binBuffer = new ArrayBuffer(cursor);
    const binBytes = new Uint8Array(binBuffer);
    for (const chunk of chunks) {
      binBytes.set(chunk.bytes, chunk.byteOffset);
    }

    const bufferViews = chunks.map((chunk) => ({
      buffer: 0,
      byteOffset: chunk.byteOffset,
      byteLength: chunk.byteLength,
    }));

    const accessors = [
      {
        bufferView: posView,
        componentType: 5126,
        count: 3,
        type: 'VEC3',
        min: [bindMinX, -0.5, 0],
        max: [bindMaxX, 0.5, 0],
      },
      { bufferView: normView, componentType: 5126, count: 3, type: 'VEC3' },
      { bufferView: jointView, componentType: 5121, count: 3, type: 'VEC4' },
      { bufferView: weightView, componentType: 5126, count: 3, type: 'VEC4' },
      { bufferView: idxView, componentType: 5123, count: 3, type: 'SCALAR' },
      { bufferView: ibmView, componentType: 5126, count: 1, type: 'MAT4' },
      {
        bufferView: timeView,
        componentType: 5126,
        count: 2,
        type: 'SCALAR',
        min: [0],
        max: [0.01],
      },
      { bufferView: transView, componentType: 5126, count: 2, type: 'VEC3' },
    ];

    /** @type {Array<Record<string, unknown>>} */
    const nodes = [
      { name: 'RootBone', translation: [0, 0, 0] },
      { name: 'SkinnedMeshNode', mesh: 0, skin: 0 },
    ];
    const sceneChildren = [0, 1];
    if (includeUnskinnedTwin) {
      nodes.push({ name: 'UnskinnedTwinNode', mesh: 0 });
      sceneChildren.push(2);
    }

    const json = {
      asset: { version: '2.0' },
      extensionsUsed: ['KHR_materials_unlit'],
      buffers: [{ byteLength: cursor }],
      bufferViews,
      accessors,
      materials: [
        {
          name: 'RedUnlit',
          doubleSided: true,
          pbrMetallicRoughness: { baseColorFactor: [1, 0, 0, 1] },
          extensions: { KHR_materials_unlit: {} },
        },
      ],
      meshes: [
        {
          name: 'TriangleMesh',
          primitives: [
            {
              attributes: {
                POSITION: 0,
                NORMAL: 1,
                JOINTS_0: 2,
                WEIGHTS_0: 3,
              },
              indices: 4,
              material: 0,
            },
          ],
        },
      ],
      skins: [
        {
          joints: [0],
          inverseBindMatrices: 5,
        },
      ],
      animations: [
        {
          name: 'ShiftIntoView',
          samplers: [{ input: 6, interpolation: 'STEP', output: 7 }],
          channels: [{ sampler: 0, target: { node: 0, path: 'translation' } }],
        },
      ],
      nodes,
      scene: 0,
      scenes: [{ nodes: sceneChildren }],
    };

    const jsonText = JSON.stringify(json);
    const jsonRaw = new TextEncoder().encode(jsonText);
    const jsonPaddedLen = Math.ceil(jsonRaw.byteLength / 4) * 4;
    const totalLength = 12 + 8 + jsonPaddedLen + 8 + cursor;
    const glbBuffer = new ArrayBuffer(totalLength);
    const dv = new DataView(glbBuffer);
    const glbBytes = new Uint8Array(glbBuffer);
    dv.setUint32(0, 0x46546c67, true);
    dv.setUint32(4, 2, true);
    dv.setUint32(8, totalLength, true);
    dv.setUint32(12, jsonPaddedLen, true);
    dv.setUint32(16, 0x4e4f534a, true);
    glbBytes.set(jsonRaw, 20);
    for (let i = jsonRaw.byteLength; i < jsonPaddedLen; i++) {
      glbBytes[20 + i] = 0x20;
    }
    const binHeaderOffset = 20 + jsonPaddedLen;
    dv.setUint32(binHeaderOffset, cursor, true);
    dv.setUint32(binHeaderOffset + 4, 0x004e4942, true);
    glbBytes.set(binBytes, binHeaderOffset + 8);

    return { json, binBuffer, glbBuffer };
  };

  it('does not falsely frustum-cull animated skinned Model3D meshes moved out of bind-pose bounds', async () => {
    // 1. Direct View3D + parseModel3DWithOwnedTextures test: bind pose at X=[-101..-99]
    // sits outside the [-1..1] orthographic frustum while bone animation moves it to [ -1..1 ].
    const size = 128;
    const app = new PIXI.Application();
    await app.init({
      width: size,
      height: size,
      preference: 'webgl',
      autoStart: false,
    });
    const directFixture = createSkinnedGltfFixture({
      bindMinX: -101,
      bindMaxX: -99,
      shiftX: 100,
    });
    /** @type {PIXI3D.Scene3DSource | undefined} */
    let directSource;
    /** @type {string | null} */
    let glbUrl = null;
    try {
      directSource = await PIXI3D.parseModel3DWithOwnedTextures(
        PIXI,
        PIXI3D,
        /** @type {any} */ (directFixture.json),
        [directFixture.binBuffer],
        new URL('base/GDJS/tests/tests-utils/assets/skinned.gltf', document.baseURI)
      );
      const view = new PIXI3D.View3D({ autoResize: true });
      view.camera.mode = 'orthographic';
      view.camera.orthographicSize = 1;
      view.camera.position.set(0, 0, 10);
      app.stage.addChild(view);

      const model = new PIXI3D.Model3D(directSource);
      view.root.addChild(model);
      /** @type {PIXI3D.Mesh3D[]} */
      const meshes = [];
      model.traverse((node) => {
        if (node instanceof PIXI3D.Mesh3D) meshes.push(node);
      });
      expect(meshes.length).to.be(1);
      expect(meshes[0].geometry.dynamic).to.be(true);
      expect(meshes[0].geometry.bounds3D.min.x).to.be(-101);
      expect(meshes[0].geometry.bounds3D.max.x).to.be(-99);

      const animState = model.player?.getState('ShiftIntoView');
      expect(animState).to.be.ok();
      if (!animState || !model.player) {
        throw new Error('Expected ShiftIntoView animation state');
      }
      animState.loop = false;
      animState.gotoAndPlay(0);
      model.player.update(/** @type {PIXI.Ticker} */ ({ deltaMS: 20 }));

      if (!('gl' in app.renderer)) throw new Error('Expected WebGL.');
      const { gl } = app.renderer;
      app.render();
      const pixel = new Uint8Array(4);
      gl.readPixels(64, 64, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, pixel);
      expect(pixel[0]).to.be.greaterThan(200);
      expect(pixel[1]).to.be.lessThan(40);
      expect(pixel[2]).to.be.lessThan(40);

      // 2. Full RuntimeScene + Model3DRuntimeObject test with object positioned off-screen
      // to the left (-600, 135) while its bone animation translates +8.4 unitary units (+840px)
      // into screen center (240, 135).
      const sceneFixture = createSkinnedGltfFixture({
        bindMinX: -0.5,
        bindMaxX: 0.5,
        shiftX: 8.4,
      });
      glbUrl = URL.createObjectURL(
        new Blob([sceneFixture.glbBuffer], { type: 'model/gltf-binary' })
      );
      /** @type {Array<ResourceData>} */
      const resources = [
        {
          kind: 'model3D',
          name: 'skinned-shift.glb',
          file: glbUrl,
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
          cameraType: 'orthographic',
        },
      ];
      /** @type {Array<ObjectData>} */
      const objects = [
        /** @type {any} */ ({
          name: 'SkinnedRunner',
          type: 'Scene3D::Model3DObject',
          variables: [],
          behaviors: [],
          effects: [],
          content: {
            width: 100,
            height: 100,
            depth: 100,
            modelResourceName: 'skinned-shift.glb',
            rotationX: 0,
            rotationY: 0,
            rotationZ: 0,
            keepAspectRatio: true,
            materialType: 'KeepOriginal',
            originLocation: 'ObjectCenter',
            centerLocation: 'ObjectCenter',
            animations: [
              {
                name: 'ShiftIntoView',
                source: 'ShiftIntoView',
                loop: false,
                useMultipleLoops: false,
              },
            ],
            crossfadeDuration: 0,
            isCastingShadow: false,
            isReceivingShadow: false,
          },
        }),
      ];
      /** @type {Array<InstanceData>} */
      const instances = [
        {
          name: 'SkinnedRunner',
          persistentUuid: 'skinned-runner-1',
          x: -600,
          y: 135,
          z: 0,
          angle: 0,
          rotationX: 0,
          rotationY: 0,
          layer: '',
          zOrder: 1,
          customSize: true,
          width: 100,
          height: 100,
          depth: 100,
          locked: false,
          numberProperties: [],
          stringProperties: [],
          initialVariables: [],
        },
      ];

      const { game, scene } = await createLoadedScene(
        resources,
        layers,
        objects,
        instances
      );
      scene.renderAndStep(20);
      scene.renderAndStep(20);

      const renderer = game.getRenderer().getPIXIRenderer();
      if (!renderer || !('gl' in renderer)) throw new Error('Expected WebGL.');
      const sceneGl = renderer.gl;
      sceneGl.readPixels(240, 135, 1, 1, sceneGl.RGBA, sceneGl.UNSIGNED_BYTE, pixel);
      expect(pixel[0]).to.be.greaterThan(200);
      expect(pixel[1]).to.be.lessThan(40);
      expect(pixel[2]).to.be.lessThan(40);
    } finally {
      if (glbUrl) URL.revokeObjectURL(glbUrl);
      app.destroy(false, { children: true });
      directSource?.destroy();
    }
  });

  it('isolates shared glTF geometries between skinned and unskinned nodes while keeping static culling active', async () => {
    const size = 128;
    const app = new PIXI.Application();
    await app.init({
      width: size,
      height: size,
      preference: 'webgl',
      autoStart: false,
    });
    const sharedFixture = createSkinnedGltfFixture({
      bindMinX: -101,
      bindMaxX: -99,
      shiftX: 100,
      includeUnskinnedTwin: true,
    });
    /** @type {PIXI3D.Scene3DSource | undefined} */
    let source;
    try {
      source = await PIXI3D.parseModel3DWithOwnedTextures(
        PIXI,
        PIXI3D,
        /** @type {any} */ (sharedFixture.json),
        [sharedFixture.binBuffer],
        new URL('base/GDJS/tests/tests-utils/assets/shared-skin.gltf', document.baseURI)
      );
      const view = new PIXI3D.View3D({ autoResize: true });
      view.camera.mode = 'orthographic';
      view.camera.orthographicSize = 1;
      view.camera.position.set(0, 0, 10);
      app.stage.addChild(view);

      const model = new PIXI3D.Model3D(source);
      view.root.addChild(model);
      /** @type {PIXI3D.Mesh3D[]} */
      const skinnedMeshes = [];
      /** @type {PIXI3D.Mesh3D[]} */
      const unskinnedMeshes = [];
      model.traverse((node) => {
        if (node instanceof PIXI3D.Mesh3D) {
          if (node.skeleton) skinnedMeshes.push(node);
          else unskinnedMeshes.push(node);
        }
      });
      expect(skinnedMeshes.length).to.be(1);
      expect(unskinnedMeshes.length).to.be(1);

      const skinnedGeo = skinnedMeshes[0].geometry;
      const unskinnedGeo = unskinnedMeshes[0].geometry;
      expect(skinnedGeo).not.to.be(unskinnedGeo);
      expect(skinnedGeo.dynamic).to.be(true);
      expect(skinnedGeo.bounds3D.min.x).to.be(-101);
      expect(unskinnedGeo.dynamic).to.be(false);
      expect(unskinnedGeo.boundsSphere.radius).to.be.greaterThan(1);

      const animState = model.player?.getState('ShiftIntoView');
      if (!animState || !model.player) {
        throw new Error('Expected ShiftIntoView animation state');
      }
      animState.loop = false;
      animState.gotoAndPlay(0);
      model.player.update(/** @type {PIXI.Ticker} */ ({ deltaMS: 20 }));

      app.render();
      if (!('gl' in app.renderer)) throw new Error('Expected WebGL.');
      const { gl } = app.renderer;
      const pixel = new Uint8Array(4);
      gl.readPixels(64, 64, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, pixel);
      expect(pixel[0]).to.be.greaterThan(200);
      expect(pixel[1]).to.be.lessThan(40);

      // Verify View3D frustum culling culled the off-frustum unskinned twin while drawing the skinned mesh.
      const opaqueList = view._sceneBatch.drawLists[PIXI3D.RenderPassBit.OPAQUE];
      const commandCount = opaqueList.commandList.count;
      const drawCalls = opaqueList.drawData.drawCalls;
      let totalSurvived = 0;
      for (let i = 0; i < commandCount; i++) {
        totalSurvived += drawCalls[i * 5 + 1];
      }
      expect(opaqueList.view.count).to.be(2);
      expect(totalSurvived).to.be(1);

      view.root.removeChild(model);
      model.destroy();
      source.destroy();
      source = undefined;
      expect(skinnedGeo.buffers).to.be(null);
      expect(unskinnedGeo.buffers).to.be(null);

      // Static Cube3D & static unskinned Model3D keep valid boundsSphere and View3D culling active.
      /** @type {Array<ResourceData>} */
      const staticResources = [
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
          cameraType: 'orthographic',
        },
      ];
      /** @type {Array<ObjectData>} */
      const objects = [
        /** @type {any} */ ({
          name: 'StaticBox',
          type: 'Scene3D::Cube3DObject',
          variables: [],
          behaviors: [],
          effects: [],
          content: {
            width: 50,
            height: 50,
            depth: 50,
            materialType: 'Basic',
            frontFaceResourceName: '',
            backFaceResourceName: '',
            leftFaceResourceName: '',
            rightFaceResourceName: '',
            topFaceResourceName: '',
            bottomFaceResourceName: '',
            enableHotspots: false,
          },
        }),
        /** @type {any} */ ({
          name: 'StaticModel',
          type: 'Scene3D::Model3DObject',
          variables: [],
          behaviors: [],
          effects: [],
          content: {
            width: 50,
            height: 50,
            depth: 50,
            modelResourceName: 'textured-triangle-red-1.glb',
            rotationX: 0,
            rotationY: 0,
            rotationZ: 0,
            keepAspectRatio: true,
            materialType: 'KeepOriginal',
            originLocation: 'ObjectCenter',
            centerLocation: 'ObjectCenter',
            animations: [],
            crossfadeDuration: 0,
            isCastingShadow: false,
            isReceivingShadow: false,
          },
        }),
      ];
      /** @type {Array<InstanceData>} */
      const instances = [
        {
          name: 'StaticBox',
          persistentUuid: 'static-box-in',
          x: 240,
          y: 135,
          z: 0,
          angle: 0,
          rotationX: 0,
          rotationY: 0,
          layer: '',
          zOrder: 1,
          customSize: true,
          width: 50,
          height: 50,
          depth: 50,
          locked: false,
          numberProperties: [],
          stringProperties: [],
          initialVariables: [],
        },
        {
          name: 'StaticBox',
          persistentUuid: 'static-box-out',
          x: -2000,
          y: 135,
          z: 0,
          angle: 0,
          rotationX: 0,
          rotationY: 0,
          layer: '',
          zOrder: 1,
          customSize: true,
          width: 50,
          height: 50,
          depth: 50,
          locked: false,
          numberProperties: [],
          stringProperties: [],
          initialVariables: [],
        },
        {
          name: 'StaticModel',
          persistentUuid: 'static-model-out',
          x: -2000,
          y: 135,
          z: 0,
          angle: 0,
          rotationX: 0,
          rotationY: 0,
          layer: '',
          zOrder: 2,
          customSize: true,
          width: 50,
          height: 50,
          depth: 50,
          locked: false,
          numberProperties: [],
          stringProperties: [],
          initialVariables: [],
        },
      ];
      const { scene } = await createLoadedScene(
        staticResources,
        layers,
        objects,
        instances
      );
      scene.renderAndStep(1000 / 60);
      const sceneView = scene.getLayer('').getRenderer().getView3D();
      if (!sceneView) throw new Error('Expected View3D for static culling check.');
      expect(sceneView.cull).to.be('gpu');

      const boxes = /** @type {Array<gdjs.Cube3DRuntimeObject>} */ (
        scene.getInstancesOf('StaticBox')
      );
      for (const box of boxes) {
        const boxNode = box.get3DRendererObject();
        if (!boxNode) throw new Error('Expected Cube3D node.');
        boxNode.traverse((node) => {
          if (node instanceof PIXI3D.Mesh3D) {
            expect(node.geometry.dynamic).to.be(false);
            expect(node.geometry.boundsSphere.radius).to.be.greaterThan(0);
          }
        });
      }
      const staticModels = /** @type {Array<gdjs.Model3DRuntimeObject>} */ (
        scene.getInstancesOf('StaticModel')
      );
      const staticModelNode = staticModels[0].get3DRendererObject();
      if (!staticModelNode) throw new Error('Expected static Model3D node.');
      staticModelNode.traverse((node) => {
        if (node instanceof PIXI3D.Mesh3D) {
          expect(node.geometry.dynamic).to.be(false);
          expect(node.geometry.boundsSphere.radius).to.be.greaterThan(0);
        }
      });

      const sceneOpaqueList =
        sceneView._sceneBatch.drawLists[PIXI3D.RenderPassBit.OPAQUE];
      let sceneSurvived = 0;
      for (let i = 0; i < sceneOpaqueList.commandList.count; i++) {
        sceneSurvived += sceneOpaqueList.drawData.drawCalls[i * 5 + 1];
      }
      // 6 faces of in-frustum box + 6 faces of off-frustum box + 1 off-frustum static model = 13 total;
      // only the 6 faces of the in-frustum box survive frustum culling.
      expect(sceneOpaqueList.view.count).to.be(13);
      expect(sceneSurvived).to.be(6);
    } finally {
      app.destroy(false, { children: true });
      source?.destroy();
    }
  });
});
