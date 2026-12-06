describe('Standalone 3D Extensions (Static3DBatching.json & OctahedralImpostor.json)', function () {
  this.timeout(30000);

  /** @type {any} */
  let staticExtJson = null;
  /** @type {any} */
  let impostorExtJson = null;

  const compileJsCode = (fnData) => {
    const jsEv = (fnData.events || []).find(
      (ev) => ev.type === 'BuiltinCommonInstructions::JsCode'
    );
    if (!jsEv) return null;
    const code = Array.isArray(jsEv.inlineCode)
      ? jsEv.inlineCode.join('\n')
      : jsEv.inlineCode;
    return new Function('runtimeScene', 'eventsFunctionContext', code);
  };

  const makeEventsFunctionContext = (object, behaviorName, args = {}) => ({
    getObjects: (name) => (name === 'Object' && object ? [object] : []),
    getBehaviorName: (name) => (name === 'Behavior' ? behaviorName : name),
    getArgument: (name) => args[name],
  });

  const makeStaticBehaviorClass = (extJson) => {
    const ensureFn = compileJsCode(
      extJson.eventsFunctions.find((f) => f.name === 'EnsureInitialized')
    );
    const behData = extJson.eventsBasedBehaviors[0];
    const fns = {};
    for (const f of behData.eventsFunctions) {
      fns[f.name] = compileJsCode(f);
    }

    return class StandaloneStatic3DBatching extends gdjs.RuntimeBehavior {
      constructor(instanceContainer, behaviorData, owner) {
        super(instanceContainer, behaviorData, owner);
        this._runtimeScene = instanceContainer;
        this._behaviorData = {
          BatchingMode:
            behaviorData.BatchingMode !== undefined
              ? behaviorData.BatchingMode
              : 'Batched',
        };
      }
      _getBatchingMode() {
        return this._behaviorData.BatchingMode;
      }
      _setBatchingMode(val) {
        this._behaviorData.BatchingMode = val;
      }
      onCreated() {
        ensureFn(this._runtimeScene, makeEventsFunctionContext(null, this.name));
        fns.onCreated(
          this._runtimeScene,
          makeEventsFunctionContext(this.owner, this.name)
        );
      }
      onActivate() {
        ensureFn(this._runtimeScene, makeEventsFunctionContext(null, this.name));
        fns.onActivate(
          this._runtimeScene,
          makeEventsFunctionContext(this.owner, this.name)
        );
      }
      onDeActivate() {
        fns.onDeActivate(
          this._runtimeScene,
          makeEventsFunctionContext(this.owner, this.name)
        );
      }
      onDestroy() {
        fns.onDestroy(
          this._runtimeScene,
          makeEventsFunctionContext(this.owner, this.name)
        );
      }
      SyncTransform() {
        fns.SyncTransform(
          this._runtimeScene,
          makeEventsFunctionContext(this.owner, this.name)
        );
      }
      SetBatchingMode(mode) {
        ensureFn(this._runtimeScene, makeEventsFunctionContext(null, this.name));
        fns.SetBatchingMode(
          this._runtimeScene,
          makeEventsFunctionContext(this.owner, this.name, { Mode: mode })
        );
      }
    };
  };

  const makeImpostorBehaviorClass = (extJson) => {
    const ensureFn = compileJsCode(
      extJson.eventsFunctions.find((f) => f.name === 'EnsureInitialized')
    );
    const behData = extJson.eventsBasedBehaviors[0];
    const fns = {};
    for (const f of behData.eventsFunctions) {
      fns[f.name] = compileJsCode(f);
    }

    return class StandaloneOctahedralImpostor extends gdjs.RuntimeBehavior {
      constructor(instanceContainer, behaviorData, owner) {
        super(instanceContainer, behaviorData, owner);
        this._runtimeScene = instanceContainer;
        this._behaviorData = {
          SwapDistance:
            behaviorData.SwapDistance !== undefined
              ? behaviorData.SwapDistance
              : 1500,
          Hysteresis:
            behaviorData.Hysteresis !== undefined
              ? behaviorData.Hysteresis
              : 150,
          GridSize:
            behaviorData.GridSize !== undefined ? behaviorData.GridSize : '8',
          AtlasResolution:
            behaviorData.AtlasResolution !== undefined
              ? behaviorData.AtlasResolution
              : '512',
          ProjectionMode:
            behaviorData.ProjectionMode !== undefined
              ? behaviorData.ProjectionMode
              : 'Hemisphere',
          AlphaCutoff:
            behaviorData.AlphaCutoff !== undefined
              ? behaviorData.AlphaCutoff
              : 0.45,
          CastShadow:
            behaviorData.CastShadow !== undefined
              ? behaviorData.CastShadow
              : false,
        };
      }
      _getSwapDistance() {
        return this._behaviorData.SwapDistance;
      }
      _setSwapDistance(v) {
        this._behaviorData.SwapDistance = v;
      }
      _getHysteresis() {
        return this._behaviorData.Hysteresis;
      }
      _getGridSize() {
        return this._behaviorData.GridSize;
      }
      _getAtlasResolution() {
        return this._behaviorData.AtlasResolution;
      }
      _getProjectionMode() {
        return this._behaviorData.ProjectionMode;
      }
      _getAlphaCutoff() {
        return this._behaviorData.AlphaCutoff;
      }
      _getCastShadow() {
        return this._behaviorData.CastShadow;
      }
      onCreated() {
        ensureFn(this._runtimeScene, makeEventsFunctionContext(null, this.name));
        fns.onCreated(
          this._runtimeScene,
          makeEventsFunctionContext(this.owner, this.name)
        );
      }
      onActivate() {
        ensureFn(this._runtimeScene, makeEventsFunctionContext(null, this.name));
        fns.onActivate(
          this._runtimeScene,
          makeEventsFunctionContext(this.owner, this.name)
        );
      }
      onDeActivate() {
        fns.onDeActivate(
          this._runtimeScene,
          makeEventsFunctionContext(this.owner, this.name)
        );
      }
      onDestroy() {
        fns.onDestroy(
          this._runtimeScene,
          makeEventsFunctionContext(this.owner, this.name)
        );
      }
      SyncTransform() {
        fns.SyncTransform(
          this._runtimeScene,
          makeEventsFunctionContext(this.owner, this.name)
        );
      }
      SetSwapDistance(dist) {
        ensureFn(this._runtimeScene, makeEventsFunctionContext(null, this.name));
        fns.SetSwapDistance(
          this._runtimeScene,
          makeEventsFunctionContext(this.owner, this.name, { Distance: dist })
        );
      }
    };
  };

  let staticPostEventsFn;
  let staticUnloadFn;
  let impostorPostEventsFn;
  let impostorUnloadFn;

  before(async function () {
    const [staticResp, impostorResp] = await Promise.all([
      fetch('/base/Static3DBatching.json'),
      fetch('/base/OctahedralImpostor.json'),
    ]);
    expect(staticResp.ok).to.be(true);
    expect(impostorResp.ok).to.be(true);
    staticExtJson = await staticResp.json();
    impostorExtJson = await impostorResp.json();

    delete gdjs._static3DBatchingExt;
    delete gdjs._octahedralImpostorExt;

    gdjs.registerBehavior(
      'StandaloneTest::Static3DBatching',
      makeStaticBehaviorClass(staticExtJson)
    );
    gdjs.registerBehavior(
      'StandaloneTest::OctahedralImpostor',
      makeImpostorBehaviorClass(impostorExtJson)
    );

    staticPostEventsFn = compileJsCode(
      staticExtJson.eventsFunctions.find((f) => f.name === 'onScenePostEvents')
    );
    staticUnloadFn = compileJsCode(
      staticExtJson.eventsFunctions.find((f) => f.name === 'onSceneUnloading')
    );
    impostorPostEventsFn = compileJsCode(
      impostorExtJson.eventsFunctions.find(
        (f) => f.name === 'onScenePostEvents'
      )
    );
    impostorUnloadFn = compileJsCode(
      impostorExtJson.eventsFunctions.find((f) => f.name === 'onSceneUnloading')
    );
  });

  const makeWebGLScene = async (withSunLight = false) => {
    const runtimeGame = gdjs.getPixiRuntimeGame();
    await runtimeGame
      .getRenderer()
      .createStandardCanvas(document.createElement('div'));
    const scene = new gdjs.RuntimeScene(runtimeGame);
    const effects = withSunLight
      ? [
          {
            name: 'Sun',
            effectType: 'Scene3D::DirectionalLight',
            stringParameters: {
              top: 'Z+',
              shadowQuality: 'medium',
              shadowRenderingMode: 'fittedToCameraView',
            },
            booleanParameters: { isCastingShadow: true },
            doubleParameters: {
              elevation: 40,
              rotation: 300,
              intensity: 1,
              frustumSize: 4000,
              distanceFromCamera: 1500,
              minimumShadowBias: 0,
              shadowDistance: 3000,
              shadowIntensity: 0.6,
              shadowSoftness: 2.5,
            },
          },
        ]
      : [];
    scene.addLayer({
      name: '',
      renderingType: '3d',
      visibility: true,
      effects,
      cameras: [],
      ambientLightColorR: 120,
      ambientLightColorG: 120,
      ambientLightColorB: 120,
      isLightingLayer: false,
      followBaseLayerCamera: true,
    });
    scene.addLayer({
      name: 'UI2D',
      renderingType: '2d',
      visibility: true,
      effects: [],
      cameras: [],
      ambientLightColorR: 0,
      ambientLightColorG: 0,
      ambientLightColorB: 0,
      isLightingLayer: false,
      followBaseLayerCamera: false,
    });
    return scene;
  };

  class Test3DRenderer extends gdjs.RuntimeObject3DRenderer {
    constructor(runtimeObject, instanceContainer, threeObject) {
      super(runtimeObject, instanceContainer, threeObject);
      this.updatePosition();
      this.updateRotation();
      this.updateSize();
    }
  }

  class Test3DObject extends gdjs.RuntimeObject3D {
    constructor(runtimeScene, objectData, threeObject, behaviorData) {
      super(runtimeScene, objectData, undefined);
      this._renderer = new Test3DRenderer(this, runtimeScene, threeObject);
      if (behaviorData) {
        this.addNewBehavior(behaviorData);
      }
      this.onCreated();
    }
    getRenderer() {
      return this._renderer;
    }
  }

  const sharedBoxGeom = new THREE.BoxGeometry(1, 1, 1);

  const makeBoxObj = (
    scene,
    name,
    dims,
    behaviorData,
    material = new THREE.MeshStandardMaterial({ color: 0x33aa55 }),
    geom = sharedBoxGeom
  ) => {
    const group = new THREE.Group();
    const matCopy = Array.isArray(material)
      ? material
      : material;
    const mesh = new THREE.Mesh(geom, matCopy);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    group.add(mesh);
    const obj = new Test3DObject(
      scene,
      {
        name,
        type: 'Test3DObject',
        variables: [],
        behaviors: [],
        effects: [],
        content: {
          width: dims.w,
          height: dims.h,
          depth: dims.d,
        },
      },
      group,
      behaviorData
    );
    scene.addObject(obj);
    return obj;
  };

  const renderSceneAndCheckNoGLError = (scene) => {
    const threeRenderer = scene.getGame().getRenderer().getThreeRenderer();
    const gl = threeRenderer.getContext();
    while (gl.getError() !== gl.NO_ERROR) {}
    scene.render();
    const layerRenderer = scene.getLayer('').getRenderer();
    threeRenderer.render(
      layerRenderer.getThreeScene(),
      layerRenderer.getThreeCamera()
    );
    expect(gl.getError()).to.be(gl.NO_ERROR);
  };

  const readAtlasAlphaPixels = (scene, atlas) => {
    const threeRenderer = scene.getGame().getRenderer().getThreeRenderer();
    const w = Math.min(256, atlas.albedoRT.width);
    const h = Math.min(256, atlas.albedoRT.height);
    const isHalf = atlas.albedoRT.texture.type === THREE.HalfFloatType;
    const buf = isHalf ? new Uint16Array(w * h * 4) : new Uint8Array(w * h * 4);
    threeRenderer.readRenderTargetPixels(atlas.albedoRT, 0, 0, w, h, buf);
    let nonZero = 0;
    for (let i = 0; i < buf.length; i += 4) {
      if (buf[i + 3] > 0) nonZero++;
    }
    return nonZero;
  };

  describe('Static3DBatching.json standalone', function () {
    it('supports Auto, Instanced, SetBatchingMode, SyncTransform, Y-flip, CustomRuntimeObject3D, 2D layers, and unloading', async function () {
      const scene = await makeWebGLScene();
      const mat = new THREE.MeshStandardMaterial({ color: 0x4488cc });

      const b1 = makeBoxObj(scene, 'Box', { w: 40, h: 40, d: 40 }, {
        name: 'Static3DBatching',
        type: 'StandaloneTest::Static3DBatching',
        BatchingMode: 'Instanced',
      }, mat);
      b1.setPosition(100, 50);
      const b2 = makeBoxObj(scene, 'Box', { w: 40, h: 40, d: 40 }, {
        name: 'Static3DBatching',
        type: 'StandaloneTest::Static3DBatching',
        BatchingMode: 'Instanced',
      }, mat);
      b2.setPosition(220, -60);

      staticPostEventsFn(scene);
      let stats = gdjs._static3DBatchingExt.getStatsForScene(scene);
      expect(stats.instancedMeshes).to.be(1);
      expect(stats.batchedMeshes).to.be(0);
      expect(stats.batchedObjects).to.be(2);

      // Positive-determinant local mesh stays +1 local scale; flipped child mesh (-Y like Model3D) gets -1 compensation.
      const instancedMesh = scene
        .getLayer('')
        .getRenderer()
        .getThreeGroup()
        .children.find((c) => c.isInstancedMesh);
      expect(instancedMesh.scale.y).to.be(1);

      const flippedGroup = new THREE.Group();
      const flippedChild = new THREE.Mesh(sharedBoxGeom, mat);
      flippedChild.scale.set(1, -1, 1);
      flippedGroup.add(flippedChild);
      const flippedObj = new Test3DObject(
        scene,
        {
          name: 'FlippedModel',
          type: 'Test3DObject',
          variables: [],
          behaviors: [],
          effects: [],
          content: { width: 20, height: 20, depth: 20 },
        },
        flippedGroup,
        {
          name: 'Static3DBatching',
          type: 'StandaloneTest::Static3DBatching',
          BatchingMode: 'Instanced',
        }
      );
      scene.addObject(flippedObj);
      staticPostEventsFn(scene);
      const flippedInstanced = scene
        .getLayer('')
        .getRenderer()
        .getThreeGroup()
        .children.find((c) => c.isInstancedMesh && c.scale.y === -1);
      expect(flippedInstanced).to.not.be(undefined);
      scene.getLayer('').getRenderer().getThreeScene().updateMatrixWorld(true);
      expect(flippedInstanced.matrixWorld.determinant()).to.be.above(0);
      flippedObj.deleteFromScene(scene);
      staticPostEventsFn(scene);

      // Move b1 and call SyncTransform action (must update matrix in-place without recreating InstancedMesh!).
      const instBeforeSync = scene
        .getLayer('')
        .getRenderer()
        .getThreeGroup()
        .children.find((c) => c.isInstancedMesh);
      b1.setPosition(350, 90);
      b1.getBehavior('Static3DBatching').SyncTransform();
      staticPostEventsFn(scene);
      const syncedInstanced = scene
        .getLayer('')
        .getRenderer()
        .getThreeGroup()
        .children.find((c) => c.isInstancedMesh);
      expect(syncedInstanced).to.be(instBeforeSync);
      const m = new THREE.Matrix4();
      syncedInstanced.getMatrixAt(0, m);
      const p = new THREE.Vector3().setFromMatrixPosition(m);
      expect(Math.round(p.x)).to.be(370);

      // Switch modes via SetBatchingMode: Instanced -> Batched -> legacy Auto maps to Batched.
      b1.getBehavior('Static3DBatching').SetBatchingMode('Batched');
      b2.getBehavior('Static3DBatching').SetBatchingMode('Batched');
      staticPostEventsFn(scene);
      stats = gdjs._static3DBatchingExt.getStatsForScene(scene);
      expect(stats.batchedMeshes).to.be(1);
      expect(stats.instancedMeshes).to.be(0);

      const batchedBeforeSync = scene
        .getLayer('')
        .getRenderer()
        .getThreeGroup()
        .children.find((c) => c.isBatchedMesh);
      expect(batchedBeforeSync.sortObjects).to.be(false);
      b2.setPosition(480, -30);
      b2.getBehavior('Static3DBatching').SyncTransform();
      staticPostEventsFn(scene);
      const batchedAfterSync = scene
        .getLayer('')
        .getRenderer()
        .getThreeGroup()
        .children.find((c) => c.isBatchedMesh);
      expect(batchedAfterSync).to.be(batchedBeforeSync);
      const bmMat = new THREE.Matrix4();
      batchedAfterSync.getMatrixAt(1, bmMat);
      expect(Math.round(new THREE.Vector3().setFromMatrixPosition(bmMat).x)).to.be(500);

      b1.getBehavior('Static3DBatching').SetBatchingMode('Auto');
      b2.getBehavior('Static3DBatching').SetBatchingMode('Auto');
      staticPostEventsFn(scene);
      stats = gdjs._static3DBatchingExt.getStatsForScene(scene);
      expect(stats.batchedMeshes).to.be(1);

      // Incomplete Material[] array (6 groups vs 2 materials) must remain unbatched safely.
      const mixedCube = makeBoxObj(
        scene,
        'MixedCube',
        { w: 20, h: 20, d: 20 },
        {
          name: 'Static3DBatching',
          type: 'StandaloneTest::Static3DBatching',
          BatchingMode: 'Batched',
        },
        [
          new THREE.MeshBasicMaterial({ color: 0xff0000 }),
          new THREE.MeshBasicMaterial({ color: 0x00ff00 }),
        ]
      );
      staticPostEventsFn(scene);
      expect(mixedCube.get3DRendererObject().parent).to.not.be(null);

      // 2D-only layer guard.
      b1.setLayer('UI2D');
      b1.getBehavior('Static3DBatching').SyncTransform();
      staticPostEventsFn(scene);
      b1.setLayer('');
      b1.getBehavior('Static3DBatching').SyncTransform();
      staticPostEventsFn(scene);

      // CustomRuntimeObject3D deferred updatePreRender support.
      const assetsGame = await gdjs.getPixiRuntimeGameWithAssets();
      await assetsGame
        .getRenderer()
        .createStandardCanvas(document.createElement('div'));
      const customScene = new gdjs.RuntimeScene(assetsGame);
      customScene.addLayer({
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
      const customObj = new gdjs.CustomRuntimeObject3D(customScene, {
        name: 'Custom3D',
        type: 'MyExtension::MyEventsBasedObject',
        variant: '',
        isInnerAreaFollowingParentSize: false,
        variables: [],
        behaviors: [
          {
            name: 'Static3DBatching',
            type: 'StandaloneTest::Static3DBatching',
            BatchingMode: 'Auto',
          },
        ],
        effects: [],
        content: { width: 0, height: 0, depth: 0 },
      });
      customObj.get3DRendererObject().add(new THREE.Mesh(sharedBoxGeom, mat));
      customObj.onCreated();
      customObj.setPosition(400, 100);
      customScene.addObject(customObj);
      staticPostEventsFn(customScene);
      expect(
        gdjs._static3DBatchingExt.getStatsForScene(customScene).batchedObjects
      ).to.be(1);
      staticUnloadFn(customScene);
      customScene.unloadScene();

      // deleteFromScene & onSceneUnloading cleanup.
      b2.deleteFromScene(scene);
      staticPostEventsFn(scene);
      expect(
        gdjs._static3DBatchingExt.getStatsForScene(scene).batchedObjects
      ).to.be(1);

      staticUnloadFn(scene);
      expect(gdjs._static3DBatchingExt.getStatsForScene(scene)).to.be(null);
      scene.unloadScene();
    });

    it('deduplicates MeshStandardMaterial across different geometries, keeps distinct materials separate, and batches complete multi-material cubes', async function () {
      const scene = await makeWebGLScene();

      // Two DIFFERENT geometries & two SEPARATE MeshStandardMaterial instances with identical PBR properties.
      const matA = new THREE.MeshStandardMaterial({
        color: 0x2266aa,
        roughness: 0.45,
        metalness: 0.1,
      });
      const matB = new THREE.MeshStandardMaterial({
        color: 0x2266aa,
        roughness: 0.45,
        metalness: 0.1,
      });
      // Distinct roughness must stay in a separate batch!
      const matDifferentRoughness = new THREE.MeshStandardMaterial({
        color: 0x2266aa,
        roughness: 0.9,
        metalness: 0.1,
      });
      // Transparent material must retain sortObjects = true!
      const matTransparent = new THREE.MeshStandardMaterial({
        color: 0x88ccff,
        transparent: true,
        opacity: 0.5,
      });

      const geomBox = new THREE.BoxGeometry(1, 1, 1);
      const geomSphere = new THREE.SphereGeometry(0.5, 12, 8);

      const obj1 = makeBoxObj(
        scene,
        'BuildingA',
        { w: 20, h: 20, d: 20 },
        {
          name: 'Static3DBatching',
          type: 'StandaloneTest::Static3DBatching',
          BatchingMode: 'Batched',
        },
        matA,
        geomBox
      );
      obj1.setPosition(0, 0);

      const obj2 = makeBoxObj(
        scene,
        'BuildingB',
        { w: 20, h: 20, d: 20 },
        {
          name: 'Static3DBatching',
          type: 'StandaloneTest::Static3DBatching',
          BatchingMode: 'Batched',
        },
        matB,
        geomSphere
      );
      obj2.setPosition(50, 0);

      const obj3 = makeBoxObj(
        scene,
        'RoughObj',
        { w: 20, h: 20, d: 20 },
        {
          name: 'Static3DBatching',
          type: 'StandaloneTest::Static3DBatching',
          BatchingMode: 'Batched',
        },
        matDifferentRoughness,
        geomBox
      );
      obj3.setPosition(100, 0);

      const obj4 = makeBoxObj(
        scene,
        'GlassObj',
        { w: 20, h: 20, d: 20 },
        {
          name: 'Static3DBatching',
          type: 'StandaloneTest::Static3DBatching',
          BatchingMode: 'Batched',
        },
        matTransparent,
        geomBox
      );
      obj4.setPosition(150, 0);

      staticPostEventsFn(scene);
      let stats = gdjs._static3DBatchingExt.getStatsForScene(scene);
      expect(stats.batchedObjects).to.be(4);
      // matA + matB share 1 batch, matDifferentRoughness = 1 batch, matTransparent = 1 batch -> 3 BatchedMeshes!
      expect(stats.batchedMeshes).to.be(3);

      const meshes = scene
        .getLayer('')
        .getRenderer()
        .getThreeGroup()
        .children.filter((c) => c.isBatchedMesh);
      const transparentBatch = meshes.find((m) => m.material.transparent);
      const opaqueBatches = meshes.filter((m) => !m.material.transparent);
      expect(transparentBatch.sortObjects).to.be(true);
      expect(opaqueBatches.every((m) => m.sortObjects === false)).to.be(true);

      // Complete 6-material Cube3D style cubes batch per face material (2 materials across 6 faces => +0/+1 extra batches)!
      const faceTopMat = new THREE.MeshStandardMaterial({ color: 0x33bb44 });
      const faceSideMat = new THREE.MeshStandardMaterial({
        color: 0x2266aa,
        roughness: 0.45,
        metalness: 0.1,
      }); // matches matA/matB!
      const cube1 = makeBoxObj(
        scene,
        'MultiCube1',
        { w: 30, h: 30, d: 30 },
        {
          name: 'Static3DBatching',
          type: 'StandaloneTest::Static3DBatching',
          BatchingMode: 'Batched',
        },
        [faceSideMat, faceSideMat, faceSideMat, faceTopMat, faceSideMat, faceSideMat],
        new THREE.BoxGeometry(1, 1, 1)
      );
      cube1.setPosition(200, 0);
      const cube2 = makeBoxObj(
        scene,
        'MultiCube2',
        { w: 30, h: 30, d: 30 },
        {
          name: 'Static3DBatching',
          type: 'StandaloneTest::Static3DBatching',
          BatchingMode: 'Batched',
        },
        [faceSideMat, faceSideMat, faceSideMat, faceTopMat, faceSideMat, faceSideMat],
        new THREE.BoxGeometry(1, 1, 1)
      );
      cube2.setPosition(260, 0);

      staticPostEventsFn(scene);
      stats = gdjs._static3DBatchingExt.getStatsForScene(scene);
      expect(stats.batchedObjects).to.be(6);
      // faceSideMat merges directly into the existing matA/matB batch; faceTopMat adds only 1 batch -> 4 total!
      expect(stats.batchedMeshes).to.be(4);
      expect(cube1.get3DRendererObject().parent).to.be(null);
      renderSceneAndCheckNoGLError(scene);

      staticUnloadFn(scene);
      scene.unloadScene();
    });
  });

  describe('OctahedralImpostor.json standalone', function () {
    it('supports hysteresis crossing, SetSwapDistance, Bug#1 last-object cleanup, Bug#2 SyncTransform, Bug#3 hide/show, Bug#4 dimensions, FullSphere, and unloading', async function () {
      const scene = await makeWebGLScene(true);
      const layer = scene.getLayer('');
      layer.setCameraX(0);
      layer.setCameraY(0);
      layer.setCameraZ(200);

      const treeBeh = {
        name: 'OctahedralImpostor',
        type: 'StandaloneTest::OctahedralImpostor',
        SwapDistance: 1000,
        Hysteresis: 150,
        GridSize: '8',
        AtlasResolution: '512',
        ProjectionMode: 'Hemisphere',
        AlphaCutoff: 0.4,
        CastShadow: false,
      };

      // Starts close (dist ~ 200 < 1000 + 150) => stays real mesh.
      const treeClose = makeBoxObj(
        scene,
        'PineTree',
        { w: 80, h: 80, d: 120 },
        treeBeh
      );
      treeClose.setPosition(-40, -40);
      treeClose.setZ(0);

      // Same object name, DIFFERENT dimensions (Bug #4 regression check!).
      const treeGiant = makeBoxObj(
        scene,
        'PineTree',
        { w: 240, h: 240, d: 360 },
        treeBeh
      );
      treeGiant.setPosition(3000, 0);
      treeGiant.setZ(0);

      impostorPostEventsFn(scene);
      renderSceneAndCheckNoGLError(scene);

      let stats = gdjs._octahedralImpostorExt.getStatsForScene(scene);
      expect(stats.bakedAtlases).to.be(2);
      expect(stats.activeRealObjects).to.be(1);
      expect(stats.activeImpostors).to.be(1);

      const atlases = gdjs._octahedralImpostorExt.getAtlasesForScene(scene);
      expect(atlases.length).to.be(2);
      expect(atlases[0].bakeRadius).to.not.be(atlases[1].bakeRadius);
      for (const a of atlases) {
        expect(a.hasLitMaterial).to.be(true);
        expect(a.normalRT).to.not.be(null);
        expect(readAtlasAlphaPixels(scene, a)).to.be.above(50);
      }

      // Bug #2 regression: SyncTransform on active distant impostor updates GPU instanceMatrix!
      const giantGroup = Array.from(
        gdjs._octahedralImpostorExt.getForScene(scene)._groups.values()
      ).find((g) => g.entries.size === 1 && g.atlas.bakeRadius > 150);
      const beforeMat = new THREE.Matrix4();
      giantGroup.instancedMesh.getMatrixAt(0, beforeMat);
      const beforeX = new THREE.Vector3().setFromMatrixPosition(beforeMat).x;

      treeGiant.setPosition(4500, 500);
      treeGiant.getBehavior('OctahedralImpostor').SyncTransform();
      impostorPostEventsFn(scene);
      const afterMat = new THREE.Matrix4();
      giantGroup.instancedMesh.getMatrixAt(0, afterMat);
      const afterX = new THREE.Vector3().setFromMatrixPosition(afterMat).x;
      expect(Math.round(afterX - beforeX)).to.be(1500);

      // Hysteresis crossing test:
      // Move camera far (dist ~ 1300 > 1000 + 150 = 1150) => treeClose swaps to Impostor.
      layer.setCameraX(1300);
      impostorPostEventsFn(scene);
      expect(treeClose.get3DRendererObject().parent).to.be(null);
      expect(gdjs._octahedralImpostorExt.getStatsForScene(scene).activeImpostors).to.be(2);

      // Move inside hysteresis dead-band (dist = 1000 in [850, 1150]) => must STAY Impostor!
      layer.setCameraX(1000);
      impostorPostEventsFn(scene);
      expect(treeClose.get3DRendererObject().parent).to.be(null);
      expect(gdjs._octahedralImpostorExt.getStatsForScene(scene).activeImpostors).to.be(2);

      // Cross back below SwapDistance - Hysteresis (dist < 850) => restores real 3D mesh!
      layer.setCameraX(0);
      impostorPostEventsFn(scene);
      expect(treeClose.get3DRendererObject().parent).to.not.be(null);
      const closeGroup = Array.from(
        gdjs._octahedralImpostorExt.getForScene(scene)._groups.values()
      ).find((g) => g.atlas.bakeRadius < 150);
      expect(closeGroup.instancedMesh.visible).to.be(false);

      // Bug #3 regression: hide while Impostor -> camera approaches -> show must restore real mesh!
      layer.setCameraX(1350);
      impostorPostEventsFn(scene);
      expect(treeClose.get3DRendererObject().parent).to.be(null);
      treeClose.hide(true);
      impostorPostEventsFn(scene);
      layer.setCameraX(0);
      impostorPostEventsFn(scene);
      treeClose.hide(false);
      impostorPostEventsFn(scene);
      expect(treeClose.get3DRendererObject().parent).to.not.be(null);
      expect(treeClose.get3DRendererObject().visible).to.be(true);

      // SetSwapDistance action: lower swap distance to 100 while camera is at 200 => becomes Impostor.
      layer.setCameraX(300);
      treeClose.getBehavior('OctahedralImpostor').SetSwapDistance(50);
      impostorPostEventsFn(scene);
      expect(treeClose.get3DRendererObject().parent).to.be(null);

      // Bug #1 regression: deactivate ALL objects -> no lingering visible InstancedMesh!
      treeClose.getBehavior('OctahedralImpostor').activate(false);
      treeGiant.getBehavior('OctahedralImpostor').activate(false);
      impostorPostEventsFn(scene);
      stats = gdjs._octahedralImpostorExt.getStatsForScene(scene);
      expect(stats.registeredObjects).to.be(0);
      expect(stats.activeImpostors).to.be(0);
      const visibleImpostorMeshes = layer
        .getRenderer()
        .getThreeGroup()
        .children.filter((c) => c.isInstancedMesh && c.visible);
      expect(visibleImpostorMeshes.length).to.be(0);

      // FullSphere + unlit MeshBasicMaterial + negative Z camera + CastShadow + >16 capacity growth.
      layer.setCameraX(0);
      layer.setCameraY(0);
      layer.setCameraZ(-600);
      const unlitMat = new THREE.MeshBasicMaterial({ color: 0xffaa00 });
      const orbBeh = {
        name: 'OctahedralImpostor',
        type: 'StandaloneTest::OctahedralImpostor',
        SwapDistance: 200,
        Hysteresis: 20,
        GridSize: '4',
        AtlasResolution: '512',
        ProjectionMode: 'FullSphere',
        AlphaCutoff: 0.35,
        CastShadow: true,
      };
      const orbs = [];
      for (let i = 0; i < 20; i++) {
        const orb = makeBoxObj(
          scene,
          'UnlitOrb',
          { w: 50, h: 50, d: 50 },
          orbBeh,
          unlitMat
        );
        orb.setPosition(2500 + i * 100, 0);
        orb.setZ(100);
        orbs.push(orb);
      }
      impostorPostEventsFn(scene);
      renderSceneAndCheckNoGLError(scene);
      stats = gdjs._octahedralImpostorExt.getStatsForScene(scene);
      expect(stats.activeImpostors).to.be(20);
      const orbAtlas = gdjs._octahedralImpostorExt
        .getAtlasesForScene(scene)
        .find((a) => a.projectionMode === 'FullSphere');
      expect(orbAtlas.hasLitMaterial).to.be(false);
      expect(orbAtlas.normalRT).to.be(null);
      expect(orbAtlas.depthMaterial).to.not.be(null);
      const orbGroup = Array.from(
        gdjs._octahedralImpostorExt.getForScene(scene)._groups.values()
      ).find((g) => g.entries.size === 20);
      expect(orbGroup.capacity).to.be.above(16);
      expect(orbGroup.instancedMesh.count).to.be(20);
      expect(orbGroup.instancedMesh.castShadow).to.be(true);

      // 2D-only layer guard + deleteFromScene + unloadScene disposal.
      orbs[0].setLayer('UI2D');
      orbs[0].getBehavior('OctahedralImpostor').SyncTransform();
      impostorPostEventsFn(scene);
      expect(orbGroup.instancedMesh.count).to.be(19);

      orbs[1].deleteFromScene(scene);
      impostorPostEventsFn(scene);
      expect(orbGroup.instancedMesh.count).to.be(18);

      impostorUnloadFn(scene);
      expect(gdjs._octahedralImpostorExt.getStatsForScene(scene)).to.be(null);
      scene.unloadScene();
    });

    it('coexists cleanly with Static3DBatching.json in the same scene and guards isInGameEdition', async function () {
      const scene = await makeWebGLScene(false);
      const layer = scene.getLayer('');
      layer.setCameraX(0);
      layer.setCameraY(0);
      layer.setCameraZ(100);

      const roadMat = new THREE.MeshStandardMaterial({ color: 0x555555 });
      const r1 = makeBoxObj(scene, 'Road', { w: 200, h: 50, d: 5 }, {
        name: 'Static3DBatching',
        type: 'StandaloneTest::Static3DBatching',
        BatchingMode: 'Batched',
      }, roadMat);
      r1.setPosition(0, 0);
      const r2 = makeBoxObj(scene, 'Road', { w: 200, h: 50, d: 5 }, {
        name: 'Static3DBatching',
        type: 'StandaloneTest::Static3DBatching',
        BatchingMode: 'Batched',
      }, roadMat);
      r2.setPosition(250, 0);

      const farProp = makeBoxObj(scene, 'FarProp', { w: 60, h: 60, d: 120 }, {
        name: 'OctahedralImpostor',
        type: 'StandaloneTest::OctahedralImpostor',
        SwapDistance: 300,
        Hysteresis: 50,
        GridSize: '6',
        AtlasResolution: '512',
        ProjectionMode: 'Hemisphere',
        AlphaCutoff: 0.45,
        CastShadow: false,
      });
      farProp.setPosition(1500, 0);

      staticPostEventsFn(scene);
      impostorPostEventsFn(scene);
      renderSceneAndCheckNoGLError(scene);

      expect(gdjs._static3DBatchingExt.getStatsForScene(scene).batchedMeshes).to.be(1);
      expect(gdjs._static3DBatchingExt.getStatsForScene(scene).batchedObjects).to.be(2);
      expect(gdjs._octahedralImpostorExt.getStatsForScene(scene).activeImpostors).to.be(1);
      expect(farProp.get3DRendererObject().parent).to.be(null);

      // In-game edition guard: register must no-op when isInGameEdition returns true.
      const prevInGame = scene.getGame().isInGameEdition;
      scene.getGame().isInGameEdition = () => true;
      try {
        const editorProp = makeBoxObj(scene, 'EditorProp', { w: 40, h: 40, d: 40 }, {
          name: 'OctahedralImpostor',
          type: 'StandaloneTest::OctahedralImpostor',
          SwapDistance: 10,
          Hysteresis: 0,
        });
        editorProp.setPosition(5000, 0);
        impostorPostEventsFn(scene);
        expect(editorProp.get3DRendererObject().parent).to.not.be(null);
      } finally {
        scene.getGame().isInGameEdition = prevInGame;
      }

      staticUnloadFn(scene);
      impostorUnloadFn(scene);
      scene.unloadScene();
    });
  });
});
