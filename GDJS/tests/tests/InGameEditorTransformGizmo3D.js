// @ts-check

describe('gdjs.InGameEditor.transformGizmo3D', function () {
  this.timeout(20000);

  /** @type {gdjs.RuntimeGame | null} */
  let runtimeGame = null;
  /** @type {HTMLDivElement | null} */
  let gameContainer = null;
  /** @type {sinon.SinonFakeTimers | null} */
  let dateClock = null;

  beforeEach(() => {
    dateClock = sinon.useFakeTimers({ now: 100000, toFake: ['Date'] });
  });

  afterEach(() => {
    if (dateClock) {
      dateClock.restore();
      dateClock = null;
    }
    if (runtimeGame) runtimeGame.dispose(true);
    if (gameContainer) gameContainer.remove();
    runtimeGame = null;
    gameContainer = null;
  });

  /**
   * @param {string} name
   * @param {number} width
   * @param {number} height
   * @param {number} depth
   * @returns {ObjectData}
   */
  const makeBoxData = (name, width, height, depth) => ({
    name,
    type: 'Scene3D::Cube3DObject',
    variables: [],
    behaviors: [],
    effects: [],
    // @ts-ignore - object content fields
    content: { width, height, depth },
  });

  /**
   * @param {string} name
   * @param {number} width
   * @param {number} height
   * @param {number} depth
   * @param {string} modelResourceName
   * @returns {ObjectData}
   */
  const makeModelData = (name, width, height, depth, modelResourceName) => ({
    name,
    type: 'Scene3D::Model3DObject',
    variables: [],
    behaviors: [],
    effects: [],
    // @ts-ignore - object content fields
    content: {
      width,
      height,
      depth,
      modelResourceName,
      rotationX: 0,
      rotationY: 0,
      rotationZ: 0,
      keepAspectRatio: true,
      materialType: 'Basic',
      originLocation: 'ObjectCenter',
      centerLocation: 'ObjectCenter',
      animations: [],
      crossfadeDuration: 0,
      isCastingShadow: false,
      isReceivingShadow: false,
    },
  });

  /**
   * @param {string} name
   * @returns {ObjectData}
   */
  const makeSpriteData = (name) =>
    /** @type {any} */ ({
      name,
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
                  image: 'white-16x16',
                  hasCustomCollisionMask: false,
                  points: [],
                  originPoint: { name: 'origine', x: 0, y: 0 },
                  centerPoint: { name: 'centre', x: 8, y: 8, automatic: true },
                  customCollisionMask: [],
                },
              ],
            },
          ],
        },
      ],
    });

  /**
   * @param {string} name
   * @param {string} persistentUuid
   * @param {{ x: number, y: number, z?: number, width: number, height: number, depth: number, locked?: boolean, customSize?: boolean }} props
   * @returns {InstanceData}
   */
  const makeInstanceData = (
    name,
    persistentUuid,
    { x, y, z = 0, width, height, depth, locked = false, customSize = true }
  ) => ({
    name,
    persistentUuid,
    x,
    y,
    z,
    angle: 0,
    rotationX: 0,
    rotationY: 0,
    layer: '',
    zOrder: 1,
    customSize,
    width,
    height,
    depth,
    locked,
    numberProperties: [],
    stringProperties: [],
    initialVariables: [],
  });

  /**
   * @param {{
   *   objects?: Array<ObjectData>,
   *   instances?: Array<InstanceData>,
   *   resources?: Array<ResourceData>,
   *   snap?: boolean,
   * }} [options]
   */
  const createEditorScene = async (options = {}) => {
    const objects = options.objects || [makeBoxData('Box', 21, 100, 93)];
    const instances = options.instances || [
      makeInstanceData('Box', 'box-1', {
        x: 392,
        y: 298,
        z: 0,
        width: 21,
        height: 100,
        depth: 93,
      }),
    ];
    const resources = options.resources || [];

    /** @type {InstancesEditorSettings} */
    const uiSettings = /** @type {any} */ ({
      grid: false,
      gridType: 'rectangular',
      gridWidth: 32,
      gridHeight: 32,
      gridDepth: 32,
      gridOffsetX: 0,
      gridOffsetY: 0,
      gridOffsetZ: 0,
      gridColor: 10401023,
      gridAlpha: 0.8,
      snap: !!options.snap,
      zoomFactor: 1,
      windowMask: false,
      selectedLayer: '',
      gameEditorMode: 'embedded-game',
      editorMode: '3d-editor',
    });

    /** @type {LayoutData} */
    const sceneData = {
      name: 'Main',
      mangledName: 'Main',
      title: '',
      r: 49,
      v: 208,
      b: 214,
      stopSoundsOnStartup: true,
      renderer3DWorldScale: 100,
      variables: [],
      behaviorsSharedData: [],
      usedResources: resources.map((resource) => ({ name: resource.name })),
      objectsGroups: [],
      layers: [
        {
          name: '',
          visibility: true,
          cameras: [],
          effects: [],
          ambientLightColorR: 200,
          ambientLightColorG: 200,
          ambientLightColorB: 200,
          isLightingLayer: false,
          followBaseLayerCamera: false,
          renderingType: '2d+3d',
          camera3DNearPlaneDistance: 3,
          camera3DFarPlaneDistance: 10000,
          camera3DFieldOfView: 45,
          cameraType: 'perspective',
        },
      ],
      objects,
      instances,
      uiSettings,
    };

    const projectData = gdjs.createProjectData({
      propertiesOverrides: { windowWidth: 800, windowHeight: 600 },
      resources: { resources },
      layouts: [sceneData],
    });

    const game = new gdjs.RuntimeGame(projectData, {
      initialRuntimeGameStatus: {
        isPaused: true,
        isInGameEdition: true,
        sceneName: 'Main',
        injectedExternalLayoutName: null,
        skipCreatingInstancesFromScene: false,
        eventsBasedObjectType: null,
        eventsBasedObjectVariantName: null,
        editorId: 'scene-editor',
      },
    });
    runtimeGame = game;
    game.loadFirstAssetsAndStartBackgroundLoading = async () => {
      if (resources.length > 0) {
        await /** @type {any} */ (game)._resourcesLoader.loadResources(
          resources.map((r) => r.name),
          () => {}
        );
      }
    };

    gameContainer = document.createElement('div');
    gameContainer.style.position = 'fixed';
    gameContainer.style.left = '0px';
    gameContainer.style.top = '0px';
    gameContainer.style.width = '800px';
    gameContainer.style.height = '600px';
    document.body.appendChild(gameContainer);

    await game.getRenderer().createStandardCanvas(gameContainer);
    const inGameEditor = game.getInGameEditor();
    if (!inGameEditor) throw new Error('Expected InGameEditor.');

    inGameEditor.setInstancesEditorSettings(uiSettings);
    await inGameEditor.switchToSceneOrVariant(
      'scene-editor',
      'Main',
      null,
      null,
      null,
      null
    );

    const canvas = game.getRenderer().getCanvas();
    if (!canvas) throw new Error('Expected canvas.');
    return { runtimeGame: game, inGameEditor, canvas };
  };

  /**
   * Select instances, position camera cleanly onto the target, and step until the 3D gizmo mounts.
   * @param {gdjs.InGameEditor} inGameEditor
   * @param {Array<string>} uuids
   * @param {{ centerCamera?: boolean }} [opts]
   */
  const selectAndMountGizmo = (inGameEditor, uuids, opts = {}) => {
    inGameEditor.setSelectedObjects(uuids);
    if (opts.centerCamera !== false && uuids.length > 0) {
      inGameEditor.centerViewOnLastSelectedInstance();
      const cam = inGameEditor._getEditorCamera();
      cam.orbitCameraControl.rotationAngle = 35;
      cam.orbitCameraControl.elevationAngle = 30;
      cam.orbitCameraControl.distance = Math.max(
        cam.orbitCameraControl.distance,
        3.5
      );
      cam.orbitCameraControl.step();
    }
    inGameEditor.updateAndRender();
    inGameEditor.updateAndRender();
  };

  /**
   * Project a local offset on the gizmo helper onto canvas client coordinates.
   * Matches `buildCursorRay3D` in InGameEditor.tsx.
   * @param {gdjs.InGameEditor} inGameEditor
   * @param {HTMLCanvasElement} canvas
   * @param {[number, number, number]} localOffset
   */
  const projectGizmoLocalPointToClient = (
    inGameEditor,
    canvas,
    localOffset
  ) => {
    const selectionControls3D = /** @type {any} */ (inGameEditor)
      ._selectionControls3D;
    const gizmo = selectionControls3D.transformGizmo;
    if (!gizmo) throw new Error('3D transform gizmo is not mounted.');
    gizmo.syncTransform();
    const helper = gizmo.getHelper();
    const worldPoint = new PIXI3D.Vector3(
      localOffset[0],
      localOffset[1],
      localOffset[2]
    )
      .applyQuaternion(helper.quaternion)
      .multiplyScalar(helper.scale.x)
      .add(helper.position);

    const currentScene = inGameEditor.getCurrentScene();
    if (!currentScene) throw new Error('Expected active scene.');
    const camera3D = currentScene.getLayer('').getRenderer().getCamera3D();
    if (!camera3D) throw new Error('Expected Camera3D on base layer.');

    const mat = new PIXI3D.Matrix4().compose(
      camera3D.position,
      camera3D.quaternion,
      camera3D.scale
    );
    const m = mat.elements;
    const delta = new PIXI3D.Vector3()
      .copyFrom(worldPoint)
      .subtract(camera3D.position);
    const xCam = delta.x * m[0] + delta.y * m[1] + delta.z * m[2];
    const yCam = delta.x * m[4] + delta.y * m[5] + delta.z * m[6];
    const zForward = -(delta.x * m[8] + delta.y * m[9] + delta.z * m[10]);

    const rect = canvas.getBoundingClientRect();
    const aspect = rect.width / rect.height;
    const zoom = camera3D.zoom || 1;
    let nx, ny;
    if (camera3D.mode === 'orthographic') {
      const halfW = camera3D.orthographicSize / zoom;
      const halfH = halfW / aspect;
      nx = xCam / halfW;
      ny = yCam / halfH;
    } else {
      const tanHalfY = Math.tan(gdjs.toRad(camera3D.fov) * 0.5) / zoom;
      const tanHalfX = tanHalfY * aspect;
      nx = xCam / zForward / tanHalfX;
      ny = yCam / zForward / tanHalfY;
    }

    return {
      clientX: rect.left + (nx + 1) * 0.5 * rect.width,
      clientY: rect.top + (1 - ny) * 0.5 * rect.height,
    };
  };

  /**
   * Perform a real pointer drag on a gizmo handle without triggering prior hover (unless requested).
   * @param {gdjs.InGameEditor} inGameEditor
   * @param {HTMLCanvasElement} canvas
   * @param {[number, number, number]} localHandleOffset
   * @param {{ dx?: number, dy?: number, hoverFirst?: boolean, steps?: number, holdMs?: number }} [moveOpts]
   */
  const dragGizmoHandle = (
    inGameEditor,
    canvas,
    localHandleOffset,
    moveOpts = {}
  ) => {
    const {
      dx = 45,
      dy = -25,
      hoverFirst = false,
      steps = 2,
      holdMs = 200,
    } = moveOpts;
    const start = projectGizmoLocalPointToClient(
      inGameEditor,
      canvas,
      localHandleOffset
    );

    if (hoverFirst) {
      window.dispatchEvent(
        new PointerEvent('pointermove', {
          bubbles: true,
          clientX: start.clientX,
          clientY: start.clientY,
          pointerId: 1,
        })
      );
      inGameEditor.updateAndRender();
    }

    canvas.dispatchEvent(
      new PointerEvent('pointerdown', {
        bubbles: true,
        button: 0,
        buttons: 1,
        clientX: start.clientX,
        clientY: start.clientY,
        pointerId: 1,
      })
    );

    const gizmo = /** @type {any} */ (inGameEditor)._selectionControls3D
      .transformGizmo;
    if (!gizmo) throw new Error('Expected transformGizmo after pointerdown.');
    expect(gizmo.dragging).to.be(true);
    const pickedAxis = gizmo.axis;

    for (let i = 1; i <= steps; i++) {
      const t = i / steps;
      window.dispatchEvent(
        new PointerEvent('pointermove', {
          bubbles: true,
          button: 0,
          buttons: 1,
          clientX: start.clientX + dx * t,
          clientY: start.clientY + dy * t,
          pointerId: 1,
        })
      );
      // First frame after movement starts calls `ObjectMover3D.startMove()`, which
      // ignores movements shorter than 150ms to prevent accidental misclicks.
      if (i === 1) {
        inGameEditor.updateAndRender();
        if (dateClock && holdMs > 0) {
          dateClock.tick(holdMs);
        }
      }
      inGameEditor.updateAndRender();
    }

    window.dispatchEvent(
      new PointerEvent('pointerup', {
        bubbles: true,
        button: 0,
        buttons: 0,
        clientX: start.clientX + dx,
        clientY: start.clientY + dy,
        pointerId: 1,
      })
    );
    inGameEditor.updateAndRender();
    inGameEditor.updateAndRender();
    expect(gizmo.dragging).to.be(false);
    return { pickedAxis };
  };

  /**
   * @param {gdjs.InGameEditor} inGameEditor
   * @param {string} name
   * @param {number} [index]
   * @returns {gdjs.RuntimeObject3D}
   */
  const getObject3D = (inGameEditor, name, index = 0) => {
    const scene = inGameEditor.getCurrentScene();
    if (!scene) throw new Error('Expected active scene.');
    return /** @type {gdjs.RuntimeObject3D} */ (
      scene.getInstancesOf(name)[index]
    );
  };

  /** Local handle coordinates matching TransformGizmo3D._buildGizmoMeshes. */
  /** @type {{
   *   translate: Record<'X' | 'Y' | 'Z' | 'XY' | 'XZ' | 'YZ', [number, number, number]>,
   *   scale: Record<'X' | 'Y' | 'Z' | 'XYZ', [number, number, number]>,
   *   rotate: Record<'X' | 'Y' | 'Z', [number, number, number]>,
   * }} */
  const HANDLES = {
    translate: {
      X: [0.96, 0, 0],
      Y: [0, -0.96, 0],
      Z: [0, 0, 0.96],
      XY: [0.32, -0.32, 0],
      XZ: [0.32, 0, 0.32],
      YZ: [0, -0.32, 0.32],
    },
    scale: {
      X: [0.94, 0, 0],
      Y: [0, -0.94, 0],
      Z: [0, 0, 0.94],
      XYZ: [0, 0, 0],
    },
    rotate: {
      X: [0, -0.95, 0],
      Y: [0.95, 0, 0],
      Z: [0.95, 0, 0],
    },
  };

  it('never inflates a 3D box on first translate drag via arrows or plane squares without prior hover', async () => {
    const { inGameEditor, canvas } = await createEditorScene();
    selectAndMountGizmo(inGameEditor, ['box-1']);
    const obj = getObject3D(inGameEditor, 'Box');

    // 1. First-ever drag on X arrow without prior hover.
    const xRes = dragGizmoHandle(inGameEditor, canvas, HANDLES.translate.X, {
      dx: 40,
      dy: 0,
      hoverFirst: false,
    });
    expect(xRes.pickedAxis).to.be('X');
    expect(obj.getWidth()).to.be(21);
    expect(obj.getHeight()).to.be(100);
    expect(obj.getDepth()).to.be(93);
    expect(Math.abs(obj.getX() - 392)).to.be.within(1, 200);
    expect(obj.getY()).to.be(298);
    expect(obj.getZ()).to.be(0);

    // 2. Drag on Y arrow.
    const xAfterX = obj.getX();
    const yRes = dragGizmoHandle(inGameEditor, canvas, HANDLES.translate.Y, {
      dx: 0,
      dy: -40,
      hoverFirst: false,
    });
    expect(yRes.pickedAxis).to.be('Y');
    expect(obj.getWidth()).to.be(21);
    expect(obj.getHeight()).to.be(100);
    expect(obj.getDepth()).to.be(93);
    expect(obj.getX()).to.be(xAfterX);
    expect(Math.abs(obj.getY() - 298)).to.be.within(1, 200);
    expect(obj.getZ()).to.be(0);

    // 3. Drag on Z arrow.
    const yAfterY = obj.getY();
    const zRes = dragGizmoHandle(inGameEditor, canvas, HANDLES.translate.Z, {
      dx: 0,
      dy: -40,
      hoverFirst: false,
    });
    expect(zRes.pickedAxis).to.be('Z');
    expect(obj.getWidth()).to.be(21);
    expect(obj.getHeight()).to.be(100);
    expect(obj.getDepth()).to.be(93);
    expect(obj.getX()).to.be(xAfterX);
    expect(obj.getY()).to.be(yAfterY);
    expect(obj.getZ()).to.be.greaterThan(0);
    expect(obj.getZ()).to.be.below(200);

    // 4. Drag on each plane square (XY, XZ, YZ).
    for (const plane of /** @type {const} */ (['XY', 'XZ', 'YZ'])) {
      const prev = {
        x: obj.getX(),
        y: obj.getY(),
        z: obj.getZ(),
      };
      const planeRes = dragGizmoHandle(
        inGameEditor,
        canvas,
        HANDLES.translate[plane],
        { dx: 30, dy: -25, hoverFirst: false }
      );
      expect(planeRes.pickedAxis).to.be(plane);
      expect(obj.getWidth()).to.be(21);
      expect(obj.getHeight()).to.be(100);
      expect(obj.getDepth()).to.be(93);
      if (plane === 'XY') expect(obj.getZ()).to.be(prev.z);
      if (plane === 'XZ') expect(obj.getY()).to.be(prev.y);
      if (plane === 'YZ') expect(obj.getX()).to.be(prev.x);
    }
  });

  it('never inflates a real Model3D (.glb) on first translate drag via arrow or plane square', async () => {
    const { inGameEditor, canvas } = await createEditorScene({
      resources: [
        {
          kind: 'model3D',
          name: 'ramp.glb',
          file: 'base/GDJS/tests/tests-utils/assets/ramp.glb',
          metadata: '',
          userAdded: false,
        },
      ],
      objects: [makeModelData('New3DModel', 21, 100, 93, 'ramp.glb')],
      instances: [
        makeInstanceData('New3DModel', 'model-1', {
          x: 392,
          y: 298,
          z: 0,
          width: 21,
          height: 100,
          depth: 93,
        }),
      ],
    });
    selectAndMountGizmo(inGameEditor, ['model-1']);
    const obj = getObject3D(inGameEditor, 'New3DModel');

    const arrowRes = dragGizmoHandle(inGameEditor, canvas, HANDLES.translate.X, {
      dx: 35,
      dy: 0,
      hoverFirst: false,
    });
    expect(arrowRes.pickedAxis).to.be('X');
    expect(obj.getWidth()).to.be(21);
    expect(obj.getHeight()).to.be(100);
    expect(obj.getDepth()).to.be(93);
    expect(Math.abs(obj.getX() - 392)).to.be.within(1, 200);

    const planeRes = dragGizmoHandle(
      inGameEditor,
      canvas,
      HANDLES.translate.XY,
      { dx: -25, dy: -25, hoverFirst: false }
    );
    expect(planeRes.pickedAxis).to.be('XY');
    expect(obj.getWidth()).to.be(21);
    expect(obj.getHeight()).to.be(100);
    expect(obj.getDepth()).to.be(93);
  });

  it('handles consecutive drags, external property edits, and mode switches cleanly', async () => {
    const { inGameEditor, canvas } = await createEditorScene();
    selectAndMountGizmo(inGameEditor, ['box-1']);
    const obj = getObject3D(inGameEditor, 'Box');

    // Translate X.
    dragGizmoHandle(inGameEditor, canvas, HANDLES.translate.X, {
      dx: 30,
      dy: 0,
      hoverFirst: false,
    });
    expect(obj.getWidth()).to.be(21);

    // Simulate external Properties panel modification while gizmo is attached.
    obj.setX(120);
    obj.setWidth(40);
    inGameEditor.updateAndRender();
    inGameEditor.updateAndRender();

    // Drag translate again right after external edit: no jump, no inflation.
    dragGizmoHandle(inGameEditor, canvas, HANDLES.translate.X, {
      dx: 30,
      dy: 0,
      hoverFirst: false,
    });
    expect(obj.getWidth()).to.be(40);
    expect(obj.getHeight()).to.be(100);
    expect(obj.getDepth()).to.be(93);
    expect(Math.abs(obj.getX() - 120)).to.be.within(1, 200);

    // Switch to scale mode -> scale smoothly on X without exploding, position preserved.
    const posBeforeScale = { x: obj.getX(), y: obj.getY(), z: obj.getZ() };
    /** @type {any} */ (inGameEditor)._selectionControls3D.setTransformControlsMode(
      'scale'
    );
    inGameEditor.updateAndRender();
    inGameEditor.updateAndRender();
    const scaleXRes = dragGizmoHandle(inGameEditor, canvas, HANDLES.scale.X, {
      dx: 50,
      dy: 0,
      hoverFirst: false,
    });
    expect(scaleXRes.pickedAxis).to.be('X');
    expect(obj.getX()).to.be(posBeforeScale.x);
    expect(obj.getY()).to.be(posBeforeScale.y);
    expect(obj.getZ()).to.be(posBeforeScale.z);
    expect(obj.getWidth()).to.be.greaterThan(40);
    expect(obj.getWidth()).to.be.below(200);
    expect(obj.getHeight()).to.be(100);
    expect(obj.getDepth()).to.be(93);

    // Switch to scale XYZ (center box) -> all axes scale cleanly.
    const wBeforeUniform = obj.getWidth();
    const scaleXYZRes = dragGizmoHandle(
      inGameEditor,
      canvas,
      HANDLES.scale.XYZ,
      { dx: 25, dy: -15, hoverFirst: false }
    );
    expect(scaleXYZRes.pickedAxis).to.be('XYZ');
    expect(obj.getWidth()).to.be.above(wBeforeUniform);
    expect(obj.getHeight()).to.be.above(100);
    expect(obj.getDepth()).to.be.above(93);
    expect(obj.getWidth()).to.be.below(wBeforeUniform * 5);

    // Scale Y and Z individually as well.
    const hBeforeScaleY = obj.getHeight();
    const scaleYRes = dragGizmoHandle(inGameEditor, canvas, HANDLES.scale.Y, {
      dx: 0,
      dy: -40,
      hoverFirst: false,
    });
    expect(scaleYRes.pickedAxis).to.be('Y');
    expect(obj.getHeight()).to.not.be(hBeforeScaleY);

    const dBeforeScaleZ = obj.getDepth();
    const scaleZRes = dragGizmoHandle(inGameEditor, canvas, HANDLES.scale.Z, {
      dx: 0,
      dy: -40,
      hoverFirst: false,
    });
    expect(scaleZRes.pickedAxis).to.be('Z');
    expect(obj.getDepth()).to.be.above(dBeforeScaleZ);

    // Extreme inward drag on scale X clamps to positive finite dimensions.
    dragGizmoHandle(inGameEditor, canvas, HANDLES.scale.X, {
      dx: -400,
      dy: 200,
      hoverFirst: false,
    });
    expect(obj.getWidth()).to.be.greaterThan(0);
    expect(Number.isFinite(obj.getWidth())).to.be(true);

    // Switch to rotate mode -> rotates cleanly with zero size change.
    const dimsBeforeRotate = {
      w: obj.getWidth(),
      h: obj.getHeight(),
      d: obj.getDepth(),
    };
    /** @type {any} */ (inGameEditor)._selectionControls3D.setTransformControlsMode(
      'rotate'
    );
    inGameEditor.updateAndRender();
    inGameEditor.updateAndRender();
    dragGizmoHandle(inGameEditor, canvas, [0, -0.95, 0], {
      dx: 40,
      dy: 20,
      hoverFirst: false,
    });
    expect(obj.getWidth()).to.be(dimsBeforeRotate.w);
    expect(obj.getHeight()).to.be(dimsBeforeRotate.h);
    expect(obj.getDepth()).to.be(dimsBeforeRotate.d);

    // Switch back to translate -> dimensions stay preserved during translate.
    /** @type {any} */ (inGameEditor)._selectionControls3D.setTransformControlsMode(
      'translate'
    );
    inGameEditor.updateAndRender();
    inGameEditor.updateAndRender();
    dragGizmoHandle(inGameEditor, canvas, HANDLES.translate.Z, {
      dx: 0,
      dy: -35,
      hoverFirst: false,
    });
    expect(obj.getWidth()).to.be(dimsBeforeRotate.w);
    expect(obj.getHeight()).to.be(dimsBeforeRotate.h);
    expect(obj.getDepth()).to.be(dimsBeforeRotate.d);
  });

  it('supports grid snapping, multi-selection (including 2D Sprite + 3D object), and lock/reselect edge cases', async () => {
    const { inGameEditor, canvas } = await createEditorScene({
      resources: [
        {
          kind: 'image',
          name: 'white-16x16',
          file: 'base/GDJS/tests/tests-utils/assets/white-16x16.jpg',
          metadata: '',
          userAdded: false,
        },
      ],
      objects: [
        makeBoxData('Box', 21, 100, 93),
        makeSpriteData('_2d_sprite_object'),
      ],
      instances: [
        makeInstanceData('Box', 'box-1', {
          x: 392,
          y: 298,
          z: 0,
          width: 21,
          height: 100,
          depth: 93,
        }),
        makeInstanceData('Box', 'box-2', {
          x: 500,
          y: 298,
          z: 0,
          width: 64,
          height: 64,
          depth: 64,
        }),
        makeInstanceData('_2d_sprite_object', 'sprite-1', {
          x: 798,
          y: 159,
          width: 240,
          height: 213,
          depth: 1,
        }),
      ],
      snap: true,
    });

    const box1 = getObject3D(inGameEditor, 'Box', 0);
    const box2 = getObject3D(inGameEditor, 'Box', 1);
    const scene = inGameEditor.getCurrentScene();
    if (!scene) throw new Error('Expected active scene.');
    const sprite = scene.getInstancesOf('_2d_sprite_object')[0];

    // Multi-selection of two 3D boxes + 2D sprite with snapping on (grid 32).
    selectAndMountGizmo(inGameEditor, ['sprite-1', 'box-2', 'box-1']);
    dragGizmoHandle(inGameEditor, canvas, HANDLES.translate.X, {
      dx: 60,
      dy: 0,
      hoverFirst: false,
    });
    expect(box1.getWidth()).to.be(21);
    expect(box1.getHeight()).to.be(100);
    expect(box1.getDepth()).to.be(93);
    expect(box2.getWidth()).to.be(64);
    expect(box2.getHeight()).to.be(64);
    expect(box2.getDepth()).to.be(64);
    expect(box1.getX() % 32).to.be(0);
    expect(sprite.getWidth()).to.be(240);

    // Deselect & lock/unlock edge case.
    inGameEditor.setSelectedObjects([]);
    inGameEditor.updateAndRender();
    expect(/** @type {any} */ (inGameEditor)._selectionControls3D.isShown()).to.be(
      false
    );

    const box1Data = /** @type {any} */ (inGameEditor)._getInstanceData('box-1');
    if (!box1Data) throw new Error('Expected instance data for box-1.');
    box1Data.locked = true;
    inGameEditor.setSelectedObjects(['box-1']);
    inGameEditor.updateAndRender();
    inGameEditor.updateAndRender();
    expect(/** @type {any} */ (inGameEditor)._selectionControls3D.isShown()).to.be(
      false
    );

    box1Data.locked = false;
    selectAndMountGizmo(inGameEditor, ['box-1']);
    expect(/** @type {any} */ (inGameEditor)._selectionControls3D.isShown()).to.be(
      true
    );
    const prevX = box1.getX();
    dragGizmoHandle(inGameEditor, canvas, HANDLES.translate.X, {
      dx: 55,
      dy: 0,
      hoverFirst: false,
    });
    expect(box1.getX()).to.not.be(prevX);
    expect(box1.getWidth()).to.be(21);
    expect(box1.getHeight()).to.be(100);
    expect(box1.getDepth()).to.be(93);
  });

  it('ignores sub-150ms accidental micro-clicks on the 3D gizmo without moving or resizing', async () => {
    const { inGameEditor, canvas } = await createEditorScene();
    selectAndMountGizmo(inGameEditor, ['box-1']);
    const obj = getObject3D(inGameEditor, 'Box');

    dragGizmoHandle(inGameEditor, canvas, HANDLES.translate.X, {
      dx: 40,
      dy: 0,
      hoverFirst: false,
      holdMs: 50,
    });
    expect(obj.getX()).to.be(392);
    expect(obj.getY()).to.be(298);
    expect(obj.getZ()).to.be(0);
    expect(obj.getWidth()).to.be(21);
    expect(obj.getHeight()).to.be(100);
    expect(obj.getDepth()).to.be(93);
  });
});
