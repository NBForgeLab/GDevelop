// @ts-check

describe('Pixi migration - 2D and 3D rendering', function () {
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
   * @param {Array<InstanceData>} instances
   */
  const createRenderedScene = async (resources, layers, objects, instances) => {
    /** @type {LayoutData} */
    const sceneData = {
      name: 'Main',
      mangledName: 'Main',
      title: '',
      r: 25,
      v: 45,
      b: 85,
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

  it('renders 2d+3d layers combining Cube3D (with tint and hidden face) and 2D Sprite without blank frames', async () => {
    /** @type {Array<ResourceData>} */
    const resources = [
      {
        kind: 'image',
        name: 'tex-white',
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
        renderingType: '2d+3d',
        camera3DNearPlaneDistance: 3,
        camera3DFarPlaneDistance: 10000,
        camera3DFieldOfView: 45,
        cameraType: 'perspective',
      },
    ];
    /** @type {Array<ObjectData>} */
    const objects = [
      /** @type {any} */ ({
        name: 'Cube',
        type: 'Scene3D::Cube3DObject',
        variables: [],
        behaviors: [],
        effects: [],
        content: {
          width: 100,
          height: 100,
          depth: 100,
          enableTextureTransparency: false,
          facesOrientation: 'Y',
          frontFaceResourceName: 'tex-white',
          backFaceResourceName: 'tex-white',
          leftFaceResourceName: 'tex-white',
          rightFaceResourceName: 'tex-white',
          topFaceResourceName: 'tex-white',
          bottomFaceResourceName: 'tex-white',
          frontFaceVisible: true,
          backFaceVisible: false,
          leftFaceVisible: true,
          rightFaceVisible: true,
          topFaceVisible: true,
          bottomFaceVisible: true,
          tint: '255;100;50',
          isCastingShadow: true,
          isReceivingShadow: false,
          materialType: 'Basic',
        },
      }),
      /** @type {any} */ ({
        name: 'OverlaySprite',
        type: 'Sprite',
        variables: [],
        behaviors: [],
        effects: [],
        animations: [
          {
            name: '',
            useMultipleDirections: false,
            directions: [
              {
                looping: false,
                timeBetweenFrames: 0.08,
                sprites: [
                  {
                    image: 'tex-white',
                    hasCustomCollisionMask: false,
                    points: [],
                    originPoint: { name: 'origine', x: 0, y: 0 },
                    centerPoint: {
                      name: 'centre',
                      x: 8,
                      y: 8,
                      automatic: true,
                    },
                    customCollisionMask: [],
                  },
                ],
              },
            ],
          },
        ],
      }),
    ];
    /** @type {Array<InstanceData>} */
    const instances = [
      {
        name: 'Cube',
        persistentUuid: 'cube-1',
        x: 190,
        y: 85,
        z: 0,
        angle: 15,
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
      {
        name: 'OverlaySprite',
        persistentUuid: 'sprite-1',
        x: 20,
        y: 20,
        z: 0,
        angle: 0,
        rotationX: 0,
        rotationY: 0,
        layer: '',
        zOrder: 2,
        customSize: true,
        width: 48,
        height: 48,
        depth: 0,
        locked: false,
        numberProperties: [],
        stringProperties: [],
        initialVariables: [],
      },
    ];

    const { game, scene } = await createRenderedScene(
      resources,
      layers,
      objects,
      instances
    );

    scene.renderAndStep(1000 / 60);

    const layer = scene.getLayer('');
    const renderer = layer.getRenderer();
    const view3D = renderer.getView3D();
    expect(view3D).to.be.ok();
    expect(renderer.getCamera3D()).to.be.ok();
    expect(PIXI.VERSION.indexOf('8.')).to.be(0);

    // Hidden faces on Cube3D must remain visible for raycastability using transparent material.
    const cube = /** @type {gdjs.Cube3DRuntimeObject} */ (
      scene.getInstancesOf('Cube')[0]
    );
    const cubeRoot = cube.get3DRendererObject();
    expect(cubeRoot).to.be.ok();
    if (cubeRoot) {
      let meshCount = 0;
      for (const child of cubeRoot.children) {
        if (child instanceof PIXI3D.Mesh3D) {
          meshCount++;
          expect(child.visible).to.be(true);
        }
      }
      expect(meshCount).to.be(6);
      const [front, back] = /** @type {PIXI3D.Mesh3D[]} */ (
        cubeRoot.children.slice(4)
      );
      expect(front.castShadow).to.be(true);
      expect(back.castShadow).to.be(false);
      cube.setFaceVisibility('front', false);
      expect(front.castShadow).to.be(false);
      expect(front.visible).to.be(true);
      cube.updateShadowCasting(false);
      cube.setFaceVisibility('front', true);
      expect(front.castShadow).to.be(false);
      cube.updateShadowCasting(true);
      expect(front.castShadow).to.be(true);
      expect(back.castShadow).to.be(false);
      expect(front.receiveShadow).to.be(false);
    }

    // Read center pixel and sprite pixel directly from WebGL drawing buffer.
    const pixiRenderer = game.getRenderer().getPIXIRenderer();
    const gl = /** @type {any} */ (pixiRenderer).gl;
    expect(gl).to.be.ok();
    const pixel = new Uint8Array(4);
    gl.readPixels(240, 135, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, pixel);
    expect(pixel[3]).to.be.greaterThan(0);
    // Warm tint should render stronger red channel than blue.
    expect(pixel[0]).to.be.greaterThan(pixel[2]);
  });

  it('composes AmbientLight, DirectionalLight, LinearFog, Bloom, and ToneMapping on View3D cleanly', async () => {
    /** @type {Array<LayerData>} */
    const layers = [
      {
        name: '',
        visibility: true,
        cameras: [],
        effects: [
          {
            name: 'Ambient',
            effectType: 'Scene3D::AmbientLight',
            doubleParameters: { intensity: 0.4 },
            stringParameters: { color: '255;255;255' },
            booleanParameters: {},
          },
          {
            name: 'Sun',
            effectType: 'Scene3D::DirectionalLight',
            doubleParameters: {
              intensity: 1.1,
              elevation: 45,
              rotation: 30,
              shadowDistance: 1500,
              shadowCascades: 3,
              minimumShadowBias: 0.001,
              shadowNormalBias: 0,
            },
            stringParameters: {
              color: '255;240;220',
              top: 'Y-',
              shadowQuality: 'medium',
            },
            booleanParameters: { isCastingShadow: true },
          },
          {
            name: 'Fog',
            effectType: 'Scene3D::LinearFog',
            doubleParameters: { distanceMin: 200, distanceMax: 2000 },
            stringParameters: { color: '25;45;85' },
            booleanParameters: {},
          },
          {
            name: 'Bloom',
            effectType: 'Scene3D::Bloom',
            doubleParameters: { strength: 0.5, radius: 0.4, threshold: 0.8 },
            stringParameters: {},
            booleanParameters: {},
          },
          {
            name: 'Tone',
            effectType: 'Scene3D::ToneMapping',
            doubleParameters: { exposure: 1.0 },
            stringParameters: { mode: 'ACES' },
            booleanParameters: {},
          },
        ],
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
        name: 'Box',
        type: 'Scene3D::Cube3DObject',
        variables: [],
        behaviors: [],
        effects: [],
        content: {
          width: 120,
          height: 120,
          depth: 120,
          materialType: 'StandardWithoutMetalness',
          isCastingShadow: true,
          isReceivingShadow: true,
        },
      }),
    ];
    /** @type {Array<InstanceData>} */
    const instances = [
      {
        name: 'Box',
        persistentUuid: 'lit-box',
        x: 180,
        y: 75,
        z: 0,
        angle: 0,
        rotationX: 0,
        rotationY: 0,
        layer: '',
        zOrder: 1,
        customSize: true,
        width: 120,
        height: 120,
        depth: 120,
        locked: false,
        numberProperties: [],
        stringProperties: [],
        initialVariables: [],
      },
    ];

    const { scene } = await createRenderedScene([], layers, objects, instances);
    scene.renderAndStep(1000 / 60);
    scene.renderAndStep(1000 / 60);

    const view3D = scene.getLayer('').getRenderer().getView3D();
    expect(view3D).to.be.ok();
    if (!view3D) throw new Error('Expected View3D');
    expect(view3D.toneMapping).to.be('aces');
    expect(view3D.passes.length).to.be(1);
    expect(view3D.fog).to.be.ok();
  });

  it('keeps pure 2D layer filterArea aligned on screen after panning the 2D camera', async () => {
    /** @type {Array<ResourceData>} */
    const resources = [
      {
        kind: 'image',
        name: 'tex-green',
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
            name: 'Blur',
            effectType: 'KawaseBlur',
            doubleParameters: {
              blur: 2,
              quality: 2,
              pixelSizeX: 1,
              pixelSizeY: 1,
            },
            stringParameters: {},
            booleanParameters: {},
          },
        ],
        ambientLightColorR: 255,
        ambientLightColorG: 255,
        ambientLightColorB: 255,
        isLightingLayer: false,
        followBaseLayerCamera: false,
        renderingType: '2d',
      },
    ];
    /** @type {Array<ObjectData>} */
    const objects = [
      /** @type {any} */ ({
        name: 'CamSprite',
        type: 'Sprite',
        variables: [],
        behaviors: [],
        effects: [],
        animations: [
          {
            name: '',
            useMultipleDirections: false,
            directions: [
              {
                looping: false,
                timeBetweenFrames: 0.08,
                sprites: [
                  {
                    image: 'tex-green',
                    hasCustomCollisionMask: false,
                    points: [],
                    originPoint: { name: 'origine', x: 0, y: 0 },
                    centerPoint: {
                      name: 'centre',
                      x: 8,
                      y: 8,
                      automatic: true,
                    },
                    customCollisionMask: [],
                  },
                ],
              },
            ],
          },
        ],
      }),
    ];
    /** @type {Array<InstanceData>} */
    const instances = [
      {
        name: 'CamSprite',
        persistentUuid: 'cam-sprite',
        x: 1140,
        y: 1140,
        z: 0,
        angle: 0,
        rotationX: 0,
        rotationY: 0,
        layer: '',
        zOrder: 1,
        customSize: true,
        width: 120,
        height: 120,
        depth: 0,
        locked: false,
        numberProperties: [],
        stringProperties: [],
        initialVariables: [],
      },
    ];

    const { game, scene } = await createRenderedScene(
      resources,
      layers,
      objects,
      instances
    );

    const layer = scene.getLayer('');
    layer.setCameraX(1200, 0);
    layer.setCameraY(1200, 0);

    scene.renderAndStep(1000 / 60);

    // Filter wrapper (`getRendererObject`) must remain untransformed while panning camera.
    const layerContainer = layer.getRenderer().getRendererObject();
    expect(layerContainer.position.x).to.be(0);
    expect(layerContainer.position.y).to.be(0);

    const pixiRenderer = game.getRenderer().getPIXIRenderer();
    const gl = /** @type {any} */ (pixiRenderer).gl;
    const pixel = new Uint8Array(4);
    gl.readPixels(240, 135, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, pixel);
    // White sprite rendered onto dark blue background must remain bright green/white (> 200).
    expect(pixel[1]).to.be.greaterThan(200);
  });

  it('renders ShapePainter drawTorus with filled ring and open hole, and keeps Cube3D UVs non-negative and flipped winding valid', async () => {
    /** @type {Array<ResourceData>} */
    const resources = [
      {
        kind: 'image',
        name: 'tex-white',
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
        renderingType: '2d+3d',
        camera3DNearPlaneDistance: 3,
        camera3DFarPlaneDistance: 10000,
        camera3DFieldOfView: 45,
        cameraType: 'perspective',
      },
    ];
    /** @type {Array<ObjectData>} */
    const objects = [
      /** @type {any} */ ({
        name: 'Painter',
        type: 'PrimitiveDrawing::Drawer',
        variables: [],
        behaviors: [],
        effects: [],
        fillColor: '0;255;0',
        outlineColor: '0;255;0',
        fillOpacity: 255,
        outlineOpacity: 0,
        outlineSize: 0,
        absoluteCoordinates: true,
        clearBetweenFrames: false,
        antialias: false,
      }),
      /** @type {any} */ ({
        name: 'Box',
        type: 'Scene3D::Cube3DObject',
        variables: [],
        behaviors: [],
        effects: [],
        content: {
          width: 100,
          height: 100,
          depth: 100,
          enableTextureTransparency: false,
          facesOrientation: 'Z',
          backFaceUpThroughWhichAxisRotation: 'X',
          frontFaceResourceName: 'tex-white',
          backFaceResourceName: 'tex-white',
          leftFaceResourceName: 'tex-white',
          rightFaceResourceName: 'tex-white',
          topFaceResourceName: 'tex-white',
          bottomFaceResourceName: 'tex-white',
          frontFaceVisible: true,
          backFaceVisible: true,
          leftFaceVisible: true,
          rightFaceVisible: true,
          topFaceVisible: true,
          bottomFaceVisible: true,
          frontFaceResourceRepeat: false,
          backFaceResourceRepeat: false,
          leftFaceResourceRepeat: false,
          rightFaceResourceRepeat: false,
          topFaceResourceRepeat: false,
          bottomFaceResourceRepeat: false,
          tint: '255;255;255',
          isCastingShadow: false,
          isReceivingShadow: false,
          materialType: 'Basic',
        },
      }),
    ];
    /** @type {Array<InstanceData>} */
    const instances = [
      {
        name: 'Painter',
        persistentUuid: 'painter-1',
        x: 0,
        y: 0,
        z: 0,
        angle: 0,
        rotationX: 0,
        rotationY: 0,
        layer: '',
        zOrder: 10,
        customSize: false,
        width: 0,
        height: 0,
        depth: 0,
        locked: false,
        numberProperties: [],
        stringProperties: [],
        initialVariables: [],
      },
      {
        name: 'Box',
        persistentUuid: 'flipped-box',
        x: 190,
        y: 85,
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

    const { game, scene } = await createRenderedScene(
      resources,
      layers,
      objects,
      instances
    );

    const painter = /** @type {any} */ (scene.getInstancesOf('Painter')[0]);
    const box = /** @type {gdjs.Cube3DRuntimeObject} */ (
      scene.getInstancesOf('Box')[0]
    );
    box.flipX(true);

    painter.drawTorus(60, 60, 15, 40, 0, 360);
    scene.renderAndStep(1000 / 60);

    // Check Cube3D non-repeating rotated UVs are in [0, 1] and flipped winding is CCW `[0, 2, 1, 2, 3, 1]`.
    const boxRoot = box.get3DRendererObject();
    expect(boxRoot).to.be.ok();
    if (boxRoot) {
      for (const child of boxRoot.children) {
        if (child instanceof PIXI3D.Mesh3D) {
          const uvs = child.geometry.uvs;
          if (uvs) {
            for (let i = 0; i < uvs.length; i++) {
              expect(uvs[i]).to.be.within(0, 1);
            }
          }
          expect(Array.from(child.geometry.indices)).to.eql([0, 2, 1, 2, 3, 1]);
        }
      }
    }

    const pixiRenderer = game.getRenderer().getPIXIRenderer();
    const gl = /** @type {any} */ (pixiRenderer).gl;
    const pixel = new Uint8Array(4);
    // Flipped opaque Cube3D center must still be visible (not culled away!).
    gl.readPixels(240, 135, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, pixel);
    expect(pixel[0]).to.be.greaterThan(150);

    // Torus ring at (60 + 28, 60) -> canvas bottom-up y = 270 - 60 = 210 must be green!
    gl.readPixels(88, 210, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, pixel);
    expect(pixel[1]).to.be.greaterThan(200);
    expect(pixel[0]).to.be.lessThan(30);

    // Torus hole at (60, 60) -> must NOT be painted green!
    gl.readPixels(60, 210, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, pixel);
    expect(pixel[1]).to.be.lessThan(80);
  });

  it('projects 2d+3d layer onto Z=0 plane with depth occlusion, upright orientation, and 2DPlaneMaxDrawingDistance clamping', async () => {
    /** @type {Array<ResourceData>} */
    const resources = [
      {
        kind: 'image',
        name: 'tex-white',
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
        renderingType: '2d+3d',
        camera3DNearPlaneDistance: 3,
        camera3DFarPlaneDistance: 10000,
        camera3DFieldOfView: 45,
        cameraType: 'perspective',
      },
    ];
    /** @type {Array<ObjectData>} */
    const objects = [
      /** @type {any} */ ({
        name: 'FrontRedCube',
        type: 'Scene3D::Cube3DObject',
        variables: [],
        behaviors: [],
        effects: [],
        content: {
          width: 60,
          height: 60,
          depth: 60,
          enableTextureTransparency: false,
          facesOrientation: 'Y',
          frontFaceResourceName: 'tex-white',
          backFaceResourceName: 'tex-white',
          leftFaceResourceName: 'tex-white',
          rightFaceResourceName: 'tex-white',
          topFaceResourceName: 'tex-white',
          bottomFaceResourceName: 'tex-white',
          frontFaceVisible: true,
          backFaceVisible: true,
          leftFaceVisible: true,
          rightFaceVisible: true,
          topFaceVisible: true,
          bottomFaceVisible: true,
          tint: '255;0;0',
          isCastingShadow: false,
          isReceivingShadow: false,
          materialType: 'Basic',
        },
      }),
      /** @type {any} */ ({
        name: 'BackBlueCube',
        type: 'Scene3D::Cube3DObject',
        variables: [],
        behaviors: [],
        effects: [],
        content: {
          width: 140,
          height: 80,
          depth: 40,
          enableTextureTransparency: false,
          facesOrientation: 'Y',
          frontFaceResourceName: 'tex-white',
          backFaceResourceName: 'tex-white',
          leftFaceResourceName: 'tex-white',
          rightFaceResourceName: 'tex-white',
          topFaceResourceName: 'tex-white',
          bottomFaceResourceName: 'tex-white',
          frontFaceVisible: true,
          backFaceVisible: true,
          leftFaceVisible: true,
          rightFaceVisible: true,
          topFaceVisible: true,
          bottomFaceVisible: true,
          tint: '0;0;255',
          isCastingShadow: false,
          isReceivingShadow: false,
          materialType: 'Basic',
        },
      }),
      /** @type {any} */ ({
        name: 'Mid2DSprite',
        type: 'Sprite',
        variables: [],
        behaviors: [],
        effects: [],
        animations: [
          {
            name: '',
            useMultipleDirections: false,
            directions: [
              {
                looping: false,
                timeBetweenFrames: 0.08,
                sprites: [
                  {
                    image: 'tex-white',
                    hasCustomCollisionMask: false,
                    points: [],
                    originPoint: { name: 'origine', x: 0, y: 0 },
                    centerPoint: {
                      name: 'centre',
                      x: 8,
                      y: 8,
                      automatic: true,
                    },
                    customCollisionMask: [],
                  },
                ],
              },
            ],
          },
        ],
      }),
    ];
    /** @type {Array<InstanceData>} */
    const instances = [
      // Mid 2D sprite (Z=0): green rectangle at [110..370, 65..205].
      {
        name: 'Mid2DSprite',
        persistentUuid: 'mid-sprite',
        x: 110,
        y: 65,
        z: 0,
        angle: 0,
        rotationX: 0,
        rotationY: 0,
        layer: '',
        zOrder: 1,
        customSize: true,
        width: 260,
        height: 140,
        depth: 0,
        locked: false,
        numberProperties: [],
        stringProperties: [],
        initialVariables: [],
      },
      // Top-left 2D sprite (Z=0): red square at [20..80, 20..80] to verify upright flipV.
      {
        name: 'Mid2DSprite',
        persistentUuid: 'topleft-sprite',
        x: 20,
        y: 20,
        z: 0,
        angle: 0,
        rotationX: 0,
        rotationY: 0,
        layer: '',
        zOrder: 2,
        customSize: true,
        width: 60,
        height: 60,
        depth: 0,
        locked: false,
        numberProperties: [],
        stringProperties: [],
        initialVariables: [],
      },
      // Front red cube at z = +20..+80 (in front of Z=0 plane), covering around x=170, y=135.
      {
        name: 'FrontRedCube',
        persistentUuid: 'front-red',
        x: 140,
        y: 105,
        z: 20,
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
      // Back blue cube at z = -120..-80 (behind Z=0 plane), spanning y = 25..105 (top peeks above y=65!).
      {
        name: 'BackBlueCube',
        persistentUuid: 'back-blue',
        x: 240,
        y: 25,
        z: -120,
        angle: 0,
        rotationX: 0,
        rotationY: 0,
        layer: '',
        zOrder: 1,
        customSize: true,
        width: 140,
        height: 80,
        depth: 40,
        locked: false,
        numberProperties: [],
        stringProperties: [],
        initialVariables: [],
      },
    ];

    const { game, scene } = await createRenderedScene(
      resources,
      layers,
      objects,
      instances
    );

    const sprites = /** @type {Array<gdjs.SpriteRuntimeObject>} */ (
      scene.getInstancesOf('Mid2DSprite')
    );
    expect(sprites.length).to.be(2);
    sprites[0].setColor('0;255;0');
    sprites[1].setColor('255;0;0');

    scene.renderAndStep(1000 / 60);

    const pixiRenderer = game.getRenderer().getPIXIRenderer();
    const gl = /** @type {any} */ (pixiRenderer).gl;
    const pixel = new Uint8Array(4);

    // 1. Front red cube (Z > 0) must occlude green 2D sprite (Z = 0) at (170, 135).
    gl.readPixels(170, 135, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, pixel);
    expect(pixel[0]).to.be.greaterThan(200);
    expect(pixel[1]).to.be.lessThan(40);

    // 2. Green 2D sprite (Z = 0) must occlude back blue cube (Z < 0) at (290, 90 -> gl y = 180).
    gl.readPixels(290, 180, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, pixel);
    expect(pixel[1]).to.be.greaterThan(200);
    expect(pixel[2]).to.be.lessThan(40);

    // 3. Transparent 2D area above green sprite at (290, 50 -> gl y = 220) must reveal back blue cube.
    gl.readPixels(290, 220, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, pixel);
    expect(pixel[2]).to.be.greaterThan(180);
    expect(pixel[1]).to.be.lessThan(60);

    // 4. Upright orientation: top-left red sprite at (50, 50 -> gl y = 220) must be red (not flipped to bottom).
    gl.readPixels(50, 220, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, pixel);
    expect(pixel[0]).to.be.greaterThan(200);
    expect(pixel[2]).to.be.lessThan(40);
    gl.readPixels(50, 50, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, pixel);
    expect(pixel[0]).to.be.lessThan(40);

    // 5. Tilted camera projection & 2DPlaneMaxDrawingDistance clamping.
    const layer = scene.getLayer('');
    const renderer = layer.getRenderer();
    const planeMesh = renderer.get2DPlaneMesh3D();
    expect(planeMesh).to.be.ok();
    if (!planeMesh) throw new Error('Expected 2D plane Mesh3D');

    layer.setCameraRotationX(35);
    layer.setCamera2DPlaneMaxDrawingDistance(5000);
    scene.renderAndStep(1000 / 60);
    const largePlaneScaleY = planeMesh.scale.y;
    expect(largePlaneScaleY).to.be.greaterThan(270);

    layer.setCamera2DPlaneMaxDrawingDistance(200);
    scene.renderAndStep(1000 / 60);
    expect(planeMesh.scale.y).to.be.lessThan(largePlaneScaleY);
    expect(planeMesh.scale.y).to.be.within(150, 210);
  });

  it('projects orthographic 2d+3d layer (including tilted/offset at default cameraZ) with depth occlusion and updateResolution()', async () => {
    /** @type {Array<ResourceData>} */
    const resources = [
      {
        kind: 'image',
        name: 'tex-white',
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
        renderingType: '2d+3d',
        camera3DNearPlaneDistance: 3,
        camera3DFarPlaneDistance: 5000,
        camera3DFieldOfView: 45,
        cameraType: 'orthographic',
      },
    ];
    /** @type {Array<ObjectData>} */
    const objects = [
      /** @type {any} */ ({
        name: 'FrontRedCube',
        type: 'Scene3D::Cube3DObject',
        variables: [],
        behaviors: [],
        effects: [],
        content: {
          width: 60,
          height: 100,
          depth: 40,
          enableTextureTransparency: false,
          facesOrientation: 'Y',
          frontFaceResourceName: 'tex-white',
          backFaceResourceName: 'tex-white',
          leftFaceResourceName: 'tex-white',
          rightFaceResourceName: 'tex-white',
          topFaceResourceName: 'tex-white',
          bottomFaceResourceName: 'tex-white',
          frontFaceVisible: true,
          backFaceVisible: true,
          leftFaceVisible: true,
          rightFaceVisible: true,
          topFaceVisible: true,
          bottomFaceVisible: true,
          tint: '255;0;0',
          isCastingShadow: false,
          isReceivingShadow: false,
          materialType: 'Basic',
        },
      }),
      /** @type {any} */ ({
        name: 'BackBlueCube',
        type: 'Scene3D::Cube3DObject',
        variables: [],
        behaviors: [],
        effects: [],
        content: {
          width: 80,
          height: 160,
          depth: 40,
          enableTextureTransparency: false,
          facesOrientation: 'Y',
          frontFaceResourceName: 'tex-white',
          backFaceResourceName: 'tex-white',
          leftFaceResourceName: 'tex-white',
          rightFaceResourceName: 'tex-white',
          topFaceResourceName: 'tex-white',
          bottomFaceResourceName: 'tex-white',
          frontFaceVisible: true,
          backFaceVisible: true,
          leftFaceVisible: true,
          rightFaceVisible: true,
          topFaceVisible: true,
          bottomFaceVisible: true,
          tint: '0;0;255',
          isCastingShadow: false,
          isReceivingShadow: false,
          materialType: 'Basic',
        },
      }),
      /** @type {any} */ ({
        name: 'Mid2DSprite',
        type: 'Sprite',
        variables: [],
        behaviors: [],
        effects: [],
        animations: [
          {
            name: '',
            useMultipleDirections: false,
            directions: [
              {
                looping: false,
                timeBetweenFrames: 0.08,
                sprites: [
                  {
                    image: 'tex-white',
                    hasCustomCollisionMask: false,
                    points: [],
                    originPoint: { name: 'origine', x: 0, y: 0 },
                    centerPoint: {
                      name: 'centre',
                      x: 8,
                      y: 8,
                      automatic: true,
                    },
                    customCollisionMask: [],
                  },
                ],
              },
            ],
          },
        ],
      }),
    ];
    /** @type {Array<InstanceData>} */
    const instances = [
      {
        name: 'Mid2DSprite',
        persistentUuid: 'ortho-mid-sprite',
        x: 140,
        y: 85,
        z: 0,
        angle: 0,
        rotationX: 0,
        rotationY: 0,
        layer: '',
        zOrder: 1,
        customSize: true,
        width: 200,
        height: 100,
        depth: 0,
        locked: false,
        numberProperties: [],
        stringProperties: [],
        initialVariables: [],
      },
      {
        name: 'FrontRedCube',
        persistentUuid: 'ortho-front-red',
        x: 150,
        y: 85,
        z: 20,
        angle: 0,
        rotationX: 0,
        rotationY: 0,
        layer: '',
        zOrder: 1,
        customSize: true,
        width: 60,
        height: 100,
        depth: 40,
        locked: false,
        numberProperties: [],
        stringProperties: [],
        initialVariables: [],
      },
      {
        name: 'BackBlueCube',
        persistentUuid: 'ortho-back-blue',
        x: 200,
        y: 35,
        z: -120,
        angle: 0,
        rotationX: 0,
        rotationY: 0,
        layer: '',
        zOrder: 1,
        customSize: true,
        width: 80,
        height: 160,
        depth: 40,
        locked: false,
        numberProperties: [],
        stringProperties: [],
        initialVariables: [],
      },
    ];

    const { game, scene } = await createRenderedScene(
      resources,
      layers,
      objects,
      instances
    );

    const sprite = /** @type {gdjs.SpriteRuntimeObject} */ (
      scene.getInstancesOf('Mid2DSprite')[0]
    );
    sprite.setColor('0;255;0');
    const frontCube = scene.getInstancesOf('FrontRedCube')[0];
    const backCube = scene.getInstancesOf('BackBlueCube')[0];

    const layer = scene.getLayer('');
    const renderer = layer.getRenderer();
    const planeMesh = renderer.get2DPlaneMesh3D();
    const camera3D = renderer.getCamera3D();
    expect(planeMesh).to.be.ok();
    expect(camera3D).to.be.ok();
    if (!planeMesh || !camera3D)
      throw new Error('Expected 2D plane and Camera3D');

    // Default orthographic cameraZ = (far + near) / 2.
    expect(layer.getCameraZ(null)).to.be.within(2501, 2502);
    expect(Number.isFinite(camera3D.position.x)).to.be(true);
    expect(Number.isFinite(camera3D.position.y)).to.be(true);
    expect(Number.isFinite(camera3D.position.z)).to.be(true);
    expect(Number.isFinite(planeMesh.scale.x)).to.be(true);
    expect(Number.isFinite(planeMesh.scale.y)).to.be(true);

    // Direct verification of LayerPixiRenderer.projectNDCToZ0 for orthographic
    // camera at default cameraZ = (far + near) / 2 and front-half cameraZ = 500.
    const worldScale = scene.getRenderer3DWorldScale();
    const aspect = 480 / 270;
    const hitMid = gdjs.LayerPixiRenderer.projectNDCToZ0(
      camera3D,
      aspect,
      0,
      0
    );
    expect(hitMid).to.be.ok();
    const hitCorner = gdjs.LayerPixiRenderer.projectNDCToZ0(
      camera3D,
      aspect,
      -1,
      -1
    );
    expect(hitCorner).to.be.ok();
    if (hitMid && hitCorner) {
      expect(hitMid.x * worldScale).to.be.within(239.9, 240.1);
      expect(-hitMid.y * worldScale).to.be.within(134.9, 135.1);
      expect(hitCorner.x * worldScale).to.be.within(-0.1, 0.1);
      expect(-hitCorner.y * worldScale).to.be.within(269.9, 270.1);
    }

    scene.renderAndStep(1000 / 60);
    expect(planeMesh.scale.x).to.be.within(479.5, 480.5);
    expect(planeMesh.scale.y).to.be.within(269.5, 270.5);

    const pixiRenderer = game.getRenderer().getPIXIRenderer();
    const gl = /** @type {any} */ (pixiRenderer).gl;
    const pixel = new Uint8Array(4);

    // Un-tilted orthographic occlusion checks.
    gl.readPixels(180, 135, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, pixel);
    expect(pixel[0]).to.be.greaterThan(200);
    expect(pixel[1]).to.be.lessThan(40);

    gl.readPixels(240, 135, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, pixel);
    expect(pixel[1]).to.be.greaterThan(200);
    expect(pixel[2]).to.be.lessThan(40);

    gl.readPixels(240, 210, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, pixel);
    expect(pixel[2]).to.be.greaterThan(180);
    expect(pixel[1]).to.be.lessThan(60);

    // Front-half orthographic cameraZ = 500 (< (far + near) / 2) tilted (-25 deg):
    // previously rays in nz = 0 had origin.z < 0 and projectNDCToZ0 returned null.
    layer.setCameraZ(500, null);
    layer.setCameraRotationX(-25);
    const [frontHalfX, frontHalfY] = layer.convertCoords(240, 135, 0, [0, 0]);
    const frontHalfCenterHit = gdjs.LayerPixiRenderer.projectNDCToZ0(
      camera3D,
      aspect,
      0,
      0
    );
    expect(frontHalfCenterHit).to.be.ok();
    if (frontHalfCenterHit) {
      expect(frontHalfCenterHit.x * worldScale).to.be.within(
        frontHalfX - 1,
        frontHalfX + 1
      );
      expect(-frontHalfCenterHit.y * worldScale).to.be.within(
        frontHalfY - 1,
        frontHalfY + 1
      );
    }
    sprite.setPosition(frontHalfX - 100, frontHalfY - 50);
    frontCube.hide(true);
    backCube.hide(true);
    scene.renderAndStep(1000 / 60);
    expect(planeMesh.visible).to.be(true);
    expect(planeMesh.position.x).to.be.within(frontHalfX - 2, frontHalfX + 2);
    expect(planeMesh.position.y).to.be.within(frontHalfY - 2, frontHalfY + 2);
    gl.readPixels(240, 135, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, pixel);
    expect(pixel[1]).to.be.greaterThan(200);

    // updateResolution() must refresh View3D size, orthographicSize, and 2D plane bounds.
    layer.setCameraRotationX(0);
    layer.setCameraX(400);
    layer.setCameraY(225);
    game.setGameResolutionSize(640, 360);
    scene.onGameResolutionResized();
    // Also verify calling renderer.updateResolution() directly updates camera & plane:
    /** @type {any} */ (scene)._cachedGameResolutionWidth = 800;
    /** @type {any} */ (scene)._cachedGameResolutionHeight = 450;
    renderer.updateResolution();
    const view3D = renderer.getView3D();
    expect(view3D).to.be.ok();
    if (!view3D) throw new Error('Expected View3D');
    expect(view3D.width).to.be(800);
    expect(view3D.height).to.be(450);
    expect(camera3D.orthographicSize).to.be.within(
      400 * scene.getRenderer3DInverseWorldScale() - 0.001,
      400 * scene.getRenderer3DInverseWorldScale() + 0.001
    );
    expect(planeMesh.scale.x).to.be.within(799.5, 800.5);
    expect(planeMesh.scale.y).to.be.within(449.5, 450.5);
  });

  it('renders offset and tilted orthographic 2d+3d layer at default cameraZ = (far + near) / 2 with depth occlusion', async () => {
    /** @type {Array<ResourceData>} */
    const resources = [
      {
        kind: 'image',
        name: 'tex-white',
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
        renderingType: '2d+3d',
        camera3DNearPlaneDistance: 3,
        camera3DFarPlaneDistance: 5000,
        camera3DFieldOfView: 45,
        cameraType: 'orthographic',
      },
    ];
    /**
     * @param {string} name
     * @param {number} height
     * @param {string} tint
     */
    const makeCubeObject = (name, height, tint) =>
      /** @type {any} */ ({
        name,
        type: 'Scene3D::Cube3DObject',
        variables: [],
        behaviors: [],
        effects: [],
        content: {
          width: 80,
          height,
          depth: 40,
          enableTextureTransparency: false,
          facesOrientation: 'Y',
          frontFaceResourceName: 'tex-white',
          backFaceResourceName: 'tex-white',
          leftFaceResourceName: 'tex-white',
          rightFaceResourceName: 'tex-white',
          topFaceResourceName: 'tex-white',
          bottomFaceResourceName: 'tex-white',
          frontFaceVisible: true,
          backFaceVisible: true,
          leftFaceVisible: true,
          rightFaceVisible: true,
          topFaceVisible: true,
          bottomFaceVisible: true,
          tint,
          isCastingShadow: false,
          isReceivingShadow: false,
          materialType: 'Basic',
        },
      });
    /** @type {Array<ObjectData>} */
    const objects = [
      makeCubeObject('FrontRedCube', 100, '255;0;0'),
      makeCubeObject('BackBlueCube', 160, '0;0;255'),
      /** @type {any} */ ({
        name: 'Mid2DSprite',
        type: 'Sprite',
        variables: [],
        behaviors: [],
        effects: [],
        animations: [
          {
            name: '',
            useMultipleDirections: false,
            directions: [
              {
                looping: false,
                timeBetweenFrames: 0.08,
                sprites: [
                  {
                    image: 'tex-white',
                    hasCustomCollisionMask: false,
                    points: [],
                    originPoint: { name: 'origine', x: 0, y: 0 },
                    centerPoint: {
                      name: 'centre',
                      x: 8,
                      y: 8,
                      automatic: true,
                    },
                    customCollisionMask: [],
                  },
                ],
              },
            ],
          },
        ],
      }),
    ];
    /** @type {Array<InstanceData>} */
    const instances = [
      {
        name: 'Mid2DSprite',
        persistentUuid: 'ortho-tilt-mid-sprite',
        x: 140,
        y: 85,
        z: 0,
        angle: 0,
        rotationX: 0,
        rotationY: 0,
        layer: '',
        zOrder: 1,
        customSize: true,
        width: 200,
        height: 100,
        depth: 0,
        locked: false,
        numberProperties: [],
        stringProperties: [],
        initialVariables: [],
      },
      {
        name: 'FrontRedCube',
        persistentUuid: 'ortho-tilt-front-red',
        x: 150,
        y: 85,
        z: 20,
        angle: 0,
        rotationX: 0,
        rotationY: 0,
        layer: '',
        zOrder: 1,
        customSize: true,
        width: 60,
        height: 100,
        depth: 40,
        locked: false,
        numberProperties: [],
        stringProperties: [],
        initialVariables: [],
      },
      {
        name: 'BackBlueCube',
        persistentUuid: 'ortho-tilt-back-blue',
        x: 200,
        y: 35,
        z: -120,
        angle: 0,
        rotationX: 0,
        rotationY: 0,
        layer: '',
        zOrder: 1,
        customSize: true,
        width: 80,
        height: 160,
        depth: 40,
        locked: false,
        numberProperties: [],
        stringProperties: [],
        initialVariables: [],
      },
    ];

    const { game, scene } = await createRenderedScene(
      resources,
      layers,
      objects,
      instances
    );

    const sprite = /** @type {gdjs.SpriteRuntimeObject} */ (
      scene.getInstancesOf('Mid2DSprite')[0]
    );
    sprite.setColor('0;255;0');
    const frontCube = scene.getInstancesOf('FrontRedCube')[0];
    const backCube = scene.getInstancesOf('BackBlueCube')[0];

    const layer = scene.getLayer('');
    const renderer = layer.getRenderer();
    const planeMesh = renderer.get2DPlaneMesh3D();
    const camera3D = renderer.getCamera3D();
    expect(planeMesh).to.be.ok();
    expect(camera3D).to.be.ok();
    if (!planeMesh || !camera3D)
      throw new Error('Expected 2D plane and Camera3D');

    layer.setCameraX(320);
    layer.setCameraY(210);
    layer.setCameraRotationX(25);

    const [targetX, targetY] = layer.convertCoords(240, 135, 0, [0, 0]);
    expect(targetX).to.be.within(319.9, 320.1);
    expect(targetY).to.be.lessThan(-900);

    sprite.setPosition(targetX - 100, targetY - 50);
    frontCube.setPosition(targetX - 90, targetY - 50);
    backCube.setPosition(targetX - 40, targetY - 160);

    scene.renderAndStep(1000 / 60);
    expect(planeMesh.visible).to.be(true);
    expect(planeMesh.position.x).to.be.within(targetX - 2, targetX + 2);
    expect(planeMesh.position.y).to.be.within(targetY - 2, targetY + 2);

    const pixiRenderer = game.getRenderer().getPIXIRenderer();
    const gl = /** @type {any} */ (pixiRenderer).gl;
    const pixel = new Uint8Array(4);

    // Screen center shows green 2D sprite (occluding back blue cube).
    gl.readPixels(240, 135, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, pixel);
    expect(pixel[1]).to.be.greaterThan(200);
    expect(pixel[2]).to.be.lessThan(40);

    // Front red cube at screen (180, 135) occludes green 2D sprite.
    gl.readPixels(180, 135, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, pixel);
    expect(pixel[0]).to.be.greaterThan(200);
    expect(pixel[1]).to.be.lessThan(40);

    // Back blue cube peeks above green sprite at screen (240, 65 -> glY = 205).
    gl.readPixels(240, 205, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, pixel);
    expect(pixel[2]).to.be.greaterThan(180);
    expect(pixel[1]).to.be.lessThan(60);
  });

  it('computes tight oriented Z=0 plane bounds and accurate alignment under 45 deg Z-rotation and zoom', async () => {
    /** @type {Array<ResourceData>} */
    const resources = [
      {
        kind: 'image',
        name: 'tex-white',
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
        renderingType: '2d+3d',
        camera3DNearPlaneDistance: 3,
        camera3DFarPlaneDistance: 10000,
        camera3DFieldOfView: 45,
        cameraType: 'perspective',
      },
    ];
    /** @type {Array<ObjectData>} */
    const objects = [
      /** @type {any} */ ({
        name: 'BackBlueCube',
        type: 'Scene3D::Cube3DObject',
        variables: [],
        behaviors: [],
        effects: [],
        content: {
          width: 120,
          height: 120,
          depth: 40,
          enableTextureTransparency: false,
          facesOrientation: 'Y',
          frontFaceResourceName: 'tex-white',
          backFaceResourceName: 'tex-white',
          leftFaceResourceName: 'tex-white',
          rightFaceResourceName: 'tex-white',
          topFaceResourceName: 'tex-white',
          bottomFaceResourceName: 'tex-white',
          frontFaceVisible: true,
          backFaceVisible: true,
          leftFaceVisible: true,
          rightFaceVisible: true,
          topFaceVisible: true,
          bottomFaceVisible: true,
          tint: '0;0;255',
          isCastingShadow: false,
          isReceivingShadow: false,
          materialType: 'Basic',
        },
      }),
      /** @type {any} */ ({
        name: 'Mid2DSprite',
        type: 'Sprite',
        variables: [],
        behaviors: [],
        effects: [],
        animations: [
          {
            name: '',
            useMultipleDirections: false,
            directions: [
              {
                looping: false,
                timeBetweenFrames: 0.08,
                sprites: [
                  {
                    image: 'tex-white',
                    hasCustomCollisionMask: false,
                    points: [],
                    originPoint: { name: 'origine', x: 0, y: 0 },
                    centerPoint: {
                      name: 'centre',
                      x: 8,
                      y: 8,
                      automatic: true,
                    },
                    customCollisionMask: [],
                  },
                ],
              },
            ],
          },
        ],
      }),
    ];
    /** @type {Array<InstanceData>} */
    const instances = [
      {
        name: 'Mid2DSprite',
        persistentUuid: 'rot-center-green',
        x: 200,
        y: 95,
        z: 0,
        angle: 0,
        rotationX: 0,
        rotationY: 0,
        layer: '',
        zOrder: 1,
        customSize: true,
        width: 80,
        height: 80,
        depth: 0,
        locked: false,
        numberProperties: [],
        stringProperties: [],
        initialVariables: [],
      },
      {
        name: 'Mid2DSprite',
        persistentUuid: 'rot-offset-red',
        x: 285,
        y: 120,
        z: 0,
        angle: 0,
        rotationX: 0,
        rotationY: 0,
        layer: '',
        zOrder: 2,
        customSize: true,
        width: 30,
        height: 30,
        depth: 0,
        locked: false,
        numberProperties: [],
        stringProperties: [],
        initialVariables: [],
      },
      {
        name: 'BackBlueCube',
        persistentUuid: 'rot-back-blue',
        x: 160,
        y: 55,
        z: -120,
        angle: 0,
        rotationX: 0,
        rotationY: 0,
        layer: '',
        zOrder: 1,
        customSize: true,
        width: 160,
        height: 160,
        depth: 40,
        locked: false,
        numberProperties: [],
        stringProperties: [],
        initialVariables: [],
      },
    ];

    const { game, scene } = await createRenderedScene(
      resources,
      layers,
      objects,
      instances
    );

    const sprites = /** @type {Array<gdjs.SpriteRuntimeObject>} */ (
      scene.getInstancesOf('Mid2DSprite')
    );
    sprites[0].setColor('0;255;0');
    sprites[1].setColor('255;0;0');

    const layer = scene.getLayer('');
    const renderer = layer.getRenderer();
    const planeMesh = renderer.get2DPlaneMesh3D();
    expect(planeMesh).to.be.ok();
    if (!planeMesh) throw new Error('Expected 2D plane Mesh3D');

    layer.setCameraRotation(45);
    scene.renderAndStep(1000 / 60);

    // Oriented bounds must match 480x270 tightly without sqrt(2) AABB bloat.
    expect(planeMesh.scale.x).to.be.within(479.5, 480.5);
    expect(planeMesh.scale.y).to.be.within(269.5, 270.5);

    const pixiRenderer = game.getRenderer().getPIXIRenderer();
    const gl = /** @type {any} */ (pixiRenderer).gl;
    const pixel = new Uint8Array(4);

    // Center green sprite at (240, 135).
    gl.readPixels(240, 135, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, pixel);
    expect(pixel[1]).to.be.greaterThan(200);
    expect(pixel[2]).to.be.lessThan(40);

    // Red sprite at (240 + 60, 135) rotates by -45 deg on screen to (282, 93 -> glY = 177).
    gl.readPixels(282, 177, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, pixel);
    expect(pixel[0]).to.be.greaterThan(200);
    expect(pixel[1]).to.be.lessThan(40);

    // Opposite quadrant (282, 93) must be clear background, not red sprite.
    gl.readPixels(282, 93, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, pixel);
    expect(pixel[0]).to.be.lessThan(60);

    // Back blue cube peeking past green sprite at (dx = 0, dy = -50) -> rotated (205, 100 -> glY = 170).
    gl.readPixels(205, 170, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, pixel);
    expect(pixel[2]).to.be.greaterThan(180);
    expect(pixel[1]).to.be.lessThan(60);

    // Zoom 2x while rotated 45 deg: plane bounds shrink tightly to 240x135.
    layer.setCameraZoom(2);
    scene.renderAndStep(1000 / 60);
    expect(planeMesh.scale.x).to.be.within(239.5, 240.5);
    expect(planeMesh.scale.y).to.be.within(134.5, 135.5);

    // At 2x zoom, red sprite at (dx = +60, dy = 0) moves to (240 + 85, 135 - 85) = (325, 50 -> glY = 220).
    gl.readPixels(325, 220, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, pixel);
    expect(pixel[0]).to.be.greaterThan(200);
    expect(pixel[1]).to.be.lessThan(40);
  });

  it('handles tilted perspective occlusion, asymmetric null bottom-corner fallback, and near/far clip plane invariants', async () => {
    /** @type {Array<ResourceData>} */
    const resources = [
      {
        kind: 'image',
        name: 'tex-white',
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
        renderingType: '2d+3d',
        camera3DNearPlaneDistance: 3,
        camera3DFarPlaneDistance: 5000,
        camera3DFieldOfView: 45,
        cameraType: 'perspective',
      },
    ];
    /** @type {Array<ObjectData>} */
    const objects = [
      /** @type {any} */ ({
        name: 'FrontRedCube',
        type: 'Scene3D::Cube3DObject',
        variables: [],
        behaviors: [],
        effects: [],
        content: {
          width: 60,
          height: 100,
          depth: 40,
          enableTextureTransparency: false,
          facesOrientation: 'Y',
          frontFaceResourceName: 'tex-white',
          backFaceResourceName: 'tex-white',
          leftFaceResourceName: 'tex-white',
          rightFaceResourceName: 'tex-white',
          topFaceResourceName: 'tex-white',
          bottomFaceResourceName: 'tex-white',
          frontFaceVisible: true,
          backFaceVisible: true,
          leftFaceVisible: true,
          rightFaceVisible: true,
          topFaceVisible: true,
          bottomFaceVisible: true,
          tint: '255;0;0',
          isCastingShadow: false,
          isReceivingShadow: false,
          materialType: 'Basic',
        },
      }),
      /** @type {any} */ ({
        name: 'BackBlueCube',
        type: 'Scene3D::Cube3DObject',
        variables: [],
        behaviors: [],
        effects: [],
        content: {
          width: 80,
          height: 160,
          depth: 40,
          enableTextureTransparency: false,
          facesOrientation: 'Y',
          frontFaceResourceName: 'tex-white',
          backFaceResourceName: 'tex-white',
          leftFaceResourceName: 'tex-white',
          rightFaceResourceName: 'tex-white',
          topFaceResourceName: 'tex-white',
          bottomFaceResourceName: 'tex-white',
          frontFaceVisible: true,
          backFaceVisible: true,
          leftFaceVisible: true,
          rightFaceVisible: true,
          topFaceVisible: true,
          bottomFaceVisible: true,
          tint: '0;0;255',
          isCastingShadow: false,
          isReceivingShadow: false,
          materialType: 'Basic',
        },
      }),
      /** @type {any} */ ({
        name: 'Mid2DSprite',
        type: 'Sprite',
        variables: [],
        behaviors: [],
        effects: [],
        animations: [
          {
            name: '',
            useMultipleDirections: false,
            directions: [
              {
                looping: false,
                timeBetweenFrames: 0.08,
                sprites: [
                  {
                    image: 'tex-white',
                    hasCustomCollisionMask: false,
                    points: [],
                    originPoint: { name: 'origine', x: 0, y: 0 },
                    centerPoint: {
                      name: 'centre',
                      x: 8,
                      y: 8,
                      automatic: true,
                    },
                    customCollisionMask: [],
                  },
                ],
              },
            ],
          },
        ],
      }),
    ];
    /** @type {Array<InstanceData>} */
    const instances = [
      {
        name: 'Mid2DSprite',
        persistentUuid: 'persp-mid-sprite',
        x: 140,
        y: 85,
        z: 0,
        angle: 0,
        rotationX: 0,
        rotationY: 0,
        layer: '',
        zOrder: 1,
        customSize: true,
        width: 200,
        height: 100,
        depth: 0,
        locked: false,
        numberProperties: [],
        stringProperties: [],
        initialVariables: [],
      },
      {
        name: 'FrontRedCube',
        persistentUuid: 'persp-front-red',
        x: 150,
        y: 85,
        z: 20,
        angle: 0,
        rotationX: 0,
        rotationY: 0,
        layer: '',
        zOrder: 1,
        customSize: true,
        width: 60,
        height: 100,
        depth: 40,
        locked: false,
        numberProperties: [],
        stringProperties: [],
        initialVariables: [],
      },
      {
        name: 'BackBlueCube',
        persistentUuid: 'persp-back-blue',
        x: 200,
        y: 35,
        z: -120,
        angle: 0,
        rotationX: 0,
        rotationY: 0,
        layer: '',
        zOrder: 1,
        customSize: true,
        width: 80,
        height: 220,
        depth: 40,
        locked: false,
        numberProperties: [],
        stringProperties: [],
        initialVariables: [],
      },
    ];

    const { game, scene } = await createRenderedScene(
      resources,
      layers,
      objects,
      instances
    );

    const sprite = /** @type {gdjs.SpriteRuntimeObject} */ (
      scene.getInstancesOf('Mid2DSprite')[0]
    );
    sprite.setColor('0;255;0');
    const frontCube = scene.getInstancesOf('FrontRedCube')[0];
    const backCube = scene.getInstancesOf('BackBlueCube')[0];

    const layer = scene.getLayer('');
    const renderer = layer.getRenderer();
    const planeMesh = renderer.get2DPlaneMesh3D();
    const camera3D = renderer.getCamera3D();
    expect(planeMesh).to.be.ok();
    expect(camera3D).to.be.ok();
    if (!planeMesh || !camera3D)
      throw new Error('Expected 2D plane and Camera3D');

    const pixiRenderer = game.getRenderer().getPIXIRenderer();
    const gl = /** @type {any} */ (pixiRenderer).gl;
    const pixel = new Uint8Array(4);

    // 1. Tilted perspective 2d+3d occlusion & alignment.
    layer.setCameraRotationX(25);
    const [tiltX, tiltY] = layer.convertCoords(240, 135, 0, [0, 0]);
    sprite.setPosition(tiltX - 100, tiltY - 30);
    sprite.setHeight(60);
    frontCube.setPosition(tiltX - 95, tiltY - 50);
    backCube.setPosition(tiltX - 40, tiltY - 170);

    scene.renderAndStep(1000 / 60);
    expect(planeMesh.visible).to.be(true);

    // Center shows green 2D sprite (occluding back blue cube).
    gl.readPixels(240, 135, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, pixel);
    expect(pixel[1]).to.be.greaterThan(200);
    expect(pixel[2]).to.be.lessThan(40);

    // Front red cube at left of center occludes green 2D sprite.
    gl.readPixels(175, 135, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, pixel);
    expect(pixel[0]).to.be.greaterThan(200);
    expect(pixel[1]).to.be.lessThan(40);

    // Back blue cube peeks above green sprite at (240, 85 -> glY = 185).
    gl.readPixels(240, 185, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, pixel);
    expect(pixel[2]).to.be.greaterThan(180);
    expect(pixel[1]).to.be.lessThan(60);

    // 2. near < far invariant in setCamera3DNearPlaneDistance / setCamera3DFarPlaneDistance.
    layer.setCameraRotationX(0);
    layer.setCameraRotationY(0);
    layer.setCamera3DNearPlaneDistance(50000);
    expect(camera3D.near).to.be.greaterThan(0);
    expect(camera3D.far).to.be.greaterThan(camera3D.near);
    expect(layer.getCamera3DNearPlaneDistance()).to.be.lessThan(
      layer.getCamera3DFarPlaneDistance()
    );
    expect(Number.isFinite(planeMesh.scale.x)).to.be(true);

    layer.setCamera3DFarPlaneDistance(0);
    expect(camera3D.near).to.be.greaterThan(0);
    expect(camera3D.far).to.be.greaterThan(camera3D.near);
    expect(layer.getCamera3DFarPlaneDistance()).to.be.greaterThan(
      layer.getCamera3DNearPlaneDistance()
    );

    layer.setCamera3DNearPlaneDistance(NaN);
    layer.setCamera3DFarPlaneDistance(-10);
    expect(camera3D.near).to.be.greaterThan(0);
    expect(camera3D.far).to.be.greaterThan(camera3D.near);

    // 3. Lighting layer renderOnPixiRenderTexture tracks pixiRenderer.resolution.
    scene.addLayer({
      name: 'Lighting',
      visibility: true,
      cameras: [],
      effects: [],
      ambientLightColorR: 128,
      ambientLightColorG: 128,
      ambientLightColorB: 128,
      isLightingLayer: true,
      followBaseLayerCamera: false,
      renderingType: '2d',
    });
    const lightingLayer = scene.getLayer('Lighting');
    const lightingRenderer = lightingLayer.getRenderer();
    const lightingSprite = lightingRenderer.getLightingSprite();
    expect(lightingSprite).to.be.ok();
    if (!lightingSprite) throw new Error('Expected lighting sprite');
    if (!pixiRenderer) throw new Error('Expected PIXIRenderer');
    const lightingTexture = lightingSprite.texture;
    const prevResolution = pixiRenderer.resolution;
    try {
      pixiRenderer.resolution = 2;
      lightingRenderer.renderOnPixiRenderTexture(pixiRenderer);
      expect(lightingTexture.source.resolution).to.be(2);
    } finally {
      pixiRenderer.resolution = prevResolution;
    }
  });

  /**
   * Create a minimal perspective 2d+3d scene with one green 2D Sprite for
   * testing extreme/asymmetric tilted camera frustum projection at first frame.
   * @param {number} spriteWidth
   * @param {number} spriteHeight
   */
  const createTiltedPerspectiveSpriteScene = async (
    spriteWidth,
    spriteHeight
  ) => {
    /** @type {Array<ResourceData>} */
    const resources = [
      {
        kind: 'image',
        name: 'tex-white',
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
        renderingType: '2d+3d',
        camera3DNearPlaneDistance: 3,
        camera3DFarPlaneDistance: 5000,
        camera3DFieldOfView: 45,
        cameraType: 'perspective',
      },
    ];
    /** @type {Array<ObjectData>} */
    const objects = [
      /** @type {any} */ ({
        name: 'Anchor3DCube',
        type: 'Scene3D::Cube3DObject',
        variables: [],
        behaviors: [],
        effects: [],
        content: {
          width: 10,
          height: 10,
          depth: 10,
          enableTextureTransparency: false,
          facesOrientation: 'Y',
          frontFaceResourceName: 'tex-white',
          backFaceResourceName: 'tex-white',
          leftFaceResourceName: 'tex-white',
          rightFaceResourceName: 'tex-white',
          topFaceResourceName: 'tex-white',
          bottomFaceResourceName: 'tex-white',
          frontFaceVisible: true,
          backFaceVisible: true,
          leftFaceVisible: true,
          rightFaceVisible: true,
          topFaceVisible: true,
          bottomFaceVisible: true,
          tint: '0;0;255',
          isCastingShadow: false,
          isReceivingShadow: false,
          materialType: 'Basic',
        },
      }),
      /** @type {any} */ ({
        name: 'Mid2DSprite',
        type: 'Sprite',
        variables: [],
        behaviors: [],
        effects: [],
        animations: [
          {
            name: '',
            useMultipleDirections: false,
            directions: [
              {
                looping: false,
                timeBetweenFrames: 0.08,
                sprites: [
                  {
                    image: 'tex-white',
                    hasCustomCollisionMask: false,
                    points: [],
                    originPoint: { name: 'origine', x: 0, y: 0 },
                    centerPoint: {
                      name: 'centre',
                      x: 8,
                      y: 8,
                      automatic: true,
                    },
                    customCollisionMask: [],
                  },
                ],
              },
            ],
          },
        ],
      }),
    ];
    /** @type {Array<InstanceData>} */
    const instances = [
      {
        name: 'Mid2DSprite',
        persistentUuid: 'tilted-persp-sprite',
        x: 140,
        y: 85,
        z: 0,
        angle: 0,
        rotationX: 0,
        rotationY: 0,
        layer: '',
        zOrder: 1,
        customSize: true,
        width: spriteWidth,
        height: spriteHeight,
        depth: 0,
        locked: false,
        numberProperties: [],
        stringProperties: [],
        initialVariables: [],
      },
      {
        name: 'Anchor3DCube',
        persistentUuid: 'tilted-persp-anchor',
        x: -500,
        y: -500,
        z: -200,
        angle: 0,
        rotationX: 0,
        rotationY: 0,
        layer: '',
        zOrder: 1,
        customSize: true,
        width: 10,
        height: 10,
        depth: 10,
        locked: false,
        numberProperties: [],
        stringProperties: [],
        initialVariables: [],
      },
    ];
    const { game, scene } = await createRenderedScene(
      resources,
      layers,
      objects,
      instances
    );
    const sprite = /** @type {gdjs.SpriteRuntimeObject} */ (
      scene.getInstancesOf('Mid2DSprite')[0]
    );
    sprite.setColor('0;255;0');
    const layer = scene.getLayer('');
    const planeMesh = layer.getRenderer().get2DPlaneMesh3D();
    expect(planeMesh).to.be.ok();
    if (!planeMesh) throw new Error('Expected 2D plane Mesh3D');
    return { game, scene, sprite, layer, planeMesh };
  };

  it('clamps steep tilt where both bottom corners miss Z=0 (rotationX = -65)', async () => {
    const { game, scene, sprite, layer, planeMesh } =
      await createTiltedPerspectiveSpriteScene(200, 60);

    layer.setCameraRotationX(-65);
    const [downX, downY] = layer.convertCoords(240, 135, 0, [0, 0]);
    sprite.setPosition(downX - 100, downY - 30);
    scene.renderAndStep(1000 / 60);

    expect(planeMesh.visible).to.be(true);
    expect(Number.isFinite(planeMesh.scale.x)).to.be(true);
    expect(Number.isFinite(planeMesh.scale.y)).to.be(true);
    expect(Number.isFinite(planeMesh.position.x)).to.be(true);
    expect(Number.isFinite(planeMesh.position.y)).to.be(true);

    const gl = /** @type {any} */ (game.getRenderer().getPIXIRenderer()).gl;
    const pixel = new Uint8Array(4);
    gl.readPixels(240, 135, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, pixel);
    expect(pixel[1]).to.be.greaterThan(200);
  });

  it('handles asymmetric tilt where one bottom corner misses Z=0 (rotationX = 25, rotationY = 55)', async () => {
    const { game, scene, sprite, layer, planeMesh } =
      await createTiltedPerspectiveSpriteScene(240, 120);

    layer.setCameraRotationX(25);
    layer.setCameraRotationY(55);
    const [asymX, asymY] = layer.convertCoords(240, 135, 0, [0, 0]);
    sprite.setPosition(asymX - 120, asymY - 60);
    scene.renderAndStep(1000 / 60);

    expect(planeMesh.visible).to.be(true);
    expect(Number.isFinite(planeMesh.scale.x)).to.be(true);
    expect(Number.isFinite(planeMesh.scale.y)).to.be(true);
    expect(Number.isFinite(planeMesh.position.x)).to.be(true);
    expect(Number.isFinite(planeMesh.position.y)).to.be(true);

    const gl = /** @type {any} */ (game.getRenderer().getPIXIRenderer()).gl;
    const pixel = new Uint8Array(4);
    gl.readPixels(240, 135, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, pixel);
    expect(pixel[1]).to.be.greaterThan(200);
  });

  it('renders LoadingScreenRenderer GDevelop splash logo after async decode at proper scale without resizing', async () => {
    const projectData = gdjs.createProjectData({
      propertiesOverrides: { windowWidth: 480, windowHeight: 270 },
    });
    runtimeGame = new gdjs.RuntimeGame(projectData);
    gameContainer = document.createElement('div');
    document.body.appendChild(gameContainer);
    await runtimeGame.getRenderer().createStandardCanvas(gameContainer);

    const logoCanvas = document.createElement('canvas');
    logoCanvas.width = 200;
    logoCanvas.height = 40;
    const ctx = logoCanvas.getContext('2d');
    if (!ctx) throw new Error('Expected 2d canvas context');
    ctx.fillStyle = '#00ff00';
    ctx.fillRect(0, 0, logoCanvas.width, logoCanvas.height);

    const prevLogo = gdjs.gdevelopLogo;
    gdjs.gdevelopLogo = logoCanvas.toDataURL('image/png');

    const backgroundLookup = sinon.spy(
      /** @type {gdjs.PixiImageManager} */ (runtimeGame.getImageManager()),
      'getOrLoadPIXITexture'
    );
    let fakeNow = performance.now();
    const nowStub = sinon.stub(performance, 'now').callsFake(() => fakeNow);
    /** @type {gdjs.LoadingScreenRenderer | null} */
    let loadingScreen = null;

    try {
      loadingScreen = new gdjs.LoadingScreenRenderer(
        runtimeGame.getRenderer(),
        /** @type {gdjs.PixiImageManager} */ (runtimeGame.getImageManager()),
        {
          backgroundImageResourceName: '',
          showGDevelopSplash: true,
          showProgressBar: false,
          minDuration: 0,
          backgroundColor: 0x000000,
          backgroundFadeInDuration: 0,
          logoAndProgressFadeInDuration: 0,
          logoAndProgressLogoFadeInDelay: 0,
          progressBarWidthPercent: 50,
          progressBarMinWidth: 0,
          progressBarMaxWidth: 0,
          progressBarHeight: 10,
          progressBarColor: 0xffffff,
        },
        false,
        true
      );

      expect(backgroundLookup.called).to.be(false);
      const logoSprite = loadingScreen._gdevelopLogoSprite;
      expect(logoSprite).to.be.ok();
      if (!logoSprite) throw new Error('Expected GDevelop logo sprite');
      const logoTexture = logoSprite.texture;
      expect(logoTexture).to.not.be(PIXI.Texture.EMPTY);
      expect(logoTexture.dynamic).to.be(true);
      const logoSource = logoTexture.source;
      const logoImage = /** @type {HTMLImageElement} */ (logoSource.resource);
      expect(logoImage instanceof HTMLImageElement).to.be(true);
      expect(logoImage.complete).to.be(false);

      // Render a frame synchronously BEFORE async logoImage finishes decoding.
      fakeNow += 25;
      expect(loadingScreen.renderIfNeeded()).to.be(true);

      const pixiRenderer = runtimeGame.getRenderer().getPIXIRenderer();
      expect(pixiRenderer).to.be.ok();
      if (!pixiRenderer) throw new Error('Expected PIXI Renderer');
      const gl = /** @type {any} */ (pixiRenderer).gl;
      const pixel = new Uint8Array(4);

      // Uninitialized logo must not flash a 1x1 or unscaled pixel before decode.
      gl.readPixels(240, 135, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, pixel);
      expect(pixel[1]).to.be.lessThan(20);

      if (!logoImage.complete) {
        await new Promise((resolve, reject) => {
          logoImage.addEventListener('load', resolve, { once: true });
          logoImage.addEventListener('error', reject, { once: true });
        });
      }
      expect(logoImage.naturalWidth).to.be(200);
      expect(logoImage.naturalHeight).to.be(40);
      expect(gdjs.PixiImageManager.isTextureValid(logoTexture)).to.be(true);

      // Step through fade-in WITHOUT changing canvas dimensions.
      fakeNow += 25;
      expect(loadingScreen.renderIfNeeded()).to.be(true);
      fakeNow += 25;
      expect(loadingScreen.renderIfNeeded()).to.be(true);

      // Expected displayed width on 480x270 (border=35) is 410px (x=35..445, y=94..176).
      expect(Math.abs(logoSprite.width - 410)).to.be.lessThan(1);
      expect(Math.abs(logoSprite.height - 82)).to.be.lessThan(1);

      for (const x of [60, 240, 420]) {
        gl.readPixels(x, 135, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, pixel);
        expect(pixel[1]).to.be.greaterThan(200);
        expect(pixel[0]).to.be.lessThan(20);
      }
      // Outside the logo span must stay background black.
      for (const [x, y] of [
        [15, 135],
        [465, 135],
        [240, 30],
        [240, 240],
      ]) {
        gl.readPixels(x, 270 - y, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, pixel);
        expect(pixel[1]).to.be.lessThan(20);
      }

      await loadingScreen.unload();
      loadingScreen = null;
      expect(logoTexture.destroyed).to.be(true);
      expect(logoSource.destroyed).to.be(true);
    } finally {
      if (loadingScreen) await loadingScreen.unload();
      backgroundLookup.restore();
      nowStub.restore();
      gdjs.gdevelopLogo = prevLogo;
    }
  });

  it('caps LoadingScreenRenderer splash logo at 680px on wide screens and handles invalid logo image errors cleanly', async () => {
    const projectData = gdjs.createProjectData({
      propertiesOverrides: { windowWidth: 1000, windowHeight: 540 },
    });
    runtimeGame = new gdjs.RuntimeGame(projectData);
    gameContainer = document.createElement('div');
    document.body.appendChild(gameContainer);
    await runtimeGame.getRenderer().createStandardCanvas(gameContainer);

    const logoCanvas = document.createElement('canvas');
    logoCanvas.width = 756;
    logoCanvas.height = 133;
    const ctx = logoCanvas.getContext('2d');
    if (!ctx) throw new Error('Expected 2d canvas context');
    ctx.fillStyle = '#00ff00';
    ctx.fillRect(0, 0, logoCanvas.width, logoCanvas.height);

    const prevLogo = gdjs.gdevelopLogo;
    gdjs.gdevelopLogo = logoCanvas.toDataURL('image/png');

    let fakeNow = performance.now();
    const nowStub = sinon.stub(performance, 'now').callsFake(() => fakeNow);
    /** @type {gdjs.LoadingScreenRenderer | null} */
    let loadingScreen = null;
    /** @type {gdjs.LoadingScreenRenderer | null} */
    let brokenLoadingScreen = null;

    try {
      loadingScreen = new gdjs.LoadingScreenRenderer(
        runtimeGame.getRenderer(),
        /** @type {gdjs.PixiImageManager} */ (runtimeGame.getImageManager()),
        {
          backgroundImageResourceName: '',
          showGDevelopSplash: true,
          showProgressBar: false,
          minDuration: 0,
          backgroundColor: 0x000000,
          backgroundFadeInDuration: 0,
          logoAndProgressFadeInDuration: 0,
          logoAndProgressLogoFadeInDelay: 0,
          progressBarWidthPercent: 50,
          progressBarMinWidth: 0,
          progressBarMaxWidth: 0,
          progressBarHeight: 10,
          progressBarColor: 0xffffff,
        },
        false,
        true
      );
      const logoSprite = loadingScreen._gdevelopLogoSprite;
      if (!logoSprite) throw new Error('Expected GDevelop logo sprite');
      const logoImage = /** @type {HTMLImageElement} */ (
        logoSprite.texture.source.resource
      );
      if (!logoImage.complete) {
        await new Promise((resolve, reject) => {
          logoImage.addEventListener('load', resolve, { once: true });
          logoImage.addEventListener('error', reject, { once: true });
        });
      }

      fakeNow += 25;
      loadingScreen.renderIfNeeded();
      fakeNow += 25;
      loadingScreen.renderIfNeeded();

      // Wide screen (1000 - 2 * 150 = 700) must still cap logo display width at 680px.
      expect(Math.abs(logoSprite.width - 680)).to.be.lessThan(1);
      expect(Math.abs(logoSprite.height - (133 * 680) / 756)).to.be.lessThan(1);
      await loadingScreen.unload();
      loadingScreen = null;

      // Invalid logo image URL must log an error, stay hidden, and never divide by 0.
      gdjs.gdevelopLogo = 'data:image/png;base64,not-valid-png';
      brokenLoadingScreen = new gdjs.LoadingScreenRenderer(
        runtimeGame.getRenderer(),
        /** @type {gdjs.PixiImageManager} */ (runtimeGame.getImageManager()),
        {
          backgroundImageResourceName: '',
          showGDevelopSplash: true,
          showProgressBar: false,
          minDuration: 0,
          backgroundColor: 0x000000,
          backgroundFadeInDuration: 0,
          logoAndProgressFadeInDuration: 0,
          logoAndProgressLogoFadeInDelay: 0,
          progressBarWidthPercent: 50,
          progressBarMinWidth: 0,
          progressBarMaxWidth: 0,
          progressBarHeight: 10,
          progressBarColor: 0xffffff,
        },
        false,
        true
      );
      const brokenSprite = brokenLoadingScreen._gdevelopLogoSprite;
      if (!brokenSprite) throw new Error('Expected GDevelop logo sprite');
      const brokenImage = /** @type {HTMLImageElement} */ (
        brokenSprite.texture.source.resource
      );
      await new Promise((resolve) => {
        if (brokenImage.complete) {
          resolve(undefined);
        } else {
          brokenImage.addEventListener('error', () => resolve(undefined), {
            once: true,
          });
          brokenImage.addEventListener('load', () => resolve(undefined), {
            once: true,
          });
        }
      });
      fakeNow += 25;
      expect(brokenLoadingScreen.renderIfNeeded()).to.be(true);
      expect(brokenSprite.visible).to.be(false);
      await brokenLoadingScreen.unload();
      brokenLoadingScreen = null;
    } finally {
      if (loadingScreen) await loadingScreen.unload();
      if (brokenLoadingScreen) await brokenLoadingScreen.unload();
      nowStub.restore();
      gdjs.gdevelopLogo = prevLogo;
    }
  });

  it('tears down LoadingScreenRenderer container, progress GraphicsContext, logo texture, and RAF while preserving PixiImageManager textures', async () => {
    const projectData = gdjs.createProjectData({
      propertiesOverrides: { windowWidth: 480, windowHeight: 270 },
      resources: {
        resources: [
          {
            kind: 'image',
            name: 'bg-tex',
            file: 'base/GDJS/tests/tests-utils/assets/white-16x16.jpg',
            metadata: '',
            userAdded: false,
          },
        ],
      },
    });
    runtimeGame = new gdjs.RuntimeGame(projectData);
    gameContainer = document.createElement('div');
    document.body.appendChild(gameContainer);
    await runtimeGame.getRenderer().createStandardCanvas(gameContainer);

    const imageManager = /** @type {gdjs.PixiImageManager} */ (
      runtimeGame.getImageManager()
    );
    await imageManager.loadResource('bg-tex');
    const bgTexture = imageManager.getPIXITexture('bg-tex');
    expect(gdjs.PixiImageManager.isTextureValid(bgTexture)).to.be(true);

    const logoCanvas = document.createElement('canvas');
    logoCanvas.width = 40;
    logoCanvas.height = 10;
    const prevLogo = gdjs.gdevelopLogo;
    gdjs.gdevelopLogo = logoCanvas.toDataURL('image/png');

    let fakeNow = performance.now();
    const nowStub = sinon.stub(performance, 'now').callsFake(() => fakeNow);
    const cancelRafSpy = sinon.spy(window, 'cancelAnimationFrame');
    /** @type {gdjs.LoadingScreenRenderer | null} */
    let loadingScreen = null;

    try {
      loadingScreen = new gdjs.LoadingScreenRenderer(
        runtimeGame.getRenderer(),
        imageManager,
        {
          backgroundImageResourceName: 'bg-tex',
          showGDevelopSplash: true,
          showProgressBar: true,
          minDuration: 0,
          backgroundColor: 0x000000,
          backgroundFadeInDuration: 0,
          logoAndProgressFadeInDuration: 0,
          logoAndProgressLogoFadeInDelay: 0,
          progressBarWidthPercent: 50,
          progressBarMinWidth: 0,
          progressBarMaxWidth: 0,
          progressBarHeight: 10,
          progressBarColor: 0xffffff,
        },
        false,
        true
      );

      const container = loadingScreen._loadingScreenContainer;
      const bgSprite = loadingScreen._backgroundSprite;
      const logoSprite = loadingScreen._gdevelopLogoSprite;
      const progressGraphics = loadingScreen._progressBarGraphics;
      expect(bgSprite).to.be.ok();
      expect(logoSprite).to.be.ok();
      expect(progressGraphics).to.be.ok();
      if (!bgSprite || !logoSprite || !progressGraphics) {
        throw new Error('Expected loading screen display objects');
      }
      const logoTexture = logoSprite.texture;
      const logoSource = logoTexture.source;
      const progressContext = progressGraphics.context;

      loadingScreen.setPercent(50);
      fakeNow += 25;
      loadingScreen.renderIfNeeded();
      fakeNow += 25;
      loadingScreen.renderIfNeeded();

      await loadingScreen.unload();

      expect(cancelRafSpy.called).to.be(true);
      expect(container.destroyed).to.be(true);
      expect(bgSprite.destroyed).to.be(true);
      expect(logoSprite.destroyed).to.be(true);
      expect(progressGraphics.destroyed).to.be(true);
      expect(progressContext.destroyed).to.be(true);
      expect(logoTexture.destroyed).to.be(true);
      expect(logoSource.destroyed).to.be(true);

      // Background texture owned by PixiImageManager must remain valid and renderable.
      expect(bgTexture.destroyed).to.be(false);
      expect(bgTexture.source.destroyed).to.be(false);
      expect(gdjs.PixiImageManager.isTextureValid(bgTexture)).to.be(true);
      const pixiRenderer = runtimeGame.getRenderer().getPIXIRenderer();
      if (!pixiRenderer) throw new Error('Expected PIXI Renderer');
      const verifyStage = new PIXI.Container();
      const verifySprite = new PIXI.Sprite(bgTexture);
      verifySprite.position.set(10, 10);
      verifyStage.addChild(verifySprite);
      pixiRenderer.render({ container: verifyStage, clear: true });
      const gl = /** @type {any} */ (pixiRenderer).gl;
      const pixel = new Uint8Array(4);
      gl.readPixels(15, 270 - 15, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, pixel);
      expect(pixel[0]).to.be.greaterThan(230);
      verifyStage.destroy({ children: true, texture: false });

      // Internal references must be cleared and post-unload renderIfNeeded must be a safe no-op.
      expect(loadingScreen._backgroundSprite).to.be(null);
      expect(loadingScreen._gdevelopLogoSprite).to.be(null);
      expect(loadingScreen._progressBarGraphics).to.be(null);
      expect(loadingScreen._pixiRenderer).to.be(null);
      expect(loadingScreen.renderIfNeeded()).to.be(true);

      // Pending unload timeout is cancelled and its Promise resolves if _finishLoadingScreen runs early.
      const pendingLoadingScreen = new gdjs.LoadingScreenRenderer(
        runtimeGame.getRenderer(),
        imageManager,
        {
          backgroundImageResourceName: '',
          showGDevelopSplash: false,
          showProgressBar: false,
          minDuration: 10,
          backgroundColor: 0x000000,
          backgroundFadeInDuration: 0,
          logoAndProgressFadeInDuration: 0,
          logoAndProgressLogoFadeInDelay: 0,
          progressBarWidthPercent: 50,
          progressBarMinWidth: 0,
          progressBarMaxWidth: 0,
          progressBarHeight: 10,
          progressBarColor: 0xffffff,
        },
        false,
        true
      );
      const pendingUnloadPromise = pendingLoadingScreen.unload();
      expect(
        /** @type {any} */ (pendingLoadingScreen)._unloadTimeoutId
      ).to.not.be(null);
      /** @type {any} */ (pendingLoadingScreen)._finishLoadingScreen();
      await pendingUnloadPromise;
      expect(/** @type {any} */ (pendingLoadingScreen)._unloadTimeoutId).to.be(
        null
      );
      expect(/** @type {any} */ (pendingLoadingScreen)._unloadResolve).to.be(
        null
      );

      // Re-entrant unload() after FINISHED must be a no-op without arming another timeout.
      await pendingLoadingScreen.unload();
      expect(/** @type {any} */ (pendingLoadingScreen)._unloadTimeoutId).to.be(
        null
      );
    } finally {
      if (loadingScreen) await loadingScreen.unload();
      cancelRafSpy.restore();
      nowStub.restore();
      gdjs.gdevelopLogo = prevLogo;
    }
  });

  it('updates PIXI.Sprite bounds when PixiImageManager.getOrLoadPIXITexture loads asynchronously without resizing', async () => {
    const canvas = document.createElement('canvas');
    canvas.width = 32;
    canvas.height = 32;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Expected 2d canvas context');
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    /** @type {Blob} */
    const blob = await new Promise((resolve, reject) => {
      canvas.toBlob((result) => {
        if (result) resolve(result);
        else reject(new Error('Expected PNG blob'));
      }, 'image/png');
    });
    const blobUrl = URL.createObjectURL(blob);

    try {
      const projectData = gdjs.createProjectData({
        propertiesOverrides: { windowWidth: 480, windowHeight: 270 },
        resources: {
          resources: [
            {
              kind: 'image',
              name: 'on-the-fly-white',
              file: blobUrl,
              metadata: '',
              userAdded: false,
            },
          ],
        },
      });
      runtimeGame = new gdjs.RuntimeGame(projectData);
      gameContainer = document.createElement('div');
      document.body.appendChild(gameContainer);
      await runtimeGame.getRenderer().createStandardCanvas(gameContainer);

      const pixiRenderer = runtimeGame.getRenderer().getPIXIRenderer();
      expect(pixiRenderer).to.be.ok();
      if (!pixiRenderer) throw new Error('Expected PIXI Renderer');

      const imageManager = /** @type {gdjs.PixiImageManager} */ (
        runtimeGame.getImageManager()
      );
      const texture = imageManager.getOrLoadPIXITexture('on-the-fly-white');
      expect(texture).to.not.be(imageManager.getInvalidPIXITexture());
      expect(texture.dynamic).to.be(true);

      const image = /** @type {HTMLImageElement} */ (texture.source.resource);
      expect(image instanceof HTMLImageElement).to.be(true);
      expect(image.complete).to.be(false);

      const stage = new PIXI.Container();
      const sprite = new PIXI.Sprite(texture);
      sprite.position.set(100, 100);
      stage.addChild(sprite);

      pixiRenderer.background.color = 0x000000;
      pixiRenderer.render({ container: stage, clear: true });

      const gl = /** @type {any} */ (pixiRenderer).gl;
      const pixel = new Uint8Array(4);
      gl.readPixels(116, 270 - 116, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, pixel);
      expect(pixel[0]).to.be.lessThan(20);

      await new Promise((resolve, reject) => {
        image.addEventListener('load', () => resolve(undefined), {
          once: true,
        });
        image.addEventListener('error', reject, { once: true });
      });

      expect(texture.width).to.be(32);
      expect(texture.height).to.be(32);

      pixiRenderer.render({ container: stage, clear: true });

      for (const [x, y] of [
        [101, 101],
        [116, 116],
        [130, 130],
      ]) {
        gl.readPixels(x, 270 - y, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, pixel);
        expect(pixel[0]).to.be.greaterThan(230);
        expect(pixel[1]).to.be.greaterThan(230);
        expect(pixel[2]).to.be.greaterThan(230);
      }

      gl.readPixels(136, 270 - 136, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, pixel);
      expect(pixel[0]).to.be.lessThan(20);

      stage.destroy({ children: true, texture: false });
    } finally {
      URL.revokeObjectURL(blobUrl);
    }
  });

  it('destroys generated and loaded textures and TextureSources in PixiImageManager.dispose()', async () => {
    /** @type {Array<ResourceData>} */
    const resources = [
      {
        kind: 'image',
        name: 'tex-white',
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
    const { game } = await createRenderedScene(resources, layers, [], []);
    const pixiRenderer = game.getRenderer().getPIXIRenderer();
    expect(pixiRenderer).to.be.ok();
    if (!pixiRenderer) throw new Error('Expected PIXI Renderer');

    const imageManager = /** @type {gdjs.PixiImageManager} */ (
      game.getImageManager()
    );
    const loadedTex = imageManager.getPIXITexture('tex-white');
    const loadedSource = loadedTex.source;
    const diskTex = imageManager.getOrCreateDiskTexture(12, pixiRenderer);
    const diskSource = diskTex.source;
    const rectTex = imageManager.getOrCreateRectangleTexture(
      16,
      10,
      pixiRenderer
    );
    const rectSource = rectTex.source;
    const scaledTex = imageManager.getOrCreateScaledTexture(
      'tex-white',
      24,
      18,
      pixiRenderer
    );
    const scaledSource = scaledTex.source;
    const invalidTex = imageManager.getInvalidPIXITexture();

    imageManager.dispose();

    expect(loadedTex.destroyed).to.be(true);
    expect(loadedSource.destroyed).to.be(true);
    expect(diskTex.destroyed).to.be(true);
    expect(diskSource.destroyed).to.be(true);
    expect(rectTex.destroyed).to.be(true);
    expect(rectSource.destroyed).to.be(true);
    expect(scaledTex.destroyed).to.be(true);
    expect(scaledSource.destroyed).to.be(true);
    expect(invalidTex.destroyed).to.be(false);
  });

  it('preserves shared-file textures in ResourceCache until the last alias is unloaded, cleans cube-texture keys on unload, and disposes 3D textures/materials in dispose()', async () => {
    const faceBCanvas = document.createElement('canvas');
    faceBCanvas.width = 64;
    faceBCanvas.height = 64;
    const faceBUrl = faceBCanvas.toDataURL('image/png');

    /** @type {Array<ResourceData>} */
    const resources = [
      {
        kind: 'image',
        name: 'shared-a',
        file: 'base/GDJS/tests/tests-utils/assets/white-16x16.jpg',
        metadata: '',
        userAdded: false,
      },
      {
        kind: 'image',
        name: 'shared-b',
        file: 'base/GDJS/tests/tests-utils/assets/white-16x16.jpg',
        metadata: '',
        userAdded: false,
      },
      {
        kind: 'image',
        name: 'shared-c',
        file: 'base/GDJS/tests/tests-utils/assets/white-16x16.jpg',
        metadata: '',
        userAdded: false,
      },
      {
        kind: 'image',
        name: 'cube-face',
        file: 'base/GDJS/tests/tests-utils/assets/64x64.jpg',
        metadata: '',
        userAdded: false,
      },
      {
        kind: 'image',
        name: 'cube-face-b',
        file: faceBUrl,
        metadata: '',
        userAdded: false,
      },
    ];
    const game = gdjs.getPixiRuntimeGame({ resources: { resources } });
    runtimeGame = game;
    gameContainer = document.createElement('div');
    document.body.appendChild(gameContainer);
    await game.getRenderer().createStandardCanvas(gameContainer);

    const imageManager = /** @type {gdjs.PixiImageManager} */ (
      game.getImageManager()
    );
    await imageManager.loadResource('shared-a');
    await imageManager.loadResource('shared-b');
    await imageManager.loadResource('cube-face');

    const texA = imageManager.getPIXITexture('shared-a');
    const texASource = texA.source;
    const texB = imageManager.getPIXITexture('shared-b');
    expect(texA).to.not.be(imageManager.getInvalidPIXITexture());
    expect(texB).to.be(texA);
    expect(texA.destroyed).to.be(false);

    // Unloading an alias that was never loaded must not affect active aliases.
    imageManager.unloadResource(resources[2]);
    expect(texA.destroyed).to.be(false);
    expect(imageManager.getPIXITexture('shared-b')).to.be(texA);

    // Unloading shared-a keeps texA alive and keeps file->content mapped for shared-b and new aliases.
    imageManager.unloadResource(resources[0]);
    expect(texA.destroyed).to.be(false);
    expect(texASource.destroyed).to.be(false);
    expect(imageManager.getPIXITexture('shared-b')).to.be(texA);

    await imageManager.loadResource('shared-c');
    expect(imageManager.getPIXITexture('shared-c')).to.be(texA);

    imageManager.unloadResource(resources[1]);
    expect(texA.destroyed).to.be(false);
    expect(imageManager.getPIXITexture('shared-c')).to.be(texA);

    // Unloading the last remaining alias destroys the texture cleanly.
    imageManager.unloadResource(resources[2]);
    expect(texA.destroyed).to.be(true);
    expect(texASource.destroyed).to.be(true);

    // unloadResource() cleans _loadedCubeTextureKeysByResourceName across ALL face resources.
    await imageManager.loadResource('cube-face-b');
    const cubeTex = imageManager.getCubeTexture(
      'cube-face',
      'cube-face-b',
      'cube-face',
      'cube-face-b',
      'cube-face',
      'cube-face-b'
    );
    expect(cubeTex.destroyed).to.be(false);
    expect(
      /** @type {any} */ (
        imageManager
      )._loadedCubeTextureKeysByResourceName.getValuesFor('cube-face')
    ).to.be.ok();
    expect(
      /** @type {any} */ (
        imageManager
      )._loadedCubeTextureKeysByResourceName.getValuesFor('cube-face-b')
    ).to.be.ok();
    imageManager.unloadResource(resources[3]);
    expect(cubeTex.destroyed).to.be(true);
    expect(/** @type {any} */ (imageManager)._loadedCubeTextures.size).to.be(0);
    expect(
      /** @type {any} */ (
        imageManager
      )._loadedCubeTextureKeysByResourceName.getValuesFor('cube-face')
    ).to.be(undefined);
    expect(
      /** @type {any} */ (
        imageManager
      )._loadedCubeTextureKeysByResourceName.getValuesFor('cube-face-b')
    ).to.be(undefined);

    // dispose() disposes _loadedRepeating3DTextures, _loadedCubeTextures, and _loaded3DMaterials.
    await imageManager.loadResource('cube-face');
    const repeatTex = imageManager.get3DTexture('cube-face', true);
    const cubeTex2 = imageManager.getCubeTexture(
      'cube-face',
      'cube-face',
      'cube-face',
      'cube-face',
      'cube-face',
      'cube-face'
    );
    const mat3d = imageManager.getMaterial3D('cube-face', {
      useTransparentTexture: false,
      forceBasicMaterial: false,
      repeat: true,
    });
    expect(repeatTex.destroyed).to.be(false);
    expect(cubeTex2.destroyed).to.be(false);
    expect(mat3d.destroyed).to.be(false);

    imageManager.dispose();
    expect(repeatTex.destroyed).to.be(true);
    expect(cubeTex2.destroyed).to.be(true);
    expect(mat3d.destroyed).to.be(true);
    expect(
      /** @type {any} */ (imageManager)._loadedRepeating3DTextures.size
    ).to.be(0);
    expect(/** @type {any} */ (imageManager)._loadedCubeTextures.size).to.be(0);
    expect(
      /** @type {any} */ (imageManager)._loadedCubeTextureKeysByResourceName.map
        .size
    ).to.be(0);
    expect(imageManager.getInvalidPIXITexture().destroyed).to.be(false);
  });

  it('passes native HemisphereLight intensity, toggles 3D post-processing via pass.enabled, and enables runtime frustum culling', async () => {
    /** @type {Array<ResourceData>} */
    const resources = [
      {
        kind: 'image',
        name: 'tex-white',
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
            name: 'SkyLight',
            effectType: 'Scene3D::HemisphereLight',
            doubleParameters: { intensity: 2, elevation: 90, rotation: 0 },
            stringParameters: {
              skyColor: '255;255;255',
              groundColor: '128;128;128',
              top: 'Z+',
            },
            booleanParameters: {},
          },
          {
            name: 'BloomFx',
            effectType: 'Scene3D::Bloom',
            doubleParameters: { strength: 0.5, radius: 0.4, threshold: 0.85 },
            stringParameters: {},
            booleanParameters: {},
          },
          {
            name: 'Bcfx',
            effectType: 'Scene3D::BrightnessAndContrast',
            doubleParameters: { brightness: 0.1, contrast: 0 },
            stringParameters: {},
            booleanParameters: {},
          },
        ],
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
        name: 'Box',
        type: 'Scene3D::Cube3DObject',
        variables: [],
        behaviors: [],
        effects: [],
        content: {
          width: 100,
          height: 100,
          depth: 100,
          enableTextureTransparency: false,
          facesOrientation: 'Y',
          frontFaceResourceName: 'tex-white',
          backFaceResourceName: 'tex-white',
          leftFaceResourceName: 'tex-white',
          rightFaceResourceName: 'tex-white',
          topFaceResourceName: 'tex-white',
          bottomFaceResourceName: 'tex-white',
          frontFaceVisible: true,
          backFaceVisible: true,
          leftFaceVisible: true,
          rightFaceVisible: true,
          topFaceVisible: true,
          bottomFaceVisible: true,
          tint: '255;0;0',
          isCastingShadow: false,
          isReceivingShadow: false,
          materialType: 'Basic',
        },
      }),
    ];
    /** @type {Array<InstanceData>} */
    const instances = [
      {
        name: 'Box',
        persistentUuid: 'culled-ok-box',
        x: 190,
        y: 85,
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

    const { game, scene } = await createRenderedScene(
      resources,
      layers,
      objects,
      instances
    );

    const layer = scene.getLayer('');
    const layerRenderer = layer.getRenderer();
    const view3D = layerRenderer.getView3D();
    expect(view3D).to.be.ok();
    if (!view3D) throw new Error('Expected View3D');

    // Runtime frustum culling must be enabled (not 'off').
    expect(view3D.cull).to.not.be('off');

    // The editor, events, network and Pixi use the same intensity units.
    const hemiEnv = /** @type {PIXI3D.Hemisphere} */ (view3D.environment);
    expect(hemiEnv).to.be.ok();
    expect(Math.abs((hemiEnv.intensity ?? 0) - 2)).to.be.lessThan(1e-6);
    const hemiFilter = layer.getRendererEffects()['SkyLight'];
    expect(hemiFilter.getDoubleParameter('intensity')).to.be(2);

    layer.setEffectDoubleParameter('SkyLight', 'intensity', 1);
    expect(Math.abs((hemiEnv.intensity ?? 0) - 1)).to.be.lessThan(1e-6);
    expect(hemiFilter.getDoubleParameter('intensity')).to.be(1);

    const syncData = hemiFilter.getNetworkSyncData();
    hemiFilter.updateFromNetworkSyncData({ ...syncData, i: 6.28 });
    expect(Math.abs((hemiEnv.intensity ?? 0) - 6.28)).to.be.lessThan(1e-6);

    // 3D post-processing effects toggle pass.enabled without dropping from view3D.passes.
    expect(view3D.passes.length).to.be(2);
    expect(view3D.passes[0].enabled).to.be(true);
    expect(view3D.passes[1].enabled).to.be(true);
    expect(layerRenderer.hasPostProcessingPass()).to.be(true);

    layer.enableEffect('BloomFx', false);
    expect(view3D.passes.length).to.be(2);
    expect(view3D.passes[0].enabled).to.be(false);
    expect(view3D.passes[1].enabled).to.be(true);
    expect(layer.isEffectEnabled('BloomFx')).to.be(false);
    expect(layerRenderer.hasPostProcessingPass()).to.be(true);

    layer.enableEffect('Bcfx', false);
    expect(view3D.passes.length).to.be(2);
    expect(view3D.passes[0].enabled).to.be(false);
    expect(view3D.passes[1].enabled).to.be(false);
    expect(layerRenderer.hasPostProcessingPass()).to.be(false);

    layer.enableEffect('BloomFx', true);
    expect(view3D.passes.length).to.be(2);
    expect(view3D.passes[0].enabled).to.be(true);
    expect(layer.isEffectEnabled('BloomFx')).to.be(true);
    expect(layerRenderer.hasPostProcessingPass()).to.be(true);

    // Cube still renders with frustum culling active.
    scene.renderAndStep(1000 / 60);
    const pixiRenderer = game.getRenderer().getPIXIRenderer();
    const gl = /** @type {any} */ (pixiRenderer).gl;
    const pixel = new Uint8Array(4);
    gl.readPixels(240, 135, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, pixel);
    expect(pixel[0]).to.be.greaterThan(150);

    layer.removeEffect('BloomFx');
    expect(view3D.passes.length).to.be(1);
  });

  const createHdrBloomScene = async (secondSky = false) => {
    /** @type {Array<ResourceData>} */
    const resources = [
      {
        kind: 'image',
        name: 'tex-white',
        file: 'base/GDJS/tests/tests-utils/assets/white-16x16.jpg',
        metadata: '',
        userAdded: false,
      },
    ];
    if (secondSky) resources.push({ ...resources[0], name: 'tex-second-sky' });
    /** @type {Array<LayerData>} */
    const layers = [
      {
        name: '',
        visibility: true,
        cameras: [],
        effects: [
          {
            name: 'BloomFx',
            effectType: 'Scene3D::Bloom',
            doubleParameters: { strength: 1.5, radius: 0.6, threshold: 1.2 },
            stringParameters: {},
            booleanParameters: {},
          },
          {
            name: 'HueFx',
            effectType: 'Scene3D::HueAndSaturation',
            doubleParameters: { hue: 0, saturation: 0 },
            stringParameters: {},
            booleanParameters: {},
          },
          {
            name: 'BcFx',
            effectType: 'Scene3D::BrightnessAndContrast',
            doubleParameters: { brightness: 0, contrast: 0 },
            stringParameters: {},
            booleanParameters: {},
          },
          {
            name: 'AoFx',
            effectType: 'Scene3D::SSAO',
            doubleParameters: { radius: 100, maxDistance: 200, intensity: 1 },
            stringParameters: { quality: 'Performance' },
            booleanParameters: {},
          },
        ],
        ambientLightColorR: 0,
        ambientLightColorG: 0,
        ambientLightColorB: 0,
        isLightingLayer: false,
        followBaseLayerCamera: false,
        renderingType: '3d',
        camera3DNearPlaneDistance: 3,
        camera3DFarPlaneDistance: 10000,
        camera3DFieldOfView: 45,
        cameraType: 'orthographic',
      },
    ];

    const { game, scene } = await createRenderedScene(
      resources,
      layers,
      [],
      []
    );
    scene.setBackgroundColor(0, 0, 0);
    const layer = scene.getLayer('');
    const renderer = layer.getRenderer();
    const view3D = renderer.getView3D();
    expect(view3D).to.be.ok();
    if (!view3D) throw new Error('Expected View3D');

    // Add an HDR emissive red box (emissive strength 4.0 > Bloom threshold 1.2).
    // If HueAndSaturation ran beforeToneMapping, its [0,1] clamp would kill the HDR bloom!
    const emissiveMesh = new PIXI3D.Mesh3D({
      geometry: new PIXI3D.CubeGeometry({ width: 1, height: 1, depth: 1 }),
      material: new PIXI3D.Material3D({
        baseColor: 0x101010,
        emissive: { color: 0xff0000, strength: 4 },
      }),
    });
    emissiveMesh.position.set(240, 135, 0);
    emissiveMesh.scale.set(80, 80, 40);
    renderer.add3DRendererObject(emissiveMesh);
    return { game, scene, layer, renderer, view3D, resources };
  };

  const explicitExposure = {
    name: 'Exposure',
    effectType: 'Scene3D::Exposure',
    doubleParameters: { exposure: 3 },
    stringParameters: {},
    booleanParameters: {},
  };
  const toneMapping = {
    name: 'Curve',
    effectType: 'Scene3D::ToneMapping',
    doubleParameters: { exposure: 2 },
    stringParameters: { mode: 'ACES' },
    booleanParameters: {},
  };

  for (const [first, second] of [
    [explicitExposure, toneMapping],
    [toneMapping, explicitExposure],
  ]) {
    it(`resolves view exposure with ${first.name} added first`, async () => {
      const { layer, view3D, scene } = await createHdrBloomScene();
      layer.addEffect(first);
      layer.addEffect(second);
      expect(view3D.exposure).to.be(3);
      expect(view3D.toneMapping).to.be('aces');
      scene.renderAndStep(1000 / 60);
      expect(view3D.exposure).to.be(3);
      layer.removeEffect('Curve');
      expect(view3D.exposure).to.be(3);
      expect(view3D.toneMapping).to.be('none');
      layer.addEffect(toneMapping);
      layer.removeEffect('Exposure');
      expect(view3D.exposure).to.be(2);
      layer.removeEffect('Curve');
      expect(view3D.exposure).to.be(1);
    });
  }

  it('resolves view exposure including zero and synchronized changes', async () => {
    const { layer, view3D } = await createHdrBloomScene();
    layer.addEffect(toneMapping);
    layer.addEffect(explicitExposure);
    layer.setEffectDoubleParameter('Exposure', 'exposure', 0);
    const { Curve, Exposure } = layer.getRendererEffects();
    Curve.updateFromNetworkSyncData({ m: 'Reinhard', e: 4 });
    expect(view3D.toneMapping).to.be('reinhard');
    expect(view3D.exposure).to.be(0);
    layer.enableEffect('Exposure', false);
    expect(view3D.exposure).to.be(4);
    Exposure.updateFromNetworkSyncData({ e: 5 });
    expect(view3D.exposure).to.be(4);
    layer.enableEffect('Exposure', true);
    expect(view3D.exposure).to.be(5);
    layer.setEffectDoubleParameter('Curve', 'exposure', 0);
    expect(view3D.exposure).to.be(5);
    layer.removeEffect('Exposure');
    expect(view3D.exposure).to.be(0);
    layer.enableEffect('Curve', false);
    expect(view3D.exposure).to.be(1);
  });

  it('resolves view exposure in layer order and isolates views until teardown', async () => {
    const { game, layer, view3D, scene, renderer } =
      await createHdrBloomScene();
    const data = game.getSceneAndExtensionsData('Main');
    if (!data) throw new Error('Expected scene data');
    scene.addLayer({
      ...data.sceneData.layers[0],
      name: 'Other',
      effects: [toneMapping],
    });
    const otherRenderer = scene.getLayer('Other').getRenderer();
    const otherView = otherRenderer.getView3D();
    if (!otherView) throw new Error('Expected a second View3D');
    layer.addEffect(explicitExposure);
    layer.addEffect({
      ...explicitExposure,
      name: 'Second',
      doubleParameters: { exposure: 6 },
    });
    expect(view3D.exposure).to.be(6);
    layer.setEffectsOrder(['Second', 'Exposure']);
    expect(view3D.exposure).to.be(3);
    layer.setEffectDoubleParameter('Second', 'exposure', 7);
    expect(view3D.exposure).to.be(3);
    layer.removeEffect('Exposure');
    expect(view3D.exposure).to.be(7);
    expect(otherView.exposure).to.be(2);
    scene.unloadScene();
    expect(renderer.getView3D()).to.be(null);
    expect(otherRenderer.getView3D()).to.be(null);
  });

  const hemisphere = {
    name: 'Hemisphere',
    effectType: 'Scene3D::HemisphereLight',
    doubleParameters: { intensity: 2 },
    stringParameters: {},
    booleanParameters: {},
  };
  const skybox = {
    name: 'Sky',
    effectType: 'Scene3D::Skybox',
    doubleParameters: {},
    stringParameters: {
      rightFaceResourceName: 'tex-white',
      leftFaceResourceName: 'tex-white',
      topFaceResourceName: 'tex-white',
      bottomFaceResourceName: 'tex-white',
      frontFaceResourceName: 'tex-white',
      backFaceResourceName: 'tex-white',
    },
    booleanParameters: {},
  };
  for (const [first, second] of [
    [hemisphere, skybox],
    [skybox, hemisphere],
  ]) {
    it(`resolves view environment with ${first.name} added first`, async () => {
      const { layer, view3D } = await createHdrBloomScene();
      const background = view3D.background;
      layer.addEffect(first);
      layer.addEffect(second);
      const cube = view3D.background;
      const light = /** @type {PIXI3D.Hemisphere} */ (view3D.environment);
      expect(cube instanceof PIXI.CubeTexture).to.be(true);
      expect(light.intensity).to.be(2);
      layer.enableEffect('Sky', false);
      expect(view3D.background).to.be(background);
      expect(view3D.environment).to.be(light);
      layer.enableEffect('Sky', true);
      layer.removeEffect('Hemisphere');
      expect(view3D.background).to.be(cube);
      expect(view3D.environment).to.be(cube);
      layer.removeEffect('Sky');
      expect(view3D.background).to.be(background);
      expect(view3D.environment).to.be(null);
    });
  }

  it('updates all six skybox faces together and keeps cube ownership in the image manager', async () => {
    const { game, layer, scene, view3D } = await createHdrBloomScene(true);
    layer.addEffect(skybox);
    const original = view3D.background;
    const sky = layer.getRendererEffects().Sky;
    const snapshot = sky.getNetworkSyncData();
    const manager = /** @type {any} */ (game.getImageManager());
    const before = manager._loadedCubeTextures.size;
    for (const face of Object.keys(skybox.stringParameters))
      gdjs.evtTools.camera.setLayerEffectStringParameter(
        scene,
        '',
        'Sky',
        face,
        'tex-second-sky'
      );
    expect(view3D.background).to.be(original);
    scene.renderAndStep(1000 / 60);
    expect(manager._loadedCubeTextures.size).to.be(before + 1);
    expect(view3D.background === original).to.be(false);
    expect(view3D.environment).to.be(view3D.background);
    layer.enableEffect('Sky', false);
    sky.updateFromNetworkSyncData(snapshot);
    layer.enableEffect('Sky', true);
    expect(view3D.background).to.be(original);
    expect(manager._loadedCubeTextures.size).to.be(before + 1);
  });

  it('restores the previous fog across curve changes, reordering and removal', async () => {
    const { layer, view3D, scene } = await createHdrBloomScene();
    const original = { type: /** @type {const} */ ('linear'), near: 1, far: 5 };
    view3D.fog = original;
    layer.addEffect({
      name: 'Near',
      effectType: 'Scene3D::LinearFog',
      doubleParameters: { near: 30, far: 300 },
      booleanParameters: {},
      stringParameters: {},
    });
    const first = view3D.fog;
    layer.addEffect({
      name: 'Mist',
      effectType: 'Scene3D::ExponentialFog',
      doubleParameters: { density: 0.01 },
      booleanParameters: {},
      stringParameters: { mode: 'exponential' },
    });
    scene.renderAndStep(1000 / 60);
    const scale = scene.getRenderer3DInverseWorldScale();
    expect(first?.near).to.be(30 * scale);
    expect(view3D.fog?.type).to.be('exponential');
    expect(view3D.fog?.density).to.be(0.01 * scene.getRenderer3DWorldScale());
    layer.setEffectStringParameter('Mist', 'mode', 'exp2');
    expect(view3D.fog?.type).to.be('exp2');
    layer.enableEffect('Mist', false);
    expect(view3D.fog).to.be(first);
    layer.enableEffect('Mist', true);
    layer.setEffectsOrder(['Mist', 'Near']);
    expect(view3D.fog).to.be(first);
    layer.removeEffect('Near');
    expect(view3D.fog?.type).to.be('exp2');
    layer.removeEffect('Mist');
    expect(view3D.fog).to.be(original);
  });

  it('rebuilds only the changed native passes at a frame boundary and keeps their order', async () => {
    const { layer, view3D, scene } = await createHdrBloomScene();
    const before = view3D.passes.slice();
    const ao = /** @type {any} */ (layer.getRendererEffects().AoFx);
    const bloom = /** @type {any} */ (layer.getRendererEffects().BloomFx);
    const initial = ao.getNetworkSyncData();
    const initialBloom = bloom.getNetworkSyncData();
    const scale = scene.getRenderer3DInverseWorldScale();
    layer.setEffectStringParameter('AoFx', 'quality', 'Ultra');
    layer.setEffectStringParameter('AoFx', 'quality', 'constructor');
    layer.setEffectDoubleParameter('AoFx', 'power', 2);
    layer.setEffectDoubleParameter('AoFx', 'fadeStart', 100);
    layer.setEffectDoubleParameter('AoFx', 'fadeEnd', 300);
    layer.setEffectDoubleParameter('AoFx', 'bias', 2);
    layer.setEffectDoubleParameter('AoFx', 'blurStep', 2);
    layer.setEffectDoubleParameter('BloomFx', 'threshold', 2);
    scene.renderAndStep(1000 / 60);
    expect(ao.pass).to.be(before[3]);
    expect(ao.pass.samples).to.be(32);
    expect(ao.pass.power).to.be(2);
    expect(ao.pass.fadeDistance).to.eql([
      Math.fround(100 * scale),
      Math.fround(300 * scale),
    ]);
    expect(ao.pass.bias).to.be(Math.fround(2 * scale));
    expect(ao.pass.blurStep).to.be(2);
    expect(bloom.pass).to.be(before[0]);
    expect(bloom.pass.threshold).to.be(2);
    layer.enableEffect('AoFx', false);
    layer.setEffectStringParameter('AoFx', 'resolution', '0.75');
    layer.setEffectBooleanParameter('AoFx', 'sceneNormals', true);
    layer.setEffectDoubleParameter('BloomFx', 'levels', 4);
    layer.setEffectDoubleParameter('BloomFx', 'resolution', 1);
    expect(bloom.pass).to.be(before[0]);
    scene.renderAndStep(1000 / 60);
    expect(ao.pass).to.be(before[3]);
    expect(ao.pass.enabled).to.be(false);
    expect(bloom.pass === before[0]).to.be(false);
    expect(bloom.pass.levels).to.be(4);
    expect(bloom.pass.resolution).to.be(1);
    expect(bloom.pass.threshold).to.be(2);
    layer.enableEffect('AoFx', true);
    scene.renderAndStep(1000 / 60);
    expect(ao.pass === before[3]).to.be(false);
    expect(ao.pass.samples).to.be(32);
    expect(ao.pass.enabled).to.be(true);
    expect(view3D.passes.length).to.be(4);
    expect(view3D.passes[0]).to.be(bloom.pass);
    expect(view3D.passes[1]).to.be(before[1]);
    expect(view3D.passes[2]).to.be(before[2]);
    expect(view3D.passes[3]).to.be(ao.pass);
    const stable = view3D.passes;
    layer.setEffectStringParameter('AoFx', 'resolution', '0.75');
    layer.setEffectDoubleParameter('BloomFx', 'levels', 4);
    layer.setEffectDoubleParameter('BloomFx', 'resolution', 1);
    scene.renderAndStep(1000 / 60);
    expect(view3D.passes).to.be(stable);
    ao.updateFromNetworkSyncData(initial);
    bloom.updateFromNetworkSyncData(initialBloom);
    scene.renderAndStep(1000 / 60);
    expect(ao.getNetworkSyncData()).to.eql(initial);
    expect(bloom.getNetworkSyncData()).to.eql(initialBloom);
    expect(ao.pass.fadeDistance).to.be(null);
    expect(bloom.pass.resolution).to.be(0.5);
  });

  it('resolves view shadow quality and filter when a directional light leaves', async () => {
    const { layer, view3D } = await createHdrBloomScene();
    const first = {
      name: 'First',
      effectType: 'Scene3D::DirectionalLight',
      doubleParameters: {},
      stringParameters: { shadowQuality: 'low', shadowFilter: 'hard' },
      booleanParameters: { isCastingShadow: true },
    };
    layer.addEffect(first);
    layer.addEffect({
      ...first,
      name: 'Second',
      doubleParameters: {},
      stringParameters: { shadowQuality: 'high', shadowFilter: 'pcf-high' },
    });
    expect(view3D.shadowQuality).to.be('high');
    expect(view3D.shadowFilter).to.be('pcf-high');
    layer.removeEffect('Second');
    expect(view3D.shadowQuality).to.be('low');
    expect(view3D.shadowFilter).to.be('hard');
  });

  it('replaces a named effect without retaining its pass or losing order', async () => {
    const { layer, view3D, scene } = await createHdrBloomScene();
    const data = {
      name: 'HueFx',
      effectType: 'Scene3D::HueAndSaturation',
      doubleParameters: { hue: 30, saturation: 0 },
      stringParameters: {},
      booleanParameters: {},
    };
    const initial = view3D.passes;
    const order = Object.keys(layer.getRendererEffects());
    expect(initial.length).to.be(4);
    for (let i = 0; i < 5; ++i) {
      const old = view3D.passes[1];
      layer.addEffect(data);
      scene.renderAndStep(1000 / 60);
      expect(view3D.passes.length).to.be(4);
      expect(view3D.passes.includes(old)).to.be(false);
      expect(view3D.passes[2]).to.be(initial[2]);
      expect(Object.keys(layer.getRendererEffects())).to.eql(order);
    }
    layer.enableEffect(data.name, false);
    layer.addEffect({ ...data, effectType: 'Scene3D::Bloom' });
    expect(view3D.passes[1] instanceof PIXI3D.BloomEffect).to.be(true);
    expect(view3D.passes[1].enabled).to.be(false);
    layer.enableEffect(data.name, true);
    layer.removeEffect(data.name);
    expect(view3D.passes.length).to.be(3);
  });

  it('keeps the same pass list on a no-op and reorders only when needed', async () => {
    const { layer, view3D } = await createHdrBloomScene();
    const initial = view3D.passes;
    layer.setEffectsOrder(Object.keys(layer.getRendererEffects()));
    expect(view3D.passes === initial).to.be(true);
    layer.setEffectsOrder(['BcFx', 'HueFx']);
    expect(view3D.passes[0]).to.be(initial[2]);
    expect(view3D.passes[1]).to.be(initial[1]);
  });

  it('toggles pass 32 while Bloom at pass 0 stays enabled', async () => {
    const { game, scene, layer, view3D } = await createHdrBloomScene();
    for (let i = 4; i <= 32; ++i) {
      const name = 'Adjust' + i;
      layer.addEffect({
        name,
        effectType: 'Scene3D::BrightnessAndContrast',
        doubleParameters: { brightness: -1, contrast: 0 },
        stringParameters: {},
        booleanParameters: {},
      });
      layer.enableEffect(name, false);
    }
    expect(view3D.passes.length).to.be(33);
    const gl = /** @type {PIXI.WebGLRenderer} */ (
      game.getRenderer().getPIXIRenderer()
    ).gl;
    const redAtCenter = () => {
      scene.renderAndStep(1000 / 60);
      const pixel = new Uint8Array(4);
      gl.readPixels(240, 135, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, pixel);
      return pixel[0];
    };
    const control = redAtCenter();
    expect(control).to.be.greaterThan(100);
    layer.enableEffect('Adjust32', true);
    expect(view3D.passes[32].enabled).to.be(true);
    expect(redAtCenter()).to.be.lessThan(3);
    layer.enableEffect('Adjust32', false);
    expect(redAtCenter()).to.be(control);
    expect(view3D.passes[0].enabled).to.be(true);
  });

  it('moves a pass between views and isolates mutable uniforms', async () => {
    const { game, layer, scene, view3D } = await createHdrBloomScene();
    const project = game.getSceneAndExtensionsData('Main');
    if (!project) throw new Error('Expected scene data');
    const template = project.sceneData.layers[0];
    scene.addLayer({ ...template, name: 'Other', effects: [] });
    scene.addLayer({
      ...template,
      name: 'HUD',
      effects: [],
      renderingType: '2d',
    });
    const other = scene.getLayer('Other');
    const otherView = other.getRenderer().getView3D();
    if (!otherView) throw new Error('Expected a second View3D');
    for (const [name, effectType] of [
      ['HueFx', 'Scene3D::HueAndSaturation'],
      ['BcFx', 'Scene3D::BrightnessAndContrast'],
    ]) {
      const creator = gdjs.PixiFiltersTools.getFilterCreator(effectType);
      if (!creator) throw new Error(effectType);
      const filter = /** @type {any} */ (
        creator.makeFilter(layer, {
          name: 'Mobile',
          effectType,
          doubleParameters: {},
          stringParameters: {},
          booleanParameters: {},
        })
      );
      const original = /** @type {any} */ (layer.getRendererEffects()[name]);
      expect(filter.pass.uniforms).to.not.be(original.pass.uniforms);
      expect(filter.pass.fragment).to.be(original.pass.fragment);
      expect(filter.setEnabled(layer, true)).to.be(true);
      expect(view3D.passes.includes(filter.pass)).to.be(true);
      expect(filter.applyEffect(scene.getLayer('HUD'))).to.be(false);
      expect(filter.isEnabled(layer)).to.be(true);
      expect(filter.applyEffect(other)).to.be(true);
      expect(view3D.passes.includes(filter.pass)).to.be(false);
      expect(otherView.passes.length).to.be(1);
      filter.destroy();
      expect(otherView.passes.length).to.be(0);
      expect(filter.applyEffect(layer)).to.be(false);
    }
  });

  it('owns each post pass until retirement and rejects invalid layer targets', async () => {
    const { layer, view3D } = await createHdrBloomScene();
    const data = {
      name: 'Transient',
      effectType: 'Scene3D::HueAndSaturation',
      doubleParameters: {},
      stringParameters: {},
      booleanParameters: {},
    };
    let retired = 0;
    for (let i = 0; i < 100; ++i) {
      layer.addEffect(data);
      const filter = /** @type {any} */ (layer.getRendererEffects().Transient);
      const destroy = filter.pass.destroy.bind(filter.pass);
      filter.pass.destroy = () => {
        ++retired;
        destroy();
      };
      expect(filter.applyEffect(layer)).to.be(true);
      expect(view3D.passes.length).to.be(5);
      expect(filter.applyEffect({})).to.be(false);
      layer.enableEffect(data.name, false);
      expect(filter.pass.enabled).to.be(false);
      expect(retired).to.be(i);
      layer.enableEffect(data.name, true);
      layer.addEffect(data);
      expect(retired).to.be(i + 1);
      layer.removeEffect(data.name);
      layer.removeEffect(data.name);
      expect(view3D.passes.length).to.be(4);
    }
  });

  it('bounds color adjustments from events and synchronization and skips redundant uniform writes', async () => {
    const { layer } = await createHdrBloomScene();
    const fx = layer.getRendererEffects();
    for (const [name, parameters] of Object.entries({
      HueFx: ['hue', 'saturation'],
      BcFx: ['brightness', 'contrast'],
    })) {
      const filter = fx[name];
      for (const parameter of parameters) {
        const limit = parameter === 'hue' ? 180 : 1;
        for (const v of [
          -2,
          -1,
          -0.99,
          -0.5,
          0,
          0.5,
          0.99,
          1,
          2,
          Infinity,
          NaN,
        ]) {
          layer.setEffectDoubleParameter(name, parameter, v * limit);
          const expected = Number.isFinite(v)
            ? Math.max(-1, Math.min(1, v)) * limit
            : 0;
          expect(
            Math.abs(filter.getDoubleParameter(parameter) - expected)
          ).to.be.lessThan(0.0001);
        }
        const uniforms = /** @type {any} */ (filter).pass.uniforms;
        layer.setEffectDoubleParameter(name, parameter, 0.3);
        const dirty = uniforms._dirtyId;
        expect(typeof dirty).to.be('number');
        layer.setEffectDoubleParameter(name, parameter, 0.3);
        expect(uniforms._dirtyId).to.be(dirty);
      }
    }
    fx.HueFx.updateFromNetworkSyncData({ h: -2, s: Infinity });
    fx.BcFx.updateFromNetworkSyncData({ b: NaN, c: 4 });
    expect(fx.HueFx.getNetworkSyncData()).to.eql({ h: -1, s: 0 });
    expect(fx.BcFx.getNetworkSyncData()).to.eql({ b: 0, c: 1 });
  });

  it('preserves raw and composited Bloom with neutral BrightnessAndContrast and HueAndSaturation in either order', async () => {
    const { game, scene, layer, renderer, view3D } =
      await createHdrBloomScene();
    // Give the left halo one code value of coverage. The right halo stays
    // purely additive, and the center of the box is fully opaque.
    const backdrop = new PIXI3D.Mesh3D({
      geometry: new PIXI3D.PlaneGeometry({ width: 240, height: 270 }),
      material: new PIXI3D.FlatMaterial({
        baseColor: 0x000000,
        alphaMode: 'blend',
        alpha: 1 / 255,
        doubleSided: true,
      }),
    });
    backdrop.position.set(120, 135, -50);
    renderer.add3DRendererObject(backdrop);
    const pixi = /** @type {PIXI.WebGLRenderer} */ (
      game.getRenderer().getPIXIRenderer()
    );
    const gl = pixi.gl;
    const target = PIXI.RenderTexture.create({ width: 480, height: 270 });
    // Read the same top-left row in both targets. WebGL starts at bottom
    // left, so store the offscreen texture in screen orientation too.
    const readRow = () => {
      const row = new Uint8Array(480 * 4);
      gl.readPixels(0, 270 - 1 - 135, 480, 1, gl.RGBA, gl.UNSIGNED_BYTE, row);
      return row;
    };
    const capture = () => {
      scene.renderAndStep(1000 / 60);
      const black = readRow();
      pixi.render({
        container: view3D,
        target,
        clear: true,
        clearColor: [0, 0, 0, 0],
        flipY: true,
      });
      return { black, raw: readRow() };
    };
    try {
      layer.enableEffect('HueFx', false);
      layer.enableEffect('BcFx', false);
      const control = capture();
      expect(control.raw[192 * 4 + 3]).to.be(1);
      expect(control.raw[240 * 4 + 3]).to.be(255);
      expect(control.raw[288 * 4 + 3]).to.be(0);
      expect(control.raw[192 * 4]).to.be.greaterThan(3);
      expect(control.raw[288 * 4]).to.be.greaterThan(25);
      // Premultiplied RGB over black retains even the zero-alpha glow.
      for (const x of [192, 240, 288]) {
        expect(control.black[x * 4 + 3]).to.be(255);
        expect(
          Math.abs(control.black[x * 4] - control.raw[x * 4])
        ).to.be.lessThan(3);
      }

      /** @type {string[]} */
      const failures = [];
      /** @param {string} name */
      const compare = (name) => {
        const actual = capture();
        let rgb = 0;
        let alpha = 0;
        let black = 0;
        for (let i = 0; i < control.raw.length; i++) {
          const delta = Math.abs(actual.raw[i] - control.raw[i]);
          if (i % 4 === 3) alpha = Math.max(alpha, delta);
          else rgb = Math.max(rgb, delta);
          black = Math.max(black, Math.abs(actual.black[i] - control.black[i]));
        }
        if (rgb > 2 || alpha || black > 2) {
          failures.push(
            `${name} (raw RGB ${rgb}, alpha ${alpha}, black ${black})`
          );
        }
      };
      compare('repeated control');
      layer.enableEffect('BcFx', true);
      compare('brightness/contrast');
      layer.enableEffect('HueFx', true);
      compare('hue then brightness');
      layer.setEffectsOrder(['BloomFx', 'BcFx', 'HueFx', 'AoFx']);
      compare('brightness then hue');
      layer.enableEffect('BcFx', false);
      compare('hue/saturation');
      for (const parameter of ['saturation', 'hue']) {
        for (const value of [-0.01, -0.001, 0.001, 0.01]) {
          layer.setEffectDoubleParameter('HueFx', parameter, value);
          compare(`${parameter} ${value}`);
        }
        layer.setEffectDoubleParameter('HueFx', parameter, 0);
      }
      expect(failures).to.eql([]);
      // At zero coverage an additive highlight over white saturates, while
      // the opaque center must keep its original color.
      scene.setBackgroundColor(255, 255, 255);
      layer.enableEffect('HueFx', false);
      scene.renderAndStep(1000 / 60);
      const white = readRow();
      expect(white[288 * 4 + 1]).to.be(255);
      expect(white[240 * 4 + 1]).to.be.lessThan(100);
      layer.enableEffect('HueFx', true);
      layer.enableEffect('BcFx', true);
      scene.renderAndStep(1000 / 60);
      expect(readRow().every((v, i) => Math.abs(v - white[i]) <= 2)).to.be(
        true
      );
    } finally {
      target.destroy(true);
    }
  });

  it('runs BrightnessAndContrast and HueAndSaturation afterToneMapping preserving HDR Bloom, updates SSAO radius against effectTarget, and clamps HemisphereLight intensity', async () => {
    const { game, scene, layer, renderer, resources } =
      await createHdrBloomScene();
    const hueFilter = /** @type {any} */ (layer.getRendererEffects()['HueFx']);
    const bcFilter = /** @type {any} */ (layer.getRendererEffects()['BcFx']);
    const aoFilter = /** @type {any} */ (layer.getRendererEffects()['AoFx']);
    expect(hueFilter.pass.stage).to.be('afterToneMapping');
    expect(bcFilter.pass.stage).to.be('afterToneMapping');

    const pixiRenderer = game.getRenderer().getPIXIRenderer();
    const gl = /** @type {any} */ (pixiRenderer).gl;
    const pixel = new Uint8Array(4);

    scene.renderAndStep(1000 / 60);
    // Center is bright red.
    gl.readPixels(240, 135, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, pixel);
    expect(pixel[0]).to.be.greaterThan(220);
    // Halo outside the 80px box ([200..280]) must glow strongly because HDR > 1.2 reached Bloom!
    gl.readPixels(192, 135, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, pixel);
    expect(pixel[0]).to.be.greaterThan(25);
    expect(pixel[2]).to.be.lessThan(20);

    // Hue shift 120 deg rotates red -> green after tone mapping while preserving bloom glow.
    layer.setEffectDoubleParameter('HueFx', 'hue', 120);
    scene.renderAndStep(1000 / 60);
    gl.readPixels(240, 135, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, pixel);
    expect(pixel[1]).to.be.greaterThan(200);
    expect(pixel[0]).to.be.lessThan(40);
    gl.readPixels(192, 135, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, pixel);
    expect(pixel[1]).to.be.greaterThan(25);

    // BrightnessAndContrast preserves additive glow (a === 0, rgb > 0) before darkening opaque pixels.
    layer.setEffectDoubleParameter('HueFx', 'hue', 0);
    layer.setEffectDoubleParameter('BcFx', 'brightness', -0.2);
    scene.renderAndStep(1000 / 60);
    gl.readPixels(192, 135, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, pixel);
    expect(pixel[0]).to.be.greaterThan(10);

    // BrightnessAndContrast adjusts final output cleanly after tone mapping.
    const darkBackdropMesh = new PIXI3D.Mesh3D({
      geometry: new PIXI3D.CubeGeometry({ width: 1, height: 1, depth: 1 }),
      material: new PIXI3D.FlatMaterial({ baseColor: 0x000000 }),
    });
    darkBackdropMesh.position.set(240, 135, -50);
    darkBackdropMesh.scale.set(480, 270, 1);
    renderer.add3DRendererObject(darkBackdropMesh);
    layer.setEffectDoubleParameter('HueFx', 'hue', 0);
    layer.setEffectDoubleParameter('BcFx', 'brightness', 0.2);
    scene.renderAndStep(1000 / 60);
    gl.readPixels(20, 20, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, pixel);
    expect(pixel[0]).to.be.within(40, 65);
    expect(pixel[1]).to.be.within(40, 65);
    expect(pixel[2]).to.be.within(40, 65);

    // SSAO: pass.enabled toggles cleanly and updatePreRender uses the passed effectTarget.
    expect(aoFilter.pass.enabled).to.be(true);
    layer.enableEffect('AoFx', false);
    expect(aoFilter.pass.enabled).to.be(false);
    layer.enableEffect('AoFx', true);
    expect(aoFilter.pass.enabled).to.be(true);
    const settings = aoFilter.getNetworkSyncData();
    layer.setEffectStringParameter('AoFx', 'quality', 'High');
    expect(aoFilter.pass.samples).to.be(16);
    aoFilter.updateFromNetworkSyncData(settings);
    expect(aoFilter.pass.samples).to.be(4);

    const otherTarget = /** @type {gdjs.EffectsTarget} */ (
      /** @type {unknown} */ ({
        getRuntimeScene: () => ({
          getScene: () => ({
            getRenderer3DInverseWorldScale: () => 0.005,
          }),
        }),
      })
    );
    aoFilter.updatePreRender(otherTarget);
    expect(aoFilter.pass.radius).to.be(0.5);
    expect(aoFilter.pass.maxDistance).to.be(1);

    // Verify standalone afterToneMapping (without Bloom/ToneMapping) & HemisphereLight clamping.
    /** @type {Array<LayerData>} */
    const standaloneLayers = [
      {
        name: '',
        visibility: true,
        cameras: [],
        effects: [
          {
            name: 'SkyLight',
            effectType: 'Scene3D::HemisphereLight',
            doubleParameters: { intensity: 2, elevation: 90, rotation: 0 },
            stringParameters: {
              skyColor: '255;255;255',
              groundColor: '128;128;128',
              top: 'Z+',
            },
            booleanParameters: {},
          },
        ],
        ambientLightColorR: 0,
        ambientLightColorG: 0,
        ambientLightColorB: 0,
        isLightingLayer: false,
        followBaseLayerCamera: false,
        renderingType: '3d',
        camera3DNearPlaneDistance: 3,
        camera3DFarPlaneDistance: 10000,
        camera3DFieldOfView: 45,
        cameraType: 'orthographic',
      },
      {
        name: 'Top',
        visibility: true,
        cameras: [],
        effects: [
          {
            name: 'TopHue',
            effectType: 'Scene3D::HueAndSaturation',
            doubleParameters: { hue: 120, saturation: 0 },
            stringParameters: {},
            booleanParameters: {},
          },
          {
            name: 'TopBc',
            effectType: 'Scene3D::BrightnessAndContrast',
            doubleParameters: { brightness: 0.25, contrast: 0 },
            stringParameters: {},
            booleanParameters: {},
          },
        ],
        ambientLightColorR: 0,
        ambientLightColorG: 0,
        ambientLightColorB: 0,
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
    const standaloneObjects = [
      /** @type {any} */ ({
        name: 'LitPbrBox',
        type: 'Scene3D::Cube3DObject',
        variables: [],
        behaviors: [],
        effects: [],
        content: {
          width: 120,
          height: 120,
          depth: 40,
          enableTextureTransparency: false,
          facesOrientation: 'Y',
          frontFaceResourceName: 'tex-white',
          backFaceResourceName: 'tex-white',
          leftFaceResourceName: 'tex-white',
          rightFaceResourceName: 'tex-white',
          topFaceResourceName: 'tex-white',
          bottomFaceResourceName: 'tex-white',
          frontFaceVisible: true,
          backFaceVisible: true,
          leftFaceVisible: true,
          rightFaceVisible: true,
          topFaceVisible: true,
          bottomFaceVisible: true,
          tint: '255;255;255',
          isCastingShadow: false,
          isReceivingShadow: false,
          materialType: 'StandardWithoutMetalness',
        },
      }),
      /** @type {any} */ ({
        name: 'TopRedBox',
        type: 'Scene3D::Cube3DObject',
        variables: [],
        behaviors: [],
        effects: [],
        content: {
          width: 80,
          height: 80,
          depth: 20,
          enableTextureTransparency: false,
          facesOrientation: 'Y',
          frontFaceResourceName: 'tex-white',
          backFaceResourceName: 'tex-white',
          leftFaceResourceName: 'tex-white',
          rightFaceResourceName: 'tex-white',
          topFaceResourceName: 'tex-white',
          bottomFaceResourceName: 'tex-white',
          frontFaceVisible: true,
          backFaceVisible: true,
          leftFaceVisible: true,
          rightFaceVisible: true,
          topFaceVisible: true,
          bottomFaceVisible: true,
          tint: '255;0;0',
          isCastingShadow: false,
          isReceivingShadow: false,
          materialType: 'Basic',
        },
      }),
    ];
    /** @type {Array<InstanceData>} */
    const standaloneInstances = [
      {
        name: 'LitPbrBox',
        persistentUuid: 'hemi-pbr-box',
        x: 80,
        y: 75,
        z: 0,
        angle: 0,
        rotationX: 0,
        rotationY: 0,
        layer: '',
        zOrder: 1,
        customSize: true,
        width: 120,
        height: 120,
        depth: 40,
        locked: false,
        numberProperties: [],
        stringProperties: [],
        initialVariables: [],
      },
      {
        name: 'TopRedBox',
        persistentUuid: 'top-red-box',
        x: 300,
        y: 95,
        z: 0,
        angle: 0,
        rotationX: 0,
        rotationY: 0,
        layer: 'Top',
        zOrder: 1,
        customSize: true,
        width: 80,
        height: 80,
        depth: 20,
        locked: false,
        numberProperties: [],
        stringProperties: [],
        initialVariables: [],
      },
    ];

    game.dispose(true);
    if (gameContainer) gameContainer.remove();
    runtimeGame = null;
    gameContainer = null;

    const standalone = await createRenderedScene(
      resources,
      standaloneLayers,
      standaloneObjects,
      standaloneInstances
    );
    standalone.scene.setBackgroundColor(0, 0, 0);
    const baseLayer = standalone.scene.getLayer('');
    const hemiFilter = baseLayer.getRendererEffects()['SkyLight'];
    const baseView = baseLayer.getRenderer().getView3D();
    if (!baseView) throw new Error('Expected base View3D');
    const hemiEnv = /** @type {PIXI3D.Hemisphere} */ (baseView.environment);
    const gl2 = /** @type {any} */ (
      standalone.game.getRenderer().getPIXIRenderer()
    ).gl;

    standalone.scene.renderAndStep(1000 / 60);
    // PBR box on base layer is lit by HemisphereLight and unaffected by Top layer's effects.
    gl2.readPixels(140, 135, 1, 1, gl2.RGBA, gl2.UNSIGNED_BYTE, pixel);
    expect(pixel[0]).to.be.greaterThan(100);
    expect(pixel[1]).to.be.greaterThan(100);
    expect(pixel[2]).to.be.greaterThan(100);

    // Top layer's red box shifted +120 deg -> green + brightness 0.25 -> ~(64, 255, 64).
    gl2.readPixels(340, 135, 1, 1, gl2.RGBA, gl2.UNSIGNED_BYTE, pixel);
    expect(pixel[1]).to.be.greaterThan(220);
    expect(pixel[0]).to.be.within(50, 80);
    expect(pixel[2]).to.be.within(50, 80);

    // HemisphereLight clamps negative and NaN intensities to 0.
    baseLayer.setEffectDoubleParameter('SkyLight', 'intensity', -5);
    expect(hemiFilter.getDoubleParameter('intensity')).to.be(0);
    expect(hemiEnv.intensity).to.be(0);

    baseLayer.setEffectDoubleParameter('SkyLight', 'intensity', Number.NaN);
    expect(hemiFilter.getDoubleParameter('intensity')).to.be(0);
    expect(hemiEnv.intensity).to.be(0);

    standalone.scene.renderAndStep(1000 / 60);
    gl2.readPixels(140, 135, 1, 1, gl2.RGBA, gl2.UNSIGNED_BYTE, pixel);
    expect(pixel[0]).to.be.lessThan(10);

    const syncData = hemiFilter.getNetworkSyncData();
    hemiFilter.updateFromNetworkSyncData({ ...syncData, i: -3 });
    expect(hemiFilter.getDoubleParameter('intensity')).to.be(0);
    expect(hemiEnv.intensity).to.be(0);

    hemiFilter.updateFromNetworkSyncData({
      ...syncData,
      i: Number.POSITIVE_INFINITY,
    });
    expect(hemiFilter.getDoubleParameter('intensity')).to.be(0);
    expect(hemiEnv.intensity).to.be(0);

    hemiFilter.updateFromNetworkSyncData({ ...syncData, i: 1 });
    expect(hemiFilter.getDoubleParameter('intensity')).to.be(1);
    expect(Math.abs((hemiEnv.intensity ?? 0) - 1)).to.be.lessThan(1e-6);

    standalone.scene.renderAndStep(1000 / 60);
    gl2.readPixels(140, 135, 1, 1, gl2.RGBA, gl2.UNSIGNED_BYTE, pixel);
    expect(pixel[0]).to.be.greaterThan(100);
  });

  it('shares static Geometry3D across untinted non-repeating Cube3D faces and isolates per-object tint and UV overrides', async () => {
    /** @type {Array<ResourceData>} */
    const resources = [
      {
        kind: 'image',
        name: 'tex-white',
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
        name: 'SharedBox',
        type: 'Scene3D::Cube3DObject',
        variables: [],
        behaviors: [],
        effects: [],
        content: {
          width: 60,
          height: 60,
          depth: 60,
          enableTextureTransparency: false,
          facesOrientation: 'Y',
          frontFaceResourceName: 'tex-white',
          backFaceResourceName: 'tex-white',
          leftFaceResourceName: 'tex-white',
          rightFaceResourceName: 'tex-white',
          topFaceResourceName: 'tex-white',
          bottomFaceResourceName: 'tex-white',
          frontFaceVisible: true,
          backFaceVisible: true,
          leftFaceVisible: true,
          rightFaceVisible: true,
          topFaceVisible: true,
          bottomFaceVisible: true,
          frontFaceResourceRepeat: false,
          backFaceResourceRepeat: false,
          leftFaceResourceRepeat: false,
          rightFaceResourceRepeat: false,
          topFaceResourceRepeat: false,
          bottomFaceResourceRepeat: false,
          tint: '255;255;255',
          isCastingShadow: false,
          isReceivingShadow: false,
          materialType: 'Basic',
        },
      }),
    ];
    /** @type {Array<InstanceData>} */
    const instances = [
      {
        name: 'SharedBox',
        persistentUuid: 'shared-box-1',
        x: 120,
        y: 85,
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
        name: 'SharedBox',
        persistentUuid: 'shared-box-2',
        x: 260,
        y: 85,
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

    const { game, scene } = await createRenderedScene(
      resources,
      layers,
      objects,
      instances
    );
    const boxes = /** @type {Array<gdjs.Cube3DRuntimeObject>} */ (
      scene.getInstancesOf('SharedBox')
    );
    expect(boxes.length).to.be(2);
    const box1 = boxes[0];
    const box2 = boxes[1];

    const meshes1 = /** @type {Array<PIXI3D.Mesh3D>} */ (
      box1.get3DRendererObject().children
    );
    const meshes2 = /** @type {Array<PIXI3D.Mesh3D>} */ (
      box2.get3DRendererObject().children
    );
    expect(meshes1.length).to.be(6);
    expect(meshes2.length).to.be(6);

    // Untinted, non-repeating faces share static geometries across cubes.
    const sharedCwGeometries = meshes1.map((mesh, idx) => {
      expect(mesh.geometry.dynamic).to.be(false);
      expect(mesh.geometry).to.be(meshes2[idx].geometry);
      return mesh.geometry;
    });

    // Flipping box1 switches to CCW shared static geometries without mutating box2.
    box1.flipX(true);
    for (let i = 0; i < 6; i++) {
      expect(meshes1[i].geometry.dynamic).to.be(false);
      expect(meshes1[i].geometry).to.not.be(sharedCwGeometries[i]);
      expect(meshes2[i].geometry).to.be(sharedCwGeometries[i]);
      expect(Array.from(meshes1[i].geometry.indices)).to.eql([
        0, 2, 1, 2, 3, 1,
      ]);
      expect(Array.from(meshes2[i].geometry.indices)).to.eql([
        0, 1, 2, 2, 1, 3,
      ]);
    }

    // Flipping box2 too shares the same CCW static geometries.
    box2.flipX(true);
    for (let i = 0; i < 6; i++) {
      expect(meshes2[i].geometry).to.be(meshes1[i].geometry);
    }

    // Tint overrides are local to each box and reuse the white box geometry.
    box1.setColor('64;96;176');
    const tinted = meshes1[0].material;
    for (let i = 0; i < 6; i++) {
      expect(meshes1[i].geometry).to.be(meshes2[i].geometry);
      expect(meshes1[i].material).to.be(tinted);
      expect(meshes2[i].material).to.not.be(tinted);
      expect(meshes2[i].material.baseColor).to.be(0xffffff);
    }
    expect(tinted.baseColor).to.be(0x4060b0);
    box1.setColor('255;0;0');
    expect(meshes1[0].material).to.be(tinted);
    expect(tinted.baseColor).to.be(0xff0000);
    box1.setColor('255;255;255');
    expect(tinted.destroyed).to.be(true);
    for (let i = 0; i < 6; i++)
      expect(meshes1[i].material).to.be(meshes2[i].material);

    box1.setRepeatTextureOnFace('front', true);
    const repeat = meshes1[4].material;
    expect(meshes1[4].geometry).to.be(meshes2[4].geometry);
    expect(repeat).to.not.be(meshes2[4].material);
    expect(repeat.uvTransform?.a).to.be(-60 / 16);
    expect(repeat.uvTransform?.ty).to.be(-60 / 16);
    box1.setTileScale(2);
    expect(repeat.uvTransform?.a).to.be(-30 / 16);
    box1.setRepeatTextureOnFace('front', false);
    expect(repeat.destroyed).to.be(true);
    expect(meshes1[4].material).to.be(meshes2[4].material);
    box1.setColor('0;255;0');
    const sharedBeforeDelete = meshes2.map((mesh) => mesh.geometry);
    const box1Root = box1.get3DRendererObject();
    const box1Meshes = meshes1.slice();
    const box1Materials = meshes1.map((mesh) => mesh.material);
    const box2Root = box2.get3DRendererObject();
    const box2Meshes = meshes2.slice();
    const box2Materials = meshes2.map((mesh) => mesh.material);

    box1.deleteFromScene();
    scene.renderAndStep(1000 / 60);

    expect(box1Root.destroyed).to.be(true);
    for (let i = 0; i < 6; i++) {
      expect(box1Meshes[i].destroyed).to.be(true);
      expect(box1Materials[i].destroyed).to.be(true);
      expect(sharedBeforeDelete[i].buffers).to.not.be(null);
      expect(box2Materials[i].destroyed).to.be(false);
    }

    // Second cube can still render with its shared static geometry intact.
    scene.renderAndStep(1000 / 60);
    expect(meshes2[0].geometry.buffers).to.not.be(null);

    // Delete box2 as well, unload the first scene, and verify shared static geometries survive.
    box2.deleteFromScene();
    scene.renderAndStep(1000 / 60);

    expect(box2Root.destroyed).to.be(true);
    for (let i = 0; i < 6; i++) {
      expect(box2Meshes[i].destroyed).to.be(true);
      expect(box2Materials[i].destroyed).to.be(false);
      expect(sharedBeforeDelete[i].buffers).to.not.be(null);
    }

    scene.unloadScene();
    for (let i = 0; i < 6; i++) {
      expect(sharedBeforeDelete[i].buffers).to.not.be(null);
      expect(box2Materials[i].destroyed).to.be(false);
    }

    // Load a second scene with a new Cube3D and verify it renders cleanly via gl.readPixels
    // using valid shared static geometries.
    const scene2 = new gdjs.RuntimeScene(game);
    scene2.loadFromScene(game.getSceneAndExtensionsData('Main'));
    const scene2Boxes = /** @type {Array<gdjs.Cube3DRuntimeObject>} */ (
      scene2.getInstancesOf('SharedBox')
    );
    expect(scene2Boxes.length).to.be(2);
    scene2Boxes[0].setPosition(210, 105);
    const scene2Meshes0 = /** @type {Array<PIXI3D.Mesh3D>} */ (
      scene2Boxes[0].get3DRendererObject().children
    );
    const scene2Meshes1 = /** @type {Array<PIXI3D.Mesh3D>} */ (
      scene2Boxes[1].get3DRendererObject().children
    );
    expect(scene2Meshes0.length).to.be(6);
    for (let i = 0; i < 6; i++) {
      expect(scene2Meshes0[i].geometry.dynamic).to.be(false);
      expect(scene2Meshes0[i].geometry.buffers).to.not.be(null);
      expect(scene2Meshes0[i].geometry).to.be(scene2Meshes1[i].geometry);
    }

    scene2.renderAndStep(1000 / 60);
    const gl = /** @type {any} */ (game.getRenderer().getPIXIRenderer()).gl;
    const pixel = new Uint8Array(4);
    gl.readPixels(240, 135, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, pixel);
    expect(pixel[0]).to.be.greaterThan(200);
    expect(pixel[1]).to.be.greaterThan(200);
    expect(pixel[2]).to.be.greaterThan(200);
    scene2.unloadScene();
  });

  it('reconciles Cube3D face geometry and UVs when updating repeat, facesOrientation, or backFace rotation on hidden faces', async () => {
    /** @type {Array<ResourceData>} */
    const resources = [
      {
        kind: 'image',
        name: 'tex-white',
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
        name: 'HiddenFaceBox',
        type: 'Scene3D::Cube3DObject',
        variables: [],
        behaviors: [],
        effects: [],
        content: {
          width: 100,
          height: 100,
          depth: 100,
          enableTextureTransparency: false,
          facesOrientation: 'Y',
          backFaceUpThroughWhichAxisRotation: 'X',
          frontFaceResourceName: 'tex-white',
          backFaceResourceName: 'tex-white',
          leftFaceResourceName: 'tex-white',
          rightFaceResourceName: 'tex-white',
          topFaceResourceName: 'tex-white',
          bottomFaceResourceName: 'tex-white',
          frontFaceVisible: true,
          backFaceVisible: false,
          leftFaceVisible: false,
          rightFaceVisible: false,
          topFaceVisible: false,
          bottomFaceVisible: false,
          frontFaceResourceRepeat: true,
          backFaceResourceRepeat: false,
          leftFaceResourceRepeat: false,
          rightFaceResourceRepeat: true,
          topFaceResourceRepeat: false,
          bottomFaceResourceRepeat: false,
          tint: '255;255;255',
          isCastingShadow: false,
          isReceivingShadow: false,
          materialType: 'Basic',
        },
      }),
    ];
    /** @type {Array<InstanceData>} */
    const instances = [
      {
        name: 'HiddenFaceBox',
        persistentUuid: 'hidden-face-box',
        x: 190,
        y: 85,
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

    const { game, scene } = await createRenderedScene(
      resources,
      layers,
      objects,
      instances
    );

    const box = /** @type {gdjs.Cube3DRuntimeObject} */ (
      scene.getInstancesOf('HiddenFaceBox')[0]
    );
    const meshes = /** @type {Array<PIXI3D.Mesh3D>} */ (
      box.get3DRendererObject().children
    );
    const frontMesh = meshes[4];
    const rightMesh = meshes[0];
    const leftMesh = meshes[1];
    const backMesh = meshes[5];

    const gl = /** @type {any} */ (game.getRenderer().getPIXIRenderer()).gl;
    const pixel = new Uint8Array(4);

    // Front face starts visible & repeating with an owned UV material;
    // hidden repeating right face uses shared static geometry without allocating dynamic buffers.
    scene.renderAndStep(1000 / 60);
    const ownedFrontMaterial = frontMesh.material;
    expect(frontMesh.geometry.dynamic).to.be(false);
    expect(ownedFrontMaterial.uvTransform).to.be.ok();
    expect(rightMesh.geometry.dynamic).to.be(false);
    gl.readPixels(240, 135, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, pixel);
    expect(pixel[0]).to.be.greaterThan(200);
    expect(pixel[1]).to.be.greaterThan(200);
    expect(pixel[2]).to.be.greaterThan(200);

    // Hide the front face -> releases owned UV material immediately and background color shows through.
    box.setFaceVisibility('front', false);
    expect(ownedFrontMaterial.destroyed).to.be(true);
    expect(frontMesh.geometry.dynamic).to.be(false);
    scene.renderAndStep(1000 / 60);
    gl.readPixels(240, 135, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, pixel);
    expect(pixel[0]).to.be.lessThan(40);
    expect(pixel[2]).to.be.within(70, 100);

    // Disable repeat while front face is hidden and orient hidden faces ->
    // keeps shared static geometry (and orientation updates on hidden faces also reconcile).
    const initialLeftGeo = leftMesh.geometry;
    const initialBackGeo = backMesh.geometry;
    box.setRepeatTextureOnFace('front', false);
    box.setFacesOrientation('Z');
    box.setBackFaceUpThroughWhichAxisRotation('Y');

    expect(ownedFrontMaterial.destroyed).to.be(true);
    expect(frontMesh.geometry.dynamic).to.be(false);
    expect(frontMesh.geometry.buffers).to.not.be(null);
    expect(leftMesh.geometry).to.not.be(initialLeftGeo);
    expect(leftMesh.geometry.dynamic).to.be(false);
    expect(backMesh.geometry).to.not.be(initialBackGeo);
    expect(backMesh.geometry.dynamic).to.be(false);

    // Showing the previously hidden repeating right face now allocates a local UV material.
    box.setFaceVisibility('right', true);
    expect(rightMesh.geometry.dynamic).to.be(false);
    expect(rightMesh.material.uvTransform).to.be.ok();
    expect(rightMesh.geometry.buffers).to.not.be(null);

    // Re-showing the front face renders cleanly with the restored shared static geometry.
    box.setFaceVisibility('front', true);
    scene.renderAndStep(1000 / 60);
    expect(frontMesh.geometry.dynamic).to.be(false);
    expect(frontMesh.geometry.buffers).to.not.be(null);
    gl.readPixels(240, 135, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, pixel);
    expect(pixel[0]).to.be.greaterThan(200);
    expect(pixel[1]).to.be.greaterThan(200);
    expect(pixel[2]).to.be.greaterThan(200);
  });

  it('renders Cube3D facesOrientation Z, backFace rotation Y, tint, and negative-scale winding with shared static buffers', async () => {
    const quadCanvas = document.createElement('canvas');
    quadCanvas.width = 16;
    quadCanvas.height = 16;
    const ctx = quadCanvas.getContext('2d');
    if (!ctx) throw new Error('Expected 2D canvas context');
    ctx.fillStyle = '#ff0000'; // top-left: red
    ctx.fillRect(0, 0, 8, 8);
    ctx.fillStyle = '#00ff00'; // top-right: green
    ctx.fillRect(8, 0, 8, 8);
    ctx.fillStyle = '#0000ff'; // bottom-left: blue
    ctx.fillRect(0, 8, 8, 8);
    ctx.fillStyle = '#ffff00'; // bottom-right: yellow
    ctx.fillRect(8, 8, 8, 8);
    const quadDataUrl = quadCanvas.toDataURL('image/png');

    /** @type {Array<ResourceData>} */
    const resources = [
      {
        kind: 'image',
        name: 'tex-quad',
        file: quadDataUrl,
        metadata: '',
        userAdded: false,
        smoothed: false,
      },
      {
        kind: 'image',
        name: 'tex-white',
        file: 'base/GDJS/tests/tests-utils/assets/white-16x16.jpg',
        metadata: '',
        userAdded: false,
        smoothed: false,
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
        name: 'OrientBox',
        type: 'Scene3D::Cube3DObject',
        variables: [],
        behaviors: [],
        effects: [],
        content: {
          width: 120,
          height: 120,
          depth: 120,
          enableTextureTransparency: false,
          facesOrientation: 'Z',
          backFaceUpThroughWhichAxisRotation: 'Y',
          frontFaceResourceName: 'tex-white',
          backFaceResourceName: 'tex-quad',
          leftFaceResourceName: 'tex-quad',
          rightFaceResourceName: 'tex-quad',
          topFaceResourceName: 'tex-quad',
          bottomFaceResourceName: 'tex-quad',
          frontFaceVisible: true,
          backFaceVisible: true,
          leftFaceVisible: true,
          rightFaceVisible: true,
          topFaceVisible: true,
          bottomFaceVisible: true,
          frontFaceResourceRepeat: false,
          backFaceResourceRepeat: false,
          leftFaceResourceRepeat: false,
          rightFaceResourceRepeat: false,
          topFaceResourceRepeat: false,
          bottomFaceResourceRepeat: false,
          tint: '255;255;255',
          isCastingShadow: false,
          isReceivingShadow: false,
          materialType: 'Basic',
        },
      }),
    ];
    /** @type {Array<InstanceData>} */
    const instances = [
      {
        name: 'OrientBox',
        persistentUuid: 'orient-box',
        x: 180,
        y: 75,
        z: 0,
        angle: 0,
        rotationX: 0,
        rotationY: 0,
        layer: '',
        zOrder: 1,
        customSize: true,
        width: 120,
        height: 120,
        depth: 120,
        locked: false,
        numberProperties: [],
        stringProperties: [],
        initialVariables: [],
      },
    ];

    const { game, scene } = await createRenderedScene(
      resources,
      layers,
      objects,
      instances
    );

    const box = /** @type {gdjs.Cube3DRuntimeObject} */ (
      scene.getInstancesOf('OrientBox')[0]
    );
    const meshes = /** @type {Array<PIXI3D.Mesh3D>} */ (
      box.get3DRendererObject().children
    );
    const gl = /** @type {any} */ (game.getRenderer().getPIXIRenderer()).gl;
    const pixel = new Uint8Array(4);

    // 1. Back face rotated via Y=180 with backFaceUpThroughWhichAxisRotation: 'Y'
    // places blue (v=1, u=0) at screen top-left (210, glY=165) and red (v=0, u=0) at screen bottom-left (210, glY=105),
    // and yellow (v=1, u=1) at top-right (270, glY=165).
    box.setRotationY(180);
    scene.renderAndStep(1000 / 60);
    gl.readPixels(210, 165, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, pixel);
    expect(pixel[0]).to.be.lessThan(30);
    expect(pixel[1]).to.be.lessThan(30);
    expect(pixel[2]).to.be.greaterThan(220);
    gl.readPixels(210, 105, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, pixel);
    expect(pixel[0]).to.be.greaterThan(220);
    expect(pixel[1]).to.be.lessThan(30);
    expect(pixel[2]).to.be.lessThan(30);
    gl.readPixels(270, 165, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, pixel);
    expect(pixel[0]).to.be.greaterThan(220);
    expect(pixel[1]).to.be.greaterThan(220);
    expect(pixel[2]).to.be.lessThan(30);

    // Switching backFaceUpThroughWhichAxisRotation to 'X' flips back face UVs 180 deg:
    // top-left becomes green and bottom-left becomes yellow.
    box.setBackFaceUpThroughWhichAxisRotation('X');
    scene.renderAndStep(1000 / 60);
    gl.readPixels(210, 165, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, pixel);
    expect(pixel[0]).to.be.lessThan(30);
    expect(pixel[1]).to.be.greaterThan(220);
    expect(pixel[2]).to.be.lessThan(30);
    gl.readPixels(210, 105, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, pixel);
    expect(pixel[0]).to.be.greaterThan(220);
    expect(pixel[1]).to.be.greaterThan(220);
    expect(pixel[2]).to.be.lessThan(30);

    // 2. Top face tilted toward camera (rotationX=-90) with facesOrientation: 'Z'
    // flips UVs 180 deg (green at top-left, red at top-right, yellow at bottom-left).
    box.setRotationY(0);
    box.setRotationX(-90);
    scene.renderAndStep(1000 / 60);
    gl.readPixels(210, 165, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, pixel);
    expect(pixel[0]).to.be.lessThan(30);
    expect(pixel[1]).to.be.greaterThan(220);
    expect(pixel[2]).to.be.lessThan(30);
    gl.readPixels(270, 165, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, pixel);
    expect(pixel[0]).to.be.greaterThan(220);
    expect(pixel[1]).to.be.lessThan(30);
    expect(pixel[2]).to.be.lessThan(30);
    gl.readPixels(210, 105, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, pixel);
    expect(pixel[0]).to.be.greaterThan(220);
    expect(pixel[1]).to.be.greaterThan(220);
    expect(pixel[2]).to.be.lessThan(30);

    // Switching facesOrientation back to 'Y' restores top-left to blue and bottom-left to red.
    box.setFacesOrientation('Y');
    scene.renderAndStep(1000 / 60);
    gl.readPixels(210, 165, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, pixel);
    expect(pixel[0]).to.be.lessThan(30);
    expect(pixel[1]).to.be.lessThan(30);
    expect(pixel[2]).to.be.greaterThan(220);
    gl.readPixels(210, 105, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, pixel);
    expect(pixel[0]).to.be.greaterThan(220);
    expect(pixel[1]).to.be.lessThan(30);
    expect(pixel[2]).to.be.lessThan(30);

    // 3. Tint front white face to red and green.
    box.setRotationX(0);
    box.setColor('255;0;0');
    scene.renderAndStep(1000 / 60);
    gl.readPixels(240, 135, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, pixel);
    expect(pixel[0]).to.be.greaterThan(220);
    expect(pixel[1]).to.be.lessThan(30);
    expect(pixel[2]).to.be.lessThan(30);

    box.setColor('0;255;0');
    scene.renderAndStep(1000 / 60);
    gl.readPixels(240, 135, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, pixel);
    expect(pixel[0]).to.be.lessThan(30);
    expect(pixel[1]).to.be.greaterThan(220);
    expect(pixel[2]).to.be.lessThan(30);

    // A flip changes winding while keeping the original geometry alive.
    const originalFront = meshes[4].geometry;
    expect(originalFront.dynamic).to.be(false);
    box.flipX(true);
    expect(originalFront.buffers).to.not.be(null);
    expect(box.get3DRendererObject().scale.x).to.be.lessThan(0);
    expect(meshes[4].geometry).to.not.be(originalFront);
    expect(meshes[4].geometry.buffers).to.not.be(null);
    expect(Array.from(meshes[4].geometry.indices)).to.eql([0, 2, 1, 2, 3, 1]);

    scene.renderAndStep(1000 / 60);
    gl.readPixels(240, 135, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, pixel);
    expect(pixel[0]).to.be.lessThan(30);
    expect(pixel[1]).to.be.greaterThan(220);
    expect(pixel[2]).to.be.lessThan(30);
  });

  it('keeps 2D objects on tilted 2d+3d orthographic layers visible across multiple frames and culls off-plane objects', async () => {
    /** @type {Array<ResourceData>} */
    const resources = [
      {
        kind: 'image',
        name: 'tex-white',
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
        renderingType: '2d+3d',
        camera3DNearPlaneDistance: 3,
        camera3DFarPlaneDistance: 10000,
        camera3DFieldOfView: 45,
        cameraType: 'orthographic',
      },
    ];
    /** @type {Array<ObjectData>} */
    const objects = [
      /** @type {any} */ ({
        name: 'Mid2DSprite',
        type: 'Sprite',
        variables: [],
        behaviors: [],
        effects: [],
        animations: [
          {
            name: 'idle',
            useMultipleDirections: false,
            directions: [
              {
                looping: false,
                timeBetweenFrames: 1,
                sprites: [
                  {
                    image: 'tex-white',
                    points: [],
                    originPoint: { name: 'Origin', x: 0, y: 0 },
                    centerPoint: {
                      name: 'Center',
                      x: 8,
                      y: 8,
                      automatic: true,
                    },
                    hasCustomCollisionMask: false,
                    customCollisionMask: [],
                  },
                ],
              },
            ],
          },
        ],
        updateIfNotVisible: false,
      }),
      /** @type {any} */ ({
        name: 'AnchorCube',
        type: 'Scene3D::Cube3DObject',
        variables: [],
        behaviors: [],
        effects: [],
        content: {
          width: 40,
          height: 40,
          depth: 40,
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
    ];
    /** @type {Array<InstanceData>} */
    const instances = [
      {
        name: 'Mid2DSprite',
        persistentUuid: 'ortho-multi-visible-sprite',
        x: 0,
        y: 0,
        z: 0,
        angle: 0,
        rotationX: 0,
        rotationY: 0,
        layer: '',
        zOrder: 1,
        customSize: true,
        width: 200,
        height: 100,
        depth: 0,
        locked: false,
        numberProperties: [],
        stringProperties: [],
        initialVariables: [],
      },
      {
        name: 'Mid2DSprite',
        persistentUuid: 'ortho-multi-offplane-sprite',
        x: 50000,
        y: 50000,
        z: 0,
        angle: 0,
        rotationX: 0,
        rotationY: 0,
        layer: '',
        zOrder: 1,
        customSize: true,
        width: 50,
        height: 50,
        depth: 0,
        locked: false,
        numberProperties: [],
        stringProperties: [],
        initialVariables: [],
      },
      {
        name: 'AnchorCube',
        persistentUuid: 'ortho-multi-anchor-cube',
        x: 0,
        y: 0,
        z: 500,
        angle: 0,
        rotationX: 0,
        rotationY: 0,
        layer: '',
        zOrder: 2,
        customSize: true,
        width: 40,
        height: 40,
        depth: 40,
        locked: false,
        numberProperties: [],
        stringProperties: [],
        initialVariables: [],
      },
    ];

    const { game, scene } = await createRenderedScene(
      resources,
      layers,
      objects,
      instances
    );

    const sprites = /** @type {Array<gdjs.SpriteRuntimeObject>} */ (
      scene.getInstancesOf('Mid2DSprite')
    );
    const visibleSprite = sprites[0];
    const offPlaneSprite = sprites[1];
    visibleSprite.setColor('0;255;0');

    const layer = scene.getLayer('');
    layer.setCameraX(320);
    layer.setCameraY(210);
    layer.setCameraRotationX(25);

    const [targetX, targetY] = layer.convertCoords(240, 135, 0, [0, 0]);
    expect(targetY).to.be.lessThan(-900);
    visibleSprite.setPosition(targetX - 100, targetY - 50);

    const gl = /** @type {any} */ (game.getRenderer().getPIXIRenderer()).gl;
    const pixel = new Uint8Array(4);

    // Step across frames 1..4 so RuntimeScene._updateObjectsPreRender runs post-first-frame culling.
    for (let frame = 0; frame < 4; frame++) {
      scene.renderAndStep(1000 / 60);
      expect(visibleSprite.getRendererObject().visible).to.be(true);
      if (frame >= 1) {
        expect(offPlaneSprite.getRendererObject().visible).to.be(false);
      }
      gl.readPixels(240, 135, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, pixel);
      expect(pixel[1]).to.be.greaterThan(200);
    }
  });

  it('keeps 2D objects on tilted 2d+3d perspective layers visible across multiple frames and handles non-intersecting Z=0 planes', async () => {
    const steep = await createTiltedPerspectiveSpriteScene(200, 60);
    steep.layer.setCameraRotationX(-65);
    const [downX, downY] = steep.layer.convertCoords(240, 135, 0, [0, 0]);
    steep.sprite.setPosition(downX - 100, downY - 30);

    const steepGl = /** @type {any} */ (
      steep.game.getRenderer().getPIXIRenderer()
    ).gl;
    const pixel = new Uint8Array(4);
    for (let frame = 0; frame < 3; frame++) {
      steep.scene.renderAndStep(1000 / 60);
      expect(steep.sprite.getRendererObject().visible).to.be(true);
      steepGl.readPixels(
        240,
        135,
        1,
        1,
        steepGl.RGBA,
        steepGl.UNSIGNED_BYTE,
        pixel
      );
      expect(pixel[1]).to.be.greaterThan(200);
    }

    // Asymmetric tilt across multiple frames.
    if (runtimeGame) runtimeGame.dispose(true);
    if (gameContainer) gameContainer.remove();
    runtimeGame = null;
    gameContainer = null;

    const asym = await createTiltedPerspectiveSpriteScene(240, 120);
    asym.layer.setCameraRotationX(25);
    asym.layer.setCameraRotationY(55);
    const [asymX, asymY] = asym.layer.convertCoords(240, 135, 0, [0, 0]);
    asym.sprite.setPosition(asymX - 120, asymY - 60);

    const asymGl = /** @type {any} */ (
      asym.game.getRenderer().getPIXIRenderer()
    ).gl;
    for (let frame = 0; frame < 3; frame++) {
      asym.scene.renderAndStep(1000 / 60);
      expect(asym.sprite.getRendererObject().visible).to.be(true);
      asymGl.readPixels(
        240,
        135,
        1,
        1,
        asymGl.RGBA,
        asymGl.UNSIGNED_BYTE,
        pixel
      );
      expect(pixel[1]).to.be.greaterThan(200);
    }

    // Tilting completely away from Z=0 misses the plane on frame N -> object is culled,
    // then recovers cleanly when tilted back to see Z=0.
    asym.layer.setCameraRotationX(180);
    asym.layer.setCameraRotationY(0);
    asym.scene.renderAndStep(1000 / 60);
    expect(asym.planeMesh.visible).to.be(false);
    expect(asym.sprite.getRendererObject().visible).to.be(false);

    asym.layer.setCameraRotationX(0);
    asym.layer.setCameraRotationY(0);
    asym.sprite.setPosition(120, 75);
    asym.scene.renderAndStep(1000 / 60);
    expect(asym.planeMesh.visible).to.be(true);
    expect(asym.sprite.getRendererObject().visible).to.be(true);
  });

  it('occludes behind-Z=0 transparent 3D meshes behind opaque 2D sprites and blends front-Z=0 corner transparent 3D meshes on top', async () => {
    /** @type {Array<ResourceData>} */
    const resources = [
      {
        kind: 'image',
        name: 'tex-white',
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
        renderingType: '2d+3d',
        camera3DNearPlaneDistance: 3,
        camera3DFarPlaneDistance: 10000,
        camera3DFieldOfView: 45,
        cameraType: 'perspective',
      },
    ];
    /** @type {Array<ObjectData>} */
    const objects = [
      /** @type {any} */ ({
        name: 'BackTransparentCube',
        type: 'Scene3D::Cube3DObject',
        variables: [],
        behaviors: [],
        effects: [],
        content: {
          width: 80,
          height: 120,
          depth: 30,
          enableTextureTransparency: true,
          facesOrientation: 'Y',
          frontFaceResourceName: 'tex-white',
          backFaceResourceName: 'tex-white',
          leftFaceResourceName: 'tex-white',
          rightFaceResourceName: 'tex-white',
          topFaceResourceName: 'tex-white',
          bottomFaceResourceName: 'tex-white',
          frontFaceVisible: true,
          backFaceVisible: true,
          leftFaceVisible: true,
          rightFaceVisible: true,
          topFaceVisible: true,
          bottomFaceVisible: true,
          tint: '0;0;255',
          isCastingShadow: false,
          isReceivingShadow: false,
          materialType: 'Basic',
        },
      }),
      /** @type {any} */ ({
        name: 'FrontCornerTransparentCube',
        type: 'Scene3D::Cube3DObject',
        variables: [],
        behaviors: [],
        effects: [],
        content: {
          width: 60,
          height: 60,
          depth: 10,
          enableTextureTransparency: true,
          facesOrientation: 'Y',
          frontFaceResourceName: 'tex-white',
          backFaceResourceName: 'tex-white',
          leftFaceResourceName: 'tex-white',
          rightFaceResourceName: 'tex-white',
          topFaceResourceName: 'tex-white',
          bottomFaceResourceName: 'tex-white',
          frontFaceVisible: true,
          backFaceVisible: true,
          leftFaceVisible: true,
          rightFaceVisible: true,
          topFaceVisible: true,
          bottomFaceVisible: true,
          tint: '255;0;0',
          isCastingShadow: false,
          isReceivingShadow: false,
          materialType: 'Basic',
        },
      }),
      /** @type {any} */ ({
        name: 'Opaque2DSprite',
        type: 'Sprite',
        variables: [],
        behaviors: [],
        effects: [],
        animations: [
          {
            name: '',
            useMultipleDirections: false,
            directions: [
              {
                looping: false,
                timeBetweenFrames: 0.08,
                sprites: [
                  {
                    image: 'tex-white',
                    hasCustomCollisionMask: false,
                    points: [],
                    originPoint: { name: 'origine', x: 0, y: 0 },
                    centerPoint: {
                      name: 'centre',
                      x: 8,
                      y: 8,
                      automatic: true,
                    },
                    customCollisionMask: [],
                  },
                ],
              },
            ],
          },
        ],
      }),
    ];
    /** @type {Array<InstanceData>} */
    const instances = [
      // Opaque 2D sprite (Z=0) covering [20..460, 10..240] (covers off-center corner at 430,40 too).
      {
        name: 'Opaque2DSprite',
        persistentUuid: 'opaque-2d-sheet',
        x: 20,
        y: 10,
        z: 0,
        angle: 0,
        rotationX: 0,
        rotationY: 0,
        layer: '',
        zOrder: 1,
        customSize: true,
        width: 440,
        height: 230,
        depth: 0,
        locked: false,
        numberProperties: [],
        stringProperties: [],
        initialVariables: [],
      },
      // Back transparent blue cube strictly behind Z=0 (z = -40..-10) placed so its world center
      // is closer to the tilted camera than the 2D plane's center.
      {
        name: 'BackTransparentCube',
        persistentUuid: 'back-trans-blue',
        x: 200,
        y: 20,
        z: -40,
        angle: 0,
        rotationX: 0,
        rotationY: 0,
        layer: '',
        zOrder: 1,
        customSize: true,
        width: 80,
        height: 120,
        depth: 30,
        locked: false,
        numberProperties: [],
        stringProperties: [],
        initialVariables: [],
      },
      // Front transparent red cube strictly in front of Z=0 (z = +5..+15) at off-center corner (430, 40)
      // whose Euclidean distance to camera (240, 135, ~326) is > plane center distance (326).
      {
        name: 'FrontCornerTransparentCube',
        persistentUuid: 'front-corner-trans-red',
        x: 400,
        y: 10,
        z: 5,
        angle: 0,
        rotationX: 0,
        rotationY: 0,
        layer: '',
        zOrder: 1,
        customSize: true,
        width: 60,
        height: 60,
        depth: 10,
        locked: false,
        numberProperties: [],
        stringProperties: [],
        initialVariables: [],
      },
    ];

    const { game, scene } = await createRenderedScene(
      resources,
      layers,
      objects,
      instances
    );

    const sprite = /** @type {gdjs.SpriteRuntimeObject} */ (
      scene.getInstancesOf('Opaque2DSprite')[0]
    );
    sprite.setColor('0;255;0');

    const layer = scene.getLayer('');
    const renderer = layer.getRenderer();
    const pixiRenderer = game.getRenderer().getPIXIRenderer();
    const gl = /** @type {any} */ (pixiRenderer).gl;
    const pixel = new Uint8Array(4);

    // Part A: Un-tilted camera — off-center corner transparent 3D mesh (z > 0) is farther in
    // Euclidean distance from camera than Z=0 plane center, yet MUST draw on top of opaque 2D sprite!
    const frontCube = scene.getInstancesOf('FrontCornerTransparentCube')[0];
    const backCube = scene.getInstancesOf('BackTransparentCube')[0];
    backCube.hide(true);
    scene.renderAndStep(1000 / 60);

    // At screen (430, 40) -> glY = 230, front transparent red cube must appear on top of green 2D sprite.
    gl.readPixels(430, 230, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, pixel);
    expect(pixel[0]).to.be.greaterThan(200);
    expect(pixel[1]).to.be.lessThan(40);

    // Also verify a Sprite3D with alphaMode: 'blend' at Z > 0 near screen corner blends on top of green 2D sprite.
    const cornerSpriteTex = new PIXI.Texture({
      source: new PIXI.BufferImageSource({
        resource: new Uint8Array([0, 0, 128, 128]),
        width: 1,
        height: 1,
        format: 'rgba8unorm',
        alphaMode: 'premultiplied-alpha',
      }),
    });
    const frontSprite3D = new PIXI3D.Sprite3D({
      texture: cornerSpriteTex,
      alphaMode: 'blend',
      billboardMode: 'none',
      width: 60,
      height: 60,
      position: { x: 60, y: 230, z: 10 },
    });
    renderer.add3DRendererObject(frontSprite3D);
    scene.renderAndStep(1000 / 60);
    // Screen (60, 230) -> glY = 40: 50% blue Sprite3D over opaque green 2D sprite => G~128, B~128.
    gl.readPixels(60, 40, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, pixel);
    expect(pixel[1]).to.be.within(90, 165);
    expect(pixel[2]).to.be.within(90, 165);

    // Part B: Tilted camera (rotationX = 30) where backCube (z = -40..-10) is closer in Euclidean
    // distance to camera than plane center, yet MUST be occluded by opaque green 2D sprite at Z=0!
    frontCube.hide(true);
    renderer.remove3DRendererObject(frontSprite3D);
    frontSprite3D.destroy({ material: true });
    cornerSpriteTex.destroy(true);

    backCube.hide(false);
    // Place opaque green sprite at [180..300, 35..100] (screen center area when tilted 30 deg up)
    // and backCube at [200..280, 10..100, z=-40..-10] so top peeks above sprite y=35!
    layer.setCameraRotationX(30);
    const [cx, cy] = layer.convertCoords(240, 135, 0, [0, 0]);
    sprite.setPosition(cx - 80, cy - 30);
    sprite.setWidth(160);
    sprite.setHeight(60);
    backCube.setPosition(cx - 40, cy - 110);

    // Also add a semi-transparent Sprite3D behind Z=0 (z = -20) closer to camera than plane center.
    const backSpriteTex = new PIXI.Texture({
      source: new PIXI.BufferImageSource({
        resource: new Uint8Array([200, 0, 200, 200]),
        width: 1,
        height: 1,
        format: 'rgba8unorm',
        alphaMode: 'premultiplied-alpha',
      }),
    });
    const backSprite3D = new PIXI3D.Sprite3D({
      texture: backSpriteTex,
      alphaMode: 'blend',
      billboardMode: 'none',
      width: 60,
      height: 60,
      position: { x: cx, y: cy, z: -20 },
    });
    renderer.add3DRendererObject(backSprite3D);

    scene.renderAndStep(1000 / 60);

    // Screen center (240, 135) sits on opaque green 2D sprite -> MUST remain green, NOT blue/magenta!
    gl.readPixels(240, 135, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, pixel);
    expect(pixel[1]).to.be.greaterThan(200);
    expect(pixel[2]).to.be.lessThan(40);
    expect(pixel[0]).to.be.lessThan(40);

    // Above green sprite at screen (240, 75 -> glY = 195), back transparent blue cube peeks cleanly.
    gl.readPixels(240, 195, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, pixel);
    expect(pixel[2]).to.be.greaterThan(180);
    expect(pixel[1]).to.be.lessThan(60);

    renderer.remove3DRendererObject(backSprite3D);
    backSprite3D.destroy({ material: true });
    backSpriteTex.destroy(true);
  });

  it('preserves premultiplied RGB and additive (a === 0, rgb > 0 and low-alpha glow) 2D-on-3D blending', async () => {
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
        renderingType: '2d+3d',
        camera3DNearPlaneDistance: 3,
        camera3DFarPlaneDistance: 10000,
        camera3DFieldOfView: 45,
        cameraType: 'perspective',
      },
    ];
    /** @type {Array<ObjectData>} */
    const objects = [
      /** @type {any} */ ({
        name: 'BackBlueCube',
        type: 'Scene3D::Cube3DObject',
        variables: [],
        behaviors: [],
        effects: [],
        content: {
          width: 400,
          height: 220,
          depth: 20,
          enableTextureTransparency: false,
          facesOrientation: 'Y',
          frontFaceResourceName: '',
          backFaceResourceName: '',
          leftFaceResourceName: '',
          rightFaceResourceName: '',
          topFaceResourceName: '',
          bottomFaceResourceName: '',
          frontFaceVisible: true,
          backFaceVisible: true,
          leftFaceVisible: true,
          rightFaceVisible: true,
          topFaceVisible: true,
          bottomFaceVisible: true,
          tint: '0;0;255',
          isCastingShadow: false,
          isReceivingShadow: false,
          materialType: 'Basic',
        },
      }),
    ];
    /** @type {Array<InstanceData>} */
    const instances = [
      {
        name: 'BackBlueCube',
        persistentUuid: 'add-back-blue',
        x: 40,
        y: 25,
        z: -80,
        angle: 0,
        rotationX: 0,
        rotationY: 0,
        layer: '',
        zOrder: 1,
        customSize: true,
        width: 400,
        height: 220,
        depth: 20,
        locked: false,
        numberProperties: [],
        stringProperties: [],
        initialVariables: [],
      },
    ];

    const { game, scene } = await createRenderedScene(
      [],
      layers,
      objects,
      instances
    );
    const layer = scene.getLayer('');
    const renderer = layer.getRenderer();

    // 1. Pure additive texel (r=255, g=0, b=0, a=0) over blue 3D background => (255, 0, 255).
    const addZeroAlphaTex = new PIXI.Texture({
      source: new PIXI.BufferImageSource({
        resource: new Uint8Array([255, 0, 0, 0]),
        width: 1,
        height: 1,
        format: 'rgba8unorm',
        alphaMode: 'premultiplied-alpha',
      }),
    });
    const addZeroAlphaSprite = new PIXI.Sprite(addZeroAlphaTex);
    addZeroAlphaSprite.position.set(110, 95);
    addZeroAlphaSprite.width = 60;
    addZeroAlphaSprite.height = 60;
    addZeroAlphaSprite.blendMode = 'add';
    renderer.addRendererObject(addZeroAlphaSprite, 1);

    // 2. Low-alpha premultiplied glow (r=200, g=100, b=0, a=64) over blue 3D background:
    // Normal premultiplied over-blend with rgb > a => R=200, G=100, B=Math.round(255*(1-64/255))=191.
    const lowAlphaGlowTex = new PIXI.Texture({
      source: new PIXI.BufferImageSource({
        resource: new Uint8Array([200, 100, 0, 64]),
        width: 1,
        height: 1,
        format: 'rgba8unorm',
        alphaMode: 'premultiplied-alpha',
      }),
    });
    const lowAlphaGlowSprite = new PIXI.Sprite(lowAlphaGlowTex);
    lowAlphaGlowSprite.position.set(210, 95);
    lowAlphaGlowSprite.width = 60;
    lowAlphaGlowSprite.height = 60;
    renderer.addRendererObject(lowAlphaGlowSprite, 2);

    // 3. Semi-transparent green sprite (r=0, g=128, b=0, a=128) => G~128, B~127.
    const semiGreenTex = new PIXI.Texture({
      source: new PIXI.BufferImageSource({
        resource: new Uint8Array([0, 128, 0, 128]),
        width: 1,
        height: 1,
        format: 'rgba8unorm',
        alphaMode: 'premultiplied-alpha',
      }),
    });
    const semiGreenSprite = new PIXI.Sprite(semiGreenTex);
    semiGreenSprite.position.set(310, 95);
    semiGreenSprite.width = 60;
    semiGreenSprite.height = 60;
    renderer.addRendererObject(semiGreenSprite, 3);

    scene.renderAndStep(1000 / 60);

    const gl = /** @type {any} */ (game.getRenderer().getPIXIRenderer()).gl;
    const pixel = new Uint8Array(4);

    // Pure additive (a === 0, r === 255) over blue (0, 0, 255) => (255, 0, 255).
    gl.readPixels(140, 145, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, pixel);
    expect(pixel[0]).to.be.greaterThan(235);
    expect(pixel[2]).to.be.greaterThan(235);

    // Low-alpha premultiplied glow (200, 100, 0, 64) over blue (0, 0, 255) => ~(200, 100, 191).
    gl.readPixels(240, 145, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, pixel);
    expect(pixel[0]).to.be.within(180, 220);
    expect(pixel[1]).to.be.within(85, 120);
    expect(pixel[2]).to.be.within(170, 215);

    // Semi-transparent green (0, 128, 0, 128) over blue (0, 0, 255) => ~(0, 128, 127).
    gl.readPixels(340, 145, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, pixel);
    expect(pixel[1]).to.be.within(110, 145);
    expect(pixel[2]).to.be.within(110, 145);

    // Verify linearFramesColorSpaceBit path with Scene3D::Bloom (threshold > 1) preserves additive & blend!
    layer.addEffect({
      name: 'BloomFx',
      effectType: 'Scene3D::Bloom',
      booleanParameters: {},
      doubleParameters: { strength: 1, radius: 0, threshold: 2 },
      stringParameters: {},
    });
    scene.renderAndStep(1000 / 60);
    gl.readPixels(140, 145, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, pixel);
    expect(pixel[0]).to.be.greaterThan(230);
    expect(pixel[2]).to.be.greaterThan(230);

    addZeroAlphaTex.destroy(true);
    lowAlphaGlowTex.destroy(true);
    semiGreenTex.destroy(true);
  });

  it('preserves 2D sprite colors under Scene3D::Exposure and Scene3D::Bloom/SSAO, and syncs show2DRenderingPlane + cleanup', async () => {
    /** @type {Array<ResourceData>} */
    const resources = [
      {
        kind: 'image',
        name: 'tex-white',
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
            name: 'ExposureFx',
            effectType: 'Scene3D::Exposure',
            booleanParameters: {},
            doubleParameters: { exposure: 2.0 },
            stringParameters: {},
          },
        ],
        ambientLightColorR: 255,
        ambientLightColorG: 255,
        ambientLightColorB: 255,
        isLightingLayer: false,
        followBaseLayerCamera: false,
        renderingType: '2d+3d',
        camera3DNearPlaneDistance: 3,
        camera3DFarPlaneDistance: 10000,
        camera3DFieldOfView: 45,
        cameraType: 'perspective',
      },
    ];
    /** @type {Array<ObjectData>} */
    const objects = [
      /** @type {any} */ ({
        name: 'GreyCube3D',
        type: 'Scene3D::Cube3DObject',
        variables: [],
        behaviors: [],
        effects: [],
        content: {
          width: 120,
          height: 120,
          depth: 40,
          enableTextureTransparency: false,
          facesOrientation: 'Y',
          frontFaceResourceName: 'tex-white',
          backFaceResourceName: 'tex-white',
          leftFaceResourceName: 'tex-white',
          rightFaceResourceName: 'tex-white',
          topFaceResourceName: 'tex-white',
          bottomFaceResourceName: 'tex-white',
          frontFaceVisible: true,
          backFaceVisible: true,
          leftFaceVisible: true,
          rightFaceVisible: true,
          topFaceVisible: true,
          bottomFaceVisible: true,
          tint: '128;128;128',
          isCastingShadow: false,
          isReceivingShadow: false,
          materialType: 'Basic',
        },
      }),
      /** @type {any} */ ({
        name: 'Grey2DSprite',
        type: 'Sprite',
        variables: [],
        behaviors: [],
        effects: [],
        animations: [
          {
            name: '',
            useMultipleDirections: false,
            directions: [
              {
                looping: false,
                timeBetweenFrames: 0.08,
                sprites: [
                  {
                    image: 'tex-white',
                    hasCustomCollisionMask: false,
                    points: [],
                    originPoint: { name: 'origine', x: 0, y: 0 },
                    centerPoint: {
                      name: 'centre',
                      x: 8,
                      y: 8,
                      automatic: true,
                    },
                    customCollisionMask: [],
                  },
                ],
              },
            ],
          },
        ],
      }),
    ];
    /** @type {Array<InstanceData>} */
    const instances = [
      {
        name: 'GreyCube3D',
        persistentUuid: 'exp-grey-cube',
        x: 60,
        y: 75,
        z: -60,
        angle: 0,
        rotationX: 0,
        rotationY: 0,
        layer: '',
        zOrder: 1,
        customSize: true,
        width: 120,
        height: 120,
        depth: 40,
        locked: false,
        numberProperties: [],
        stringProperties: [],
        initialVariables: [],
      },
      {
        name: 'Grey2DSprite',
        persistentUuid: 'exp-grey-sprite',
        x: 240,
        y: 75,
        z: 0,
        angle: 0,
        rotationX: 0,
        rotationY: 0,
        layer: '',
        zOrder: 1,
        customSize: true,
        width: 120,
        height: 120,
        depth: 0,
        locked: false,
        numberProperties: [],
        stringProperties: [],
        initialVariables: [],
      },
    ];

    const { game, scene } = await createRenderedScene(
      resources,
      layers,
      objects,
      instances
    );

    const sprite = /** @type {gdjs.SpriteRuntimeObject} */ (
      scene.getInstancesOf('Grey2DSprite')[0]
    );
    sprite.setColor('128;128;128');

    const layer = scene.getLayer('');
    const renderer = layer.getRenderer();
    const gl = /** @type {any} */ (game.getRenderer().getPIXIRenderer()).gl;
    const pixel = new Uint8Array(4);

    // 1. exposure = 2.0 brightens 3D cube (~175) while 2D sprite stays ~128.
    scene.renderAndStep(1000 / 60);
    gl.readPixels(120, 135, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, pixel);
    expect(pixel[0]).to.be.greaterThan(165);
    gl.readPixels(300, 135, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, pixel);
    expect(pixel[0]).to.be.within(124, 132);
    expect(pixel[1]).to.be.within(124, 132);
    expect(pixel[2]).to.be.within(124, 132);

    // 2. exposure = 0.25 darkens 3D cube (<80) while 2D sprite stays ~128.
    layer.setEffectDoubleParameter('ExposureFx', 'exposure', 0.25);
    scene.renderAndStep(1000 / 60);
    gl.readPixels(120, 135, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, pixel);
    expect(pixel[0]).to.be.lessThan(85);
    gl.readPixels(300, 135, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, pixel);
    expect(pixel[0]).to.be.within(124, 132);

    // 3. exposure = 0.0 turns 3D cube black (0) while 2D sprite STILL stays ~128!
    layer.setEffectDoubleParameter('ExposureFx', 'exposure', 0);
    scene.renderAndStep(1000 / 60);
    gl.readPixels(120, 135, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, pixel);
    expect(pixel[0]).to.be.lessThan(5);
    gl.readPixels(300, 135, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, pixel);
    expect(pixel[0]).to.be.within(124, 132);

    // 4. exposure = 2.0 + Scene3D::Bloom + Scene3D::SSAO (beforeToneMapping linear path) keeps 2D sprite ~128!
    layer.setEffectDoubleParameter('ExposureFx', 'exposure', 2.0);
    layer.addEffect({
      name: 'BloomFx',
      effectType: 'Scene3D::Bloom',
      booleanParameters: {},
      doubleParameters: { strength: 1, radius: 0, threshold: 2 },
      stringParameters: {},
    });
    layer.addEffect({
      name: 'AoFx',
      effectType: 'Scene3D::SSAO',
      booleanParameters: {},
      doubleParameters: { radius: 50, maxDistance: 50, intensity: 1 },
      stringParameters: { quality: 'Performance' },
    });
    scene.renderAndStep(1000 / 60);
    gl.readPixels(300, 135, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, pixel);
    expect(pixel[0]).to.be.within(120, 136);
    expect(pixel[1]).to.be.within(120, 136);
    expect(pixel[2]).to.be.within(120, 136);

    // 5. show2DRenderingPlane(false) hides both blend and opaque meshes; true restores both.
    const planeMesh = renderer.get2DPlaneMesh3D();
    const opaqueMesh = renderer.get2DPlaneOpaqueMesh3D();
    expect(planeMesh).to.be.ok();
    expect(opaqueMesh).to.be.ok();
    if (!planeMesh || !opaqueMesh)
      throw new Error('Expected both 2D plane meshes');
    expect(opaqueMesh.parent).to.be(planeMesh);
    expect(planeMesh.visible).to.be(true);
    expect(opaqueMesh.visible).to.be(true);

    renderer.show2DRenderingPlane(false);
    expect(planeMesh.visible).to.be(false);
    expect(opaqueMesh.visible).to.be(false);

    scene.renderAndStep(1000 / 60);
    // 2D sprite is hidden -> background color (25, 45, 85) shows at (300, 135).
    gl.readPixels(300, 135, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, pixel);
    expect(pixel[0]).to.be.lessThan(40);
    expect(pixel[2]).to.be.within(70, 100);

    renderer.show2DRenderingPlane(true);
    scene.renderAndStep(1000 / 60);
    expect(planeMesh.visible).to.be(true);
    expect(opaqueMesh.visible).to.be(true);

    // 6. onSceneUnloaded() / destroy() cleans up both meshes/materials & shared geometry once.
    const sharedGeo = planeMesh.geometry;
    const planeMat = planeMesh.material;
    const opaqueMat = opaqueMesh.material;
    const geoDestroySpy = sinon.spy(sharedGeo, 'destroy');

    renderer.onSceneUnloaded();
    renderer.destroy();
    expect(planeMesh.destroyed).to.be(true);
    expect(opaqueMesh.destroyed).to.be(true);
    expect(planeMat.destroyed).to.be(true);
    expect(opaqueMat.destroyed).to.be(true);
    expect(geoDestroySpy.callCount).to.be(1);
    expect(renderer.get2DPlaneMesh3D()).to.be(null);
    expect(renderer.get2DPlaneOpaqueMesh3D()).to.be(null);
  });

  it('destroys AccessibilitySystem on initialization so mobile touch-hook buttons never leak into document.body and dispose() does not throw', async () => {
    const touchHookSelector =
      'button[title="select to enable accessibility for this content"]';
    const originalPhone = PIXI.isMobile.phone;
    const originalTablet = PIXI.isMobile.tablet;
    expect(document.body.querySelector(touchHookSelector)).to.be(null);

    const testCases = [
      { phone: true, tablet: false },
      { phone: false, tablet: true },
    ];

    try {
      for (const mobileFlags of testCases) {
        PIXI.isMobile.phone = mobileFlags.phone;
        PIXI.isMobile.tablet = mobileFlags.tablet;

        const game = gdjs.getPixiRuntimeGame({
          propertiesOverrides: { windowWidth: 128, windowHeight: 128 },
        });
        runtimeGame = game;
        gameContainer = document.createElement('div');
        document.body.appendChild(gameContainer);

        await game.getRenderer().createStandardCanvas(gameContainer);

        expect(document.body.querySelector(touchHookSelector)).to.be(null);

        const pixiRenderer = game.getRenderer().getPIXIRenderer();
        expect(pixiRenderer).to.be.ok();
        if (pixiRenderer) {
          expect(pixiRenderer.accessibility.hookDiv).to.be(null);
          expect(pixiRenderer.accessibility.isActive).to.be(false);

          // Confirm AccessibilitySystem itself creates the touch hook under the
          // same mobile flags when not destroyed.
          const uncleanedSystem = new PIXI.AccessibilitySystem(
            pixiRenderer,
            PIXI.isMobile
          );
          expect(document.body.querySelector(touchHookSelector)).to.not.be(
            null
          );
          uncleanedSystem.destroy();
          expect(document.body.querySelector(touchHookSelector)).to.be(null);
        }

        expect(() => game.dispose(true)).to.not.throwError();
        runtimeGame = null;
        gameContainer.remove();
        gameContainer = null;
      }
    } finally {
      if (runtimeGame) {
        runtimeGame.dispose(true);
        runtimeGame = null;
      }
      if (gameContainer) {
        gameContainer.remove();
        gameContainer = null;
      }
      PIXI.isMobile.phone = originalPhone;
      PIXI.isMobile.tablet = originalTablet;
      document.body
        .querySelectorAll(touchHookSelector)
        .forEach((element) => element.remove());
    }
  });
});
