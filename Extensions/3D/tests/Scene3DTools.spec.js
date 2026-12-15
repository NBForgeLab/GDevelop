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
