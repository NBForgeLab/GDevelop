// @ts-check

describe('gdjs.Model3DRuntimeObject', () => {
  /**
   * @param {'ModelOrigin' | 'ObjectCenter' | 'BottomCenterZ' | 'BottomCenterY' | 'TopLeft'} originLocation
   * @param {'ModelOrigin' | 'ObjectCenter' | 'CenteredOnZ' | 'BottomCenterZ' | 'BottomCenterY'} centerLocation
   */
  const createModel3DObject = (originLocation, centerLocation) => {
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

    const object = new gdjs.Model3DRuntimeObject(runtimeScene, {
      name: 'MyModel3D',
      type: 'Scene3D::Model3DObject',
      variables: [],
      behaviors: [],
      effects: [],
      content: {
        width: 100,
        height: 100,
        depth: 100,
        modelResourceName: '',
        rotationX: 0,
        rotationY: 0,
        rotationZ: 0,
        keepAspectRatio: false,
        materialType: 'Basic',
        originLocation,
        centerLocation,
        animations: [],
        crossfadeDuration: 0,
        isCastingShadow: false,
        isReceivingShadow: false,
      },
    });
    return object;
  };

  /**
   * Build a mesh spanning x in [2, 4], y in [2, 4], z in [10, 20].
   */
  const createOffOriginMeshGroup = () => {
    const group = new THREE.Group();
    const geometry = new THREE.BoxGeometry(2, 2, 10);
    geometry.translate(3, 3, 15);
    group.add(new THREE.Mesh(geometry, new THREE.MeshBasicMaterial()));
    return group;
  };

  it('expands bounding box to include origin only on model-origin axes', () => {
    const object = createModel3DObject('ModelOrigin', 'ObjectCenter');
    // Partial model origin (like CenteredOnZ: X and Y use model origin, Z is fixed at 0.5).
    object._originPoint = [null, null, 0.5];

    const threeObject = createOffOriginMeshGroup();
    const boundingBox = object._renderer.stretchModelIntoUnitaryCube(
      threeObject,
      0,
      0,
      0
    );

    expect(boundingBox.min.x).to.be(0);
    expect(boundingBox.min.y).to.be(0);
    expect(boundingBox.min.z).to.be(10);
    expect(boundingBox.max.x).to.be(4);
    expect(boundingBox.max.y).to.be(4);
    expect(boundingBox.max.z).to.be(20);
    expect(Number.isFinite(threeObject.scale.x)).to.be(true);
    expect(Number.isFinite(threeObject.scale.y)).to.be(true);
    expect(Number.isFinite(threeObject.scale.z)).to.be(true);
    expect(Number.isFinite(threeObject.position.z)).to.be(true);
  });

  it('expands all three axes to include origin when originLocation is ModelOrigin', () => {
    const object = createModel3DObject('ModelOrigin', 'ModelOrigin');
    const threeObject = createOffOriginMeshGroup();
    const boundingBox = object._renderer.stretchModelIntoUnitaryCube(
      threeObject,
      0,
      0,
      0
    );

    expect(boundingBox.min.x).to.be(0);
    expect(boundingBox.min.y).to.be(0);
    expect(boundingBox.min.z).to.be(0);
    expect(boundingBox.max.x).to.be(4);
    expect(boundingBox.max.y).to.be(4);
    expect(boundingBox.max.z).to.be(20);
  });

  it('does not produce NaN for an empty model group with partial model origin', () => {
    const object = createModel3DObject('ModelOrigin', 'ObjectCenter');
    object._originPoint = [null, null, 0.5];

    const emptyGroup = new THREE.Group();
    const boundingBox = object._renderer.stretchModelIntoUnitaryCube(
      emptyGroup,
      0,
      0,
      0
    );

    expect(boundingBox.min.x).to.be(0);
    expect(boundingBox.min.y).to.be(0);
    expect(boundingBox.min.z).to.be(0);
    expect(boundingBox.max.x).to.be(0);
    expect(boundingBox.max.y).to.be(0);
    expect(boundingBox.max.z).to.be(0);
    expect(Number.isNaN(emptyGroup.scale.x)).to.be(false);
    expect(Number.isNaN(emptyGroup.scale.y)).to.be(false);
    expect(Number.isNaN(emptyGroup.scale.z)).to.be(false);
    expect(Number.isNaN(emptyGroup.position.x)).to.be(false);
    expect(Number.isNaN(emptyGroup.position.y)).to.be(false);
    expect(Number.isNaN(emptyGroup.position.z)).to.be(false);
  });

  it('keeps an empty model group finite when the origin is fixed', () => {
    const object = createModel3DObject('ObjectCenter', 'ObjectCenter');
    const emptyGroup = new THREE.Group();

    const boundingBox = object._renderer.stretchModelIntoUnitaryCube(
      emptyGroup,
      0,
      0,
      0
    );

    expect(boundingBox.min.toArray()).to.eql([0, 0, 0]);
    expect(boundingBox.max.toArray()).to.eql([0, 0, 0]);
    expect(emptyGroup.position.toArray().every(Number.isFinite)).to.be(true);
  });
});
