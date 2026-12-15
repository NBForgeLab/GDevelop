// @ts-check

describe('gdjs.scene3d.camera', () => {
  it('SceneCamera separates spatial Z actions from optical zoom', () => {
    const scene = new gdjs.RuntimeScene(gdjs.getPixiRuntimeGame());
    scene.addLayer({
      name: '',
      renderingType: '3d',
      visibility: true,
      effects: [],
      cameras: [],
      ambientLightColorR: 0,
      ambientLightColorG: 0,
      ambientLightColorB: 0,
      isLightingLayer: false,
      followBaseLayerCamera: false,
    });
    const layer = scene.getLayer('');
    layer.setCameraZoom(1.5);
    gdjs.scene3d.camera.setCameraZ(scene, 120, '', 0);
    expect(layer.getCameraZoom()).to.be(1.5);
    layer.setCameraZoom(3);
    expect(gdjs.scene3d.camera.getCameraZ(scene, '', 0)).to.be(120);
    scene.unloadScene();
  });

  it('uses the depth of a camera target with a read-only Z coordinate', () => {
    const runtimeGame = gdjs.getPixiRuntimeGame();
    const runtimeScene = new gdjs.RuntimeScene(runtimeGame);
    runtimeScene.addLayer({
      name: '',
      renderingType: '3d',
      visibility: true,
      effects: [],
      cameras: [],
      ambientLightColorR: 0,
      ambientLightColorG: 0,
      ambientLightColorB: 0,
      isLightingLayer: false,
      followBaseLayerCamera: true,
    });
    const object = new gdjs.TestRuntimeObject(runtimeScene, {
      name: 'CameraTarget',
      type: '',
      behaviors: [],
      variables: [],
      effects: [],
    });
    object.getCenterXInScene = () => 200;
    object.getCenterYInScene = () => 300;
    Object.assign(object, { getZ: () => 500 });

    const layer = runtimeScene.getLayer('');
    const camera = layer.getRenderer().getCamera3D();
    if (!camera) throw new Error('Expected a 3D camera');

    gdjs.scene3d.camera.turnCameraTowardObject(
      runtimeScene,
      object,
      '',
      0,
      true
    );

    const cameraZ = layer.getCameraZ(
      camera.mode === 'orthographic' ? null : camera.fov
    );
    const expectedDx = 200 - layer.getCameraX();
    const expectedDy = 300 - layer.getCameraY();
    const expectedDz = 500 - cameraZ;
    const expectedLen = Math.hypot(expectedDx, expectedDy, expectedDz);
    const dot =
      (layer.getCameraForwardX() * expectedDx +
        layer.getCameraForwardY() * expectedDy +
        layer.getCameraForwardZ() * expectedDz) /
      expectedLen;
    expect(dot).to.be.above(0.9999);
  });
});

describe('Scene camera director', () => {
  const camera = gdjs.scene3d.director;
  /** @type {gdjs.RuntimeScene} */
  let scene;
  beforeEach(() => {
    scene = new gdjs.RuntimeScene(gdjs.getPixiRuntimeGame());
    scene.addLayer({
      name: '',
      renderingType: '3d',
      visibility: true,
      effects: [],
      cameras: [],
      ambientLightColorR: 0,
      ambientLightColorG: 0,
      ambientLightColorB: 0,
      isLightingLayer: false,
      followBaseLayerCamera: false,
    });
    const main = {
      persistentUuid: 'a',
      name: 'Main',
      x: 0,
      y: 0,
      z: 600,
      rotationX: 0,
      rotationY: 0,
      rotationZ: 359,
      orthographic: false,
      fieldOfView: 60,
      nearPlane: 1,
      farPlane: 5000,
    };
    scene.updateSceneRenderingData(
      /** @type {LayoutData} */ ({
        sceneCameras: [
          main,
          {
            ...main,
            persistentUuid: 'b',
            name: 'Map',
            x: 100,
            rotationZ: 1,
            orthographic: true,
          },
        ],
        activeSceneCameraId: 'a',
      })
    );
  });
  afterEach(() => scene.unloadScene());
  for (const hz of [30, 60, 144])
    it('takes the short arc and finishes once at ' + hz + ' Hz', () => {
      let count = 0;
      for (let i = 1; i <= hz * 2; i++) {
        camera.blend(scene, 'b', 1, 'linear');
        camera.step(scene, 1 / hz);
        if (camera.finished(scene, 'b')) count++;
        if (i === hz / 2) {
          expect(scene.getLayer('').getCameraX()).to.be.within(
            50 - 1e-5,
            50 + 1e-5
          );
          expect(scene.getLayer('').getCameraRotation()).to.be.within(
            0 - 1e-4,
            0 + 1e-4
          );
          expect(scene.getRenderer().getSceneView3D()?.view.camera.mode).to.be(
            'perspective'
          );
        }
      }
      expect(count).to.be(1);
      expect(scene.getActiveSceneCameraId()).to.be('b');
      expect(scene.getRenderer().getSceneView3D()?.view.camera.mode).to.be(
        'orthographic'
      );
    });
  it('preserves inactive edits, handles interruption, pause and instant cuts', () => {
    camera.position(scene, 'name:Map', 200, 30, 90);
    camera.blend(scene, 'b', 2, 'linear');
    camera.step(scene, 0.5);
    camera.blend(scene, 'a', 1, 'linear');
    camera.step(scene, 0);
    expect(scene.getLayer('').getCameraX()).to.be.within(50 - 1e-5, 50 + 1e-5);
    camera.step(scene, 0.5);
    expect(scene.getLayer('').getCameraX()).to.be.within(25 - 1e-5, 25 + 1e-5);
    camera.blend(scene, 'b', 0, 'linear');
    expect(scene.getLayer('').getCameraX()).to.be(200);
    expect(camera.finished(scene, 'b')).to.be(true);
    camera.step(scene, 1);
    expect(camera.finished(scene, 'b')).to.be(false);
  });

  it('samples a moving destination and keeps camera state local by default', () => {
    camera.blend(scene, 'b', 1, 'linear');
    camera.step(scene, 0.25);
    camera.position(scene, 'b', 400, 0, 600);
    camera.step(scene, 0.25);
    expect(camera.x(scene)).to.be(200);
    const data = scene.getNetworkSyncData({});
    expect(data?.layers).to.be(undefined);
    expect(JSON.stringify(data) || '').not.to.contain('cameraStates');
    camera.cut(scene, 'a');
    expect(camera.x(scene)).to.be(0);
    expect(camera.transitioning(scene, 'b')).to.be(false);
    camera.step(scene, 1);
    expect(camera.finished(scene, 'b')).to.be(false);
  });
  it('handles parents, local offsets, manual channels and removed objects', () => {
    const target = new gdjs.TestRuntimeObject(scene, {
      name: 'Tracked',
      type: '',
      behaviors: [],
      variables: [],
      effects: [],
    });
    scene.getObjects('Tracked').push(target);
    const root = scene.getRenderer().getSceneView3D()?.root;
    const parent = new PIXI3D.Container3D(),
      node = new PIXI3D.Container3D();
    root?.addChild(parent);
    parent.addChild(node);
    parent.position.set(10, 20, 0);
    node.position.set(5, 0, 0);
    gdjs.Pixi3DTools.setNodeRotationZYX(parent, 0, 0, Math.PI / 2);
    Object.assign(target, { get3DRendererObject: () => node });
    expect(camera.inside(scene, 'a', target)).to.be(true);
    camera.attach(scene, 'a', target, 20, 0, 50);
    camera.aimAtObject(scene, 'a', target);
    camera.step(scene, 0.1);
    expect(camera.x(scene)).to.be.within(9.99, 10.01);
    expect(camera.y(scene)).to.be.within(44.99, 45.01);
    camera.position(scene, 'a', 0, 0, 200);
    parent.position.x = 2500;
    camera.step(scene, 0.1);
    expect(camera.x(scene)).to.be(0);
    expect(camera.rotationZ(scene)).to.be.within(90, 91);
    camera.rotation(scene, 'a', 0, 0, 0);
    expect(camera.inside(scene, 'a', target)).to.be(false);
    camera.follow(scene, 'a', target, 0, 0, 100);
    camera.step(scene, 0.1);
    expect(camera.x(scene)).to.be.within(2499, 2501);
    scene.getLayer('').setCameraX(42);
    camera.step(scene, 0.1);
    expect(camera.x(scene)).to.be(42);
    camera.follow(scene, 'a', target, 0, 0, 100);
    camera.step(scene, 0.1);
    scene.getObjects('Tracked').splice(0);
    parent.position.x = 600;
    camera.step(scene, 0.1);
    expect(camera.x(scene)).to.be.within(2499, 2501);
    expect(camera.rotationZ(scene)).to.be(0);
    parent.destroy({ children: true });
  });
});
