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
   * Add a mesh spanning x in [2, 4], y in [2, 4], z in [10, 20] into the
   * object renderer's rotated node.
   * @param {gdjs.Model3DRuntimeObject} object
   */
  const attachOffOriginMesh = (object) => {
    const renderer = /** @type {any} */ (object._renderer);
    renderer._rotatedNode.removeChildren();
    const geometry = new PIXI3D.CubeGeometry({ width: 2, height: 2, depth: 10 });
    const mesh = new PIXI3D.Mesh3D({
      geometry,
      material: new PIXI3D.FlatMaterial(),
    });
    mesh.position.set(3, 3, 15);
    renderer._rotatedNode.addChild(mesh);
    return {
      stretchedNode: /** @type {PIXI3D.Container3D} */ (renderer._stretchedNode),
      rotatedNode: /** @type {PIXI3D.Container3D} */ (renderer._rotatedNode),
    };
  };

  it('expands bounding box to include origin only on model-origin axes', () => {
    const object = createModel3DObject('ModelOrigin', 'ObjectCenter');
    // Partial model origin (like CenteredOnZ: X and Y use model origin, Z is fixed at 0.5).
    object._originPoint = [null, null, 0.5];

    const { stretchedNode, rotatedNode } = attachOffOriginMesh(object);
    const boundingBox = object._renderer.stretchModelIntoUnitaryCube(0, 0, 0);

    expect(boundingBox.min.x).to.be(0);
    expect(boundingBox.min.y).to.be(0);
    expect(boundingBox.min.z).to.be(10);
    expect(boundingBox.max.x).to.be(4);
    expect(boundingBox.max.y).to.be(4);
    expect(boundingBox.max.z).to.be(20);
    expect(Number.isFinite(stretchedNode.scale.x)).to.be(true);
    expect(Number.isFinite(stretchedNode.scale.y)).to.be(true);
    expect(Number.isFinite(stretchedNode.scale.z)).to.be(true);
    expect(Number.isFinite(rotatedNode.position.z)).to.be(true);
  });

  it('expands all three axes to include origin when originLocation is ModelOrigin', () => {
    const object = createModel3DObject('ModelOrigin', 'ModelOrigin');
    attachOffOriginMesh(object);
    const boundingBox = object._renderer.stretchModelIntoUnitaryCube(0, 0, 0);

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

    const renderer = /** @type {any} */ (object._renderer);
    renderer._rotatedNode.removeChildren();
    const stretchedNode = /** @type {PIXI3D.Container3D} */ (
      renderer._stretchedNode
    );
    const rotatedNode = /** @type {PIXI3D.Container3D} */ (
      renderer._rotatedNode
    );
    const boundingBox = object._renderer.stretchModelIntoUnitaryCube(0, 0, 0);

    expect(boundingBox.min.x).to.be(0);
    expect(boundingBox.min.y).to.be(0);
    expect(boundingBox.min.z).to.be(0);
    expect(boundingBox.max.x).to.be(0);
    expect(boundingBox.max.y).to.be(0);
    expect(boundingBox.max.z).to.be(0);
    expect(Number.isNaN(stretchedNode.scale.x)).to.be(false);
    expect(Number.isNaN(stretchedNode.scale.y)).to.be(false);
    expect(Number.isNaN(stretchedNode.scale.z)).to.be(false);
    expect(Number.isNaN(rotatedNode.position.x)).to.be(false);
    expect(Number.isNaN(rotatedNode.position.y)).to.be(false);
    expect(Number.isNaN(rotatedNode.position.z)).to.be(false);
  });

  it('keeps an empty model group finite when the origin is fixed', () => {
    const object = createModel3DObject('ObjectCenter', 'ObjectCenter');
    const renderer = /** @type {any} */ (object._renderer);
    renderer._rotatedNode.removeChildren();
    const rotatedNode = /** @type {PIXI3D.Container3D} */ (
      renderer._rotatedNode
    );

    const boundingBox = object._renderer.stretchModelIntoUnitaryCube(0, 0, 0);

    expect([boundingBox.min.x, boundingBox.min.y, boundingBox.min.z]).to.eql([
      0, 0, 0,
    ]);
    expect([boundingBox.max.x, boundingBox.max.y, boundingBox.max.z]).to.eql([
      0, 0, 0,
    ]);
    expect(
      [
        rotatedNode.position.x,
        rotatedNode.position.y,
        rotatedNode.position.z,
      ].every(Number.isFinite)
    ).to.be(true);
  });
});
