// @ts-check

describe('gdjs.scene3d.camera', () => {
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

    const camera = runtimeScene.getLayer('').getRenderer().getThreeCamera();
    if (!camera) throw new Error('Expected a 3D camera');
    const lookAt = sinon.spy(camera, 'lookAt');

    gdjs.scene3d.camera.turnCameraTowardObject(
      runtimeScene,
      object,
      '',
      0,
      true
    );

    expect(lookAt.firstCall.args).to.eql([2, -3, 5]);
  });
});
