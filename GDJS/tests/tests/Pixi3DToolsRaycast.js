describe('gdjs.Pixi3DTools.raycast', function () {
  const tools = gdjs.Pixi3DTools;
  const downward = (x = 0, y = 0) =>
    new PIXI3D.Ray(new PIXI3D.Vector3(x, y, 5), new PIXI3D.Vector3(0, 0, -1));
  const triangle = () => new Float32Array([-1, -1, 0, 1, -1, 0, 0, 1, 0]);

  it('matches sorted hits for mirrored children, keeps ties stable and respects range', () => {
    const root = new PIXI3D.Container3D();
    root.scale.set(-2, 3, 0.5);
    const geometry = new PIXI3D.CubeGeometry();
    for (const z of [-5, 2, 2]) {
      const mesh = new PIXI3D.Mesh3D({ geometry });
      mesh.position.z = z;
      root.addChild(mesh);
    }
    const ray = downward(0.1);
    const hits = tools.raycastMeshes(ray, [root]);
    expect(hits.length).to.be(6);
    expect(hits[0].object).to.be(root.children[1]);
    expect(hits[0].normal.z).to.be(1);
    expect(tools.raycastMeshes(ray, [root], false).length).to.be(0);
    const nearest = tools.raycastClosestMesh(ray, root, hits[0].distance);
    expect(nearest.object).to.be(hits[0].object);
    expect(nearest.distance).to.be(hits[0].distance);
    expect(nearest.triangleIndex).to.be(hits[0].triangleIndex);
    expect(tools.raycastClosestMesh(ray, root, hits[0].distance - 0.01)).to.be(
      null
    );
  });

  it('reads interleaved triangle strips, including their second triangle', () => {
    const geometry = new PIXI3D.Geometry3D({
      topology: 'triangle-strip',
      positions: new Float32Array([-1, -1, 0, 1, -1, 0, -1, 1, 0, 1, 1, 0]),
      uvs: new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]),
      interleave: true,
    });
    const mesh = new PIXI3D.Mesh3D({ geometry });
    const hit = tools.raycastMeshes(downward(0.5, 0.5), [mesh])[0];
    expect(hit.triangleIndex).to.be(1);
    expect(hit.normal.z).to.be(1);
  });

  it('tests only drawn indices and transforms the normal of a sloped face', () => {
    const geometry = new PIXI3D.Geometry3D({
      positions: new Float32Array([
        -1, -1, -1, 1, -1, 1, 0, 1, 0, -1, -1, 2, 1, -1, 2, 0, 1, 2,
      ]),
      indices: new Uint32Array([0, 1, 2, 3, 4, 5]),
      indexCount: 3,
    });
    const mesh = new PIXI3D.Mesh3D({ geometry });
    mesh.scale.set(-2, 3, 1);
    const hit = tools.raycastClosestMesh(downward(), mesh);
    expect(hit.distance).to.be(5);
    expect(Math.abs(hit.normal.x - 1 / Math.sqrt(5))).to.be.lessThan(1e-6);
    expect(Math.abs(hit.normal.z - 2 / Math.sqrt(5))).to.be.lessThan(1e-6);
  });

  it('does not reject a nearby triangle when starting inside the bounds', () => {
    const geometry = new PIXI3D.Geometry3D({
      positions: new Float32Array([
        ...triangle(),
        0,
        0,
        -10,
        0,
        0,
        10,
        0,
        0,
        0,
      ]),
    });
    const mesh = new PIXI3D.Mesh3D({ geometry });
    expect(tools.raycastClosestMesh(downward(), mesh, 5).distance).to.be(5);
  });

  it('ignores hidden, singular and degenerate meshes', () => {
    const mesh = new PIXI3D.Mesh3D({ geometry: new PIXI3D.CubeGeometry() });
    mesh.visible = false;
    expect(tools.raycastMeshes(downward(), [mesh]).length).to.be(0);
    mesh.visible = true;
    mesh.scale.x = 0;
    expect(tools.raycastMeshes(downward(), [mesh]).length).to.be(0);
    mesh.scale.x = 1;
    mesh.geometry = new PIXI3D.Geometry3D({ positions: new Float32Array(9) });
    expect(tools.raycastMeshes(downward(), [mesh]).length).to.be(0);
  });

  it('follows weighted joints outside bind bounds without modifying shared geometry', () => {
    const identity = [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1];
    const skeleton = new PIXI3D.Skeleton({
      parent: new Int16Array([-1, -1]),
      joints: new Int16Array([0, 1]),
      inverseBindMatrices: new Float32Array([...identity, ...identity]),
    });
    const geometry = new PIXI3D.Geometry3D({
      positions: triangle(),
      joints: new Uint8Array([0, 1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0]),
      weights: new Float32Array([
        0.25, 0.75, 0, 0, 0.25, 0.75, 0, 0, 0.25, 0.75, 0, 0,
      ]),
    });
    const mesh = new PIXI3D.Mesh3D({ geometry, skeleton });
    const other = new PIXI3D.Mesh3D({ geometry });
    skeleton.localPosition[3] = 4;
    skeleton.dirty = true;
    expect(tools.raycastMeshes(downward(3), [mesh]).length).to.be(1);
    expect(tools.raycastMeshes(downward(), [mesh]).length).to.be(0);
    expect(tools.raycastMeshes(downward(), [other]).length).to.be(1);
    skeleton.localPosition[3] = -4;
    skeleton.dirty = true;
    expect(tools.raycastClosestMesh(downward(-3), mesh).distance).to.be(5);
  });

  it('applies morphs before skinning and updates normals for the posed surface', () => {
    const skeleton = new PIXI3D.Skeleton({
      parent: new Int16Array([-1]),
      joints: new Int16Array([0]),
      inverseBindMatrices: new Float32Array([
        1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1,
      ]),
    });
    skeleton.localScale[2] = 2;
    skeleton.dirty = true;
    const geometry = new PIXI3D.Geometry3D({
      positions: triangle(),
      joints: new Uint8Array(12),
      weights: new Float32Array([1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0]),
      morphTargets: [
        { positions: new Float32Array([0, 0, 0, 0, 0, 2, 0, 0, 1]) },
      ],
    });
    const mesh = new PIXI3D.Mesh3D({
      geometry,
      skeleton,
      weights: new Float32Array([1]),
    });
    const store = new PIXI3D.MorphStoreBuffer();
    try {
      store.uploadDeltas(geometry);
      const hit = tools.raycastClosestMesh(downward(), mesh);
      expect(hit.distance).to.be(3);
      expect(Math.abs(hit.normal.x + 2 / Math.sqrt(5))).to.be.lessThan(1e-6);
      expect(Math.abs(hit.normal.z - 1 / Math.sqrt(5))).to.be.lessThan(1e-6);
    } finally {
      geometry.destroy();
      store.destroy();
    }
  });

  it('follows morph targets before and after Pixi packs the deltas', () => {
    const geometry = new PIXI3D.Geometry3D({
      positions: triangle(),
      morphTargets: [
        {
          positions: new Float32Array([6, 0, 0, 6, 0, 0, 6, 0, 0]),
          normals: new Float32Array(9),
        },
        {
          positions: new Float32Array([0, 0, 1, 0, 0, 1, 0, 0, 1]),
          normals: new Float32Array(9),
        },
      ],
    });
    const mesh = new PIXI3D.Mesh3D({
      geometry,
      weights: new Float32Array([0.5, 1]),
    });
    const store = new PIXI3D.MorphStoreBuffer();
    try {
      expect(tools.raycastMeshes(downward(3), [mesh]).length).to.be(1);
      store.uploadDeltas(geometry);
      expect(tools.raycastClosestMesh(downward(3), mesh).distance).to.be(4);
      mesh.weights[0] = 0;
      expect(tools.raycastClosestMesh(downward(), mesh).distance).to.be(4);
      expect(tools.raycastClosestMesh(downward(3), mesh)).to.be(null);
    } finally {
      geometry.destroy();
      store.destroy();
    }
  });
});
