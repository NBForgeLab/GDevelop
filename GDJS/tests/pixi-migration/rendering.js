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
          isCastingShadow: false,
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
    const cube = scene.getInstancesOf('Cube')[0];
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
              distanceFromCamera: 1500,
              frustumSize: 1000,
              bias: 0.001,
              normalBias: 0,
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
            doubleParameters: { blur: 2, quality: 2, pixelSizeX: 1, pixelSizeY: 1 },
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
          expect(Array.from(child.geometry.indices)).to.eql([
            0, 2, 1, 2, 3, 1,
          ]);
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

  it('loads LoadingScreenRenderer GDevelop splash logo texture from data URL and destroys it on unload', async () => {
    const projectData = gdjs.createProjectData({
      propertiesOverrides: { windowWidth: 480, windowHeight: 270 },
    });
    runtimeGame = new gdjs.RuntimeGame(projectData);
    gameContainer = document.createElement('div');
    document.body.appendChild(gameContainer);
    await runtimeGame.getRenderer().createStandardCanvas(gameContainer);

    const logoCanvas = document.createElement('canvas');
    logoCanvas.width = 4;
    logoCanvas.height = 4;
    const prevLogo = gdjs.gdevelopLogo;
    gdjs.gdevelopLogo = gdjs.gdevelopLogo || logoCanvas.toDataURL('image/png');

    try {
      const loadingScreen = new gdjs.LoadingScreenRenderer(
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
      expect(logoSprite).to.be.ok();
      if (!logoSprite) throw new Error('Expected GDevelop logo sprite');
      const logoTexture = logoSprite.texture;
      expect(logoTexture).to.not.be(PIXI.Texture.EMPTY);
      const logoSource = logoTexture.source;

      const logoImage = /** @type {HTMLImageElement} */ (logoSource.resource);
      expect(logoImage instanceof HTMLImageElement).to.be(true);
      if (!logoImage.complete) {
        await new Promise((resolve, reject) => {
          logoImage.addEventListener('load', resolve, { once: true });
          logoImage.addEventListener('error', reject, { once: true });
        });
      }
      expect(logoImage.naturalWidth).to.be.greaterThan(0);
      expect(gdjs.PixiImageManager.isTextureValid(logoTexture)).to.be(true);

      await loadingScreen.unload();
      expect(logoTexture.destroyed).to.be(true);
      expect(logoSource.destroyed).to.be(true);
    } finally {
      gdjs.gdevelopLogo = prevLogo;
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

  it('scales HemisphereLight by 1/PI, toggles 3D post-processing via pass.enabled, and enables runtime frustum culling', async () => {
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

    // HemisphereLight intensity matches Three.js 1/PI scaling while preserving parameter value.
    const hemiEnv = /** @type {PIXI3D.Hemisphere} */ (view3D.environment);
    expect(hemiEnv).to.be.ok();
    expect(Math.abs((hemiEnv.intensity ?? 0) - 2 / Math.PI)).to.be.lessThan(
      1e-6
    );
    const hemiFilter = layer.getRendererEffects()['SkyLight'];
    expect(hemiFilter.getDoubleParameter('intensity')).to.be(2);

    layer.setEffectDoubleParameter('SkyLight', 'intensity', Math.PI);
    expect(Math.abs((hemiEnv.intensity ?? 0) - 1)).to.be.lessThan(1e-6);
    expect(hemiFilter.getDoubleParameter('intensity')).to.be(Math.PI);

    const syncData = hemiFilter.getNetworkSyncData();
    hemiFilter.updateFromNetworkSyncData({ ...syncData, i: 6.28 });
    expect(Math.abs((hemiEnv.intensity ?? 0) - 6.28 / Math.PI)).to.be.lessThan(
      1e-6
    );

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

  it('shares static Geometry3D across untinted non-repeating Cube3D faces and isolates dynamic/owned geometries safely', async () => {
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

    const { scene } = await createRenderedScene(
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

    // Tinting box1 allocates owned dynamic geometries, then returning to white restores sharing and destroys them.
    box1.setColor('255;0;0');
    const ownedTintedGeometries = meshes1.map((mesh, idx) => {
      expect(mesh.geometry.dynamic).to.be(true);
      expect(mesh.geometry).to.not.be(meshes2[idx].geometry);
      return mesh.geometry;
    });

    box1.setColor('255;255;255');
    for (let i = 0; i < 6; i++) {
      expect(ownedTintedGeometries[i].buffers).to.be(null);
      expect(meshes1[i].geometry.dynamic).to.be(false);
      expect(meshes1[i].geometry).to.be(meshes2[i].geometry);
    }

    // Re-tint box1 and delete both boxes: owned dynamic geometries are destroyed, shared static geometries remain valid.
    box1.setColor('0;255;0');
    const dynamicToDestroy = meshes1.map((mesh) => mesh.geometry);
    const sharedBeforeDelete = meshes2.map((mesh) => mesh.geometry);

    box1.deleteFromScene();
    scene.renderAndStep(1000 / 60);

    for (let i = 0; i < 6; i++) {
      expect(dynamicToDestroy[i].buffers).to.be(null);
      expect(sharedBeforeDelete[i].buffers).to.not.be(null);
    }

    // Second cube can still render with its shared static geometry intact.
    scene.renderAndStep(1000 / 60);
    expect(meshes2[0].geometry.buffers).to.not.be(null);
  });
});
