describe('gdjs.raycast3d', function () {
  const ray = gdjs.raycast3d;
  let game;
  let scene;

  beforeEach(() => {
    game = gdjs.getPixiRuntimeGame({
      propertiesOverrides: { adaptGameResolutionAtRuntime: false },
    });
    scene = new gdjs.RuntimeScene(game);
    scene.setRenderer3DWorldScale(64);
    for (const name of ['', 'Other']) {
      scene.addLayer({
        name,
        renderingType: '3d',
        visibility: true,
        cameras: [],
        effects: [],
        cameraType: 'perspective',
        camera3DFieldOfView: 45,
        camera3DNearPlaneDistance: 1,
        camera3DFarPlaneDistance: 5000,
      });
    }
  });

  afterEach(() => {
    scene.getRenderer().onSceneUnloaded();
    game.dispose(true);
  });

  // Keep the event selection small, but use the real scene, view, transforms
  // and geometry. The nested mesh also exercises custom object picking.
  const box = (z, layer = '') => {
    const root = new PIXI3D.Container3D();
    root.position.set(400, 300, z);
    root.scale.set(-64, 128, 64);
    root.addChild(
      new PIXI3D.Mesh3D({
        geometry: new PIXI3D.CubeGeometry({ width: 1, height: 1, depth: 1 }),
      })
    );
    scene.getLayer(layer).getRenderer().add3DRendererObject(root);
    return {
      isHidden: () => false,
      get3DRendererObject: () => root,
      getLayer: () => layer,
    };
  };

  it('casts through the displayed viewport during a pending resolution change', () => {
    const lists = { items: { Target: [box(0)] } };
    expect(ray.fromCameraCenter(scene, lists, 2000)).to.be(true);
    game.setGameResolutionSize(1600, 1200);
    expect(scene.getViewportWidth()).to.be(800);
    expect(game.getGameResolutionWidth()).to.be(1600);
    expect(ray.fromCameraPoint(scene, lists, 0.5, 0.5, 2000)).to.be(true);
    scene.onGameResolutionResized();
    expect(ray.fromCameraCenter(scene, lists, 2000)).to.be(true);
    expect(ray.intersectionZ(scene)).to.be(32);
  });

  it('agrees with cursor coordinates away from the screen center', () => {
    const target = box(0);
    target.get3DRendererObject().position.set(600, 150, 0);
    const lists = { items: { Target: [target] } };
    expect(ray.fromCameraCenter(scene, lists, 2000)).to.be(false);
    expect(ray.fromCameraPoint(scene, lists, 0.75, 0.25, 2000)).to.be(true);
    const x = ray.intersectionX(scene);
    const y = ray.intersectionY(scene);
    game.getInputManager().onMouseMove(600, 150);
    expect(ray.fromCameraCursor(scene, lists, 2000)).to.be(true);
    expect(ray.intersectionX(scene)).to.be(x);
    expect(ray.intersectionY(scene)).to.be(y);
  });

  it('filters a single picked list without replacing it or selecting hidden instances', () => {
    const hidden = box(192);
    hidden.isHidden = () => true;
    const first = box(128);
    const targets = [box(0), hidden, first, box(128)];
    const lists = { items: { Target: targets } };
    expect(ray.withAngle(scene, lists, 400, 300, 320, 0, -90, 400)).to.be(true);
    expect(lists.items.Target).to.be(targets);
    expect(targets.length).to.be(1);
    expect(targets[0]).to.be(first);
    expect(ray.distance(scene)).to.be(160);
  });

  it('picks the nearest visible root across layers and includes the endpoint', () => {
    const near = box(128, 'Other');
    const far = box(0);
    const lists = { items: { Far: [far], Near: [near] } };
    expect(
      ray.betweenPositions(scene, lists, 400, 300, 320, 400, 300, 160)
    ).to.be(true);
    expect(lists.items.Far.length).to.be(0);
    expect(lists.items.Near[0]).to.be(near);
    expect(ray.distance(scene)).to.be(160);
    expect(ray.normalZ(scene)).to.be(1);
    scene.getLayer('Other').show(false);
    lists.items.Far.push(far);
    expect(ray.fromCameraCenter(scene, lists, 2000)).to.be(true);
    expect(lists.items.Near.length).to.be(0);
    expect(ray.intersectionZ(scene)).to.be(32);
  });

  it('uses scene axes, ignores invalid rays and keeps the last hit per scene', () => {
    const target = box(0);
    const lists = { items: { Target: [target] } };
    expect(ray.withAngle(scene, lists, 400, 100, 0, 90, 0, 150)).to.be(true);
    expect(ray.normalY(scene)).to.be(-1);
    expect(ray.intersectionY(scene)).to.be(236);
    for (const max of [135, 0, -1, NaN, Infinity]) {
      expect(ray.withAngle(scene, lists, 400, 100, 0, 90, 0, max)).to.be(false);
    }
    expect(ray.betweenPositions(scene, lists, 0, 0, 0, 0, 0, 0)).to.be(false);
    expect(ray.fromCameraPoint(scene, lists, NaN, 0, 100)).to.be(false);
    expect(lists.items.Target[0]).to.be(target);
    expect(ray.distance(scene)).to.be(136);
    const other = new gdjs.RuntimeScene(game);
    expect(ray.distance(other)).to.be(0);
    other.getRenderer().onSceneUnloaded();
  });

  it('requires a view only for camera rays', () => {
    const mesh = new PIXI3D.Mesh3D({ geometry: new PIXI3D.CubeGeometry() });
    const target = {
      isHidden: () => false,
      getLayer: () => '',
      get3DRendererObject: () => mesh,
    };
    const lists = { items: { Target: [target] } };
    const noView = new gdjs.RuntimeScene(game);
    noView.addLayer({
      name: '',
      renderingType: '2d',
      visibility: true,
      effects: [],
      cameras: [],
    });
    expect(ray.fromCameraCenter(noView, lists, 1000)).to.be(false);
    expect(ray.betweenPositions(noView, lists, 0, 0, 500, 0, 0, 0)).to.be(true);
    noView.getRenderer().onSceneUnloaded();
  });
});
