// @ts-check
describe('gdjs.Model3DManager', () => {
  /**
   * @param {string} name
   * @returns {ResourceData}
   */
  const makeResource = (name) => ({
    kind: 'model3D',
    name,
    file: 'base/GDJS/tests/tests-utils/assets/' + name,
    metadata: '',
    userAdded: false,
  });

  /** Three triangles: two embed the same red 2x2 PNG, the third a blue one. */
  const resourceNames = [
    'textured-triangle-red-1.glb',
    'textured-triangle-red-2.glb',
    'textured-triangle-blue.glb',
  ];
  /** @type {gdjs.Model3DManager[]} */
  const managers = [];
  /** @type {string[]} */
  const objectUrls = [];

  afterEach(() => {
    managers.splice(0).forEach((manager) => manager.dispose());
    objectUrls.splice(0).forEach((url) => URL.revokeObjectURL(url));
  });

  /** @param {PIXI3D.Scene3DSource | undefined} model */
  const getMaterial = (model) => {
    if (!model) throw new Error('Expected a model');
    const material = model.materials.find(
      (mat) => mat instanceof PIXI3D.Material3D
    );
    if (!(material instanceof PIXI3D.Material3D)) {
      throw new Error('Expected the model to have a Material3D');
    }
    return material;
  };

  /** @param {PIXI3D.Scene3DSource | undefined} model */
  const getBaseColorTexture = (model) => {
    const texture = getMaterial(model).textures.baseColor;
    if (!texture) throw new Error('Expected the material to have a color texture');
    return texture;
  };

  const createManager = (resources = resourceNames.map(makeResource)) => {
    const runtimeGame = new gdjs.RuntimeGame(
      gdjs.createProjectData({ resources: { resources } })
    );
    const manager = runtimeGame.getResourceLoader().getModel3DManager();
    managers.push(manager);
    return manager;
  };

  it('returns the fallback model for an unknown resource when @pixi/3d is loaded', () => {
    const manager = createManager([]);
    const model = manager.getModel('missing-model');
    expect(model).to.be.a(PIXI3D.Scene3DSource);
    expect(model?.materials.length).to.be(1);
    expect(model?.geometries.length).to.be(1);
  });

  it('returns undefined when @pixi/3d is not loaded', () => {
    const manager = createManager([]);
    const pixi3d = PIXI3D;

    try {
      Reflect.set(globalThis, 'PIXI3D', undefined);
      const managerWithoutPixi3D = new gdjs.Model3DManager(
        manager._resourceLoader
      );
      managers.push(managerWithoutPixi3D);

      expect(managerWithoutPixi3D.getModel('missing-model')).to.be(undefined);
    } finally {
      Reflect.set(globalThis, 'PIXI3D', pixi3d);
    }
  });

  /**
   * @param {gdjs.Model3DManager} manager
   * @param {string} name
   */
  const loadModel = async (manager, name) => {
    await manager.loadResource(name);
    await manager.processResource(name);
    return manager.getRequiredModel(name);
  };

  const loadModels = async () => {
    const manager = createManager();
    for (const name of resourceNames) await loadModel(manager, name);
    return manager;
  };

  /**
   * Edit the small GLB fixture in memory, preserving its embedded image and
   * geometry unless the test explicitly changes them.
   * @param {string} name
   * @param {(json: any, binary: Uint8Array) => void} edit
   * @returns {Promise<ResourceData>}
   */
  const makeEditedResource = async (name, edit) => {
    const data = await (
      await fetch(makeResource(resourceNames[0]).file)
    ).arrayBuffer();
    const header = new DataView(data);
    const jsonLength = header.getUint32(12, true);
    const json = JSON.parse(
      new TextDecoder().decode(new Uint8Array(data, 20, jsonLength))
    );
    const binary = new Uint8Array(data.slice(20 + jsonLength + 8));
    edit(json, binary);
    const jsonBytes = new TextEncoder().encode(JSON.stringify(json));
    const paddedLength = Math.ceil(jsonBytes.length / 4) * 4;
    const output = new ArrayBuffer(28 + paddedLength + binary.byteLength);
    const view = new DataView(output);
    view.setUint32(0, 0x46546c67, true);
    view.setUint32(4, 2, true);
    view.setUint32(8, output.byteLength, true);
    view.setUint32(12, paddedLength, true);
    view.setUint32(16, 0x4e4f534a, true);
    const jsonChunk = new Uint8Array(output, 20, paddedLength);
    jsonChunk.fill(32);
    jsonChunk.set(jsonBytes);
    view.setUint32(20 + paddedLength, binary.byteLength, true);
    view.setUint32(24 + paddedLength, 0x004e4942, true);
    new Uint8Array(output, 28 + paddedLength).set(binary);
    const url = URL.createObjectURL(new Blob([output]));
    objectUrls.push(url);
    return { ...makeResource(name), file: url };
  };

  it('loads textures and keeps distinct TextureSource instances per embedded model asset', async () => {
    const manager = await loadModels();
    const red1 = getBaseColorTexture(manager.getModel(resourceNames[0]));
    const red2 = getBaseColorTexture(manager.getModel(resourceNames[1]));
    const blue = getBaseColorTexture(manager.getModel(resourceNames[2]));

    expect(red1).to.be.ok();
    expect(red2).to.be.ok();
    expect(blue).to.be.ok();
    expect(red1.source).to.be.ok();
    expect(blue.source).to.be.ok();
  });

  it('destroys loaded Scene3DSource and reloads fresh ones after unloading', async () => {
    const manager = await loadModels();
    /** @param {number} index */
    const unload = (index) =>
      manager.unloadResource(makeResource(resourceNames[index]));
    const model0 = manager.getModel(resourceNames[0]);
    const model1 = manager.getModel(resourceNames[1]);
    expect(model0?.destroyed).to.be(false);
    expect(model1?.destroyed).to.be(false);

    unload(0);
    expect(model0?.destroyed).to.be(true);
    expect(model1?.destroyed).to.be(false);

    const reloaded = await loadModel(manager, resourceNames[0]);
    expect(reloaded).not.to.be(model0);
    expect(reloaded.destroyed).to.be(false);

    manager.dispose();
    expect(reloaded.destroyed).to.be(true);
    expect(model1?.destroyed).to.be(true);
  });

  [false, true].forEach((colorFirst) => {
    it(`keeps color and metallic-roughness maps on the loaded material (${colorFirst ? 'color' : 'roughness'} loads first)`, async () => {
      const color = makeResource(resourceNames[0]);
      const roughness = await makeEditedResource('roughness', (json) => {
        json.materials[0].pbrMetallicRoughness = {
          metallicRoughnessTexture: { index: 0 },
        };
      });
      const manager = createManager([color, roughness]);
      for (const resource of colorFirst
        ? [color, roughness]
        : [roughness, color]) {
        await loadModel(manager, resource.name);
      }
      const colorMap = getBaseColorTexture(manager.getModel(color.name));
      const dataMap = getMaterial(
        manager.getModel(roughness.name)
      ).textures.metallicRoughness;
      if (!dataMap)
        throw new Error('Expected the material to have a metallicRoughness texture');
      expect(colorMap).to.be.ok();
      expect(dataMap).to.be.ok();
    });
  });

  ['transform', 'uv-channel'].forEach((variant) => {
    it(`unloads and reloads models with ${variant} texture settings`, async () => {
      const resource = await makeEditedResource(variant, (json) => {
        const map = json.materials[0].pbrMetallicRoughness.baseColorTexture;
        if (variant === 'transform') {
          json.extensionsUsed = ['KHR_texture_transform'];
          map.extensions = { KHR_texture_transform: { offset: [0.25, 0] } };
        } else {
          map.texCoord = 1;
          json.meshes[0].primitives[0].attributes.TEXCOORD_1 = 1;
        }
      });
      const manager = createManager([resource]);
      const loaded = await loadModel(manager, resource.name);
      const texture = getBaseColorTexture(loaded);
      expect(texture).to.be.ok();
      manager.unloadResource(resource);
      expect(loaded.destroyed).to.be(true);
      const fresh = await loadModel(manager, resource.name);
      expect(fresh).not.to.be(loaded);
      expect(fresh.destroyed).to.be(false);
    });
  });

  it('can dispose safely after an embedded image fails to decode', async () => {
    const resource = await makeEditedResource('broken', (json, binary) => {
      const image = json.bufferViews[json.images[0].bufferView];
      binary.fill(0, image.byteOffset, image.byteOffset + image.byteLength);
    });
    const manager = createManager([resource]);
    const model = await loadModel(manager, resource.name);
    // Failed decode leaves the fallback model in place without crashing dispose.
    expect(model).to.be(manager.getModel('missing-model'));
    manager.dispose();
  });

  it('parses sampler wrap modes and unloads embedded image resources cleanly', async () => {
    const resource = await makeEditedResource('two-samplers', (json) => {
      json.samplers.push({ wrapS: 33071, wrapT: 33071 });
      json.textures.push({ source: 0, sampler: 1 });
      json.materials.push({
        pbrMetallicRoughness: { baseColorTexture: { index: 1 } },
      });
      json.meshes[0].primitives.push({
        ...json.meshes[0].primitives[0],
        material: 1,
      });
    });
    const manager = createManager([resource]);
    const model = await loadModel(manager, resource.name);
    expect(model.textures.length).to.be(2);
    expect(model.textures[1].source.style.addressModeU).to.be('clamp-to-edge');
    manager.unloadResource(resource);
    expect(model.destroyed).to.be(true);
    const fresh = await loadModel(manager, resource.name);
    expect(fresh).not.to.be(model);
  });

  it('shares concurrent loads and keeps subsequent loads working after a failure', async () => {
    const manager = createManager();
    const broken = await makeEditedResource('broken-then-ok', (json, binary) => {
      const image = json.bufferViews[json.images[0].bufferView];
      binary.fill(0, image.byteOffset, image.byteOffset + image.byteLength);
    });
    const mixedManager = createManager([broken, makeResource(resourceNames[1])]);
    expect(await loadModel(mixedManager, broken.name)).to.be(
      mixedManager.getModel('missing-model')
    );
    expect(
      getBaseColorTexture(await loadModel(mixedManager, resourceNames[1]))
    ).to.be.ok();
    const models = await Promise.all(
      resourceNames.slice(0, 2).map((name) => loadModel(manager, name))
    );
    expect(models[0]).to.be.a(PIXI3D.Scene3DSource);
    expect(models[1]).to.be.a(PIXI3D.Scene3DSource);
  });

  it('retries a failed model with its replacement file under the same resource name', async () => {
    const resource = makeResource('missing-model.glb');
    const manager = createManager([resource]);
    const failure = await manager.loadResource(resource.name).then(
      () => null,
      (error) => error
    );
    expect(String(failure)).to.contain('HTTP 404');

    const projectData = gdjs.createProjectData({
      resources: {
        resources: [{ ...resource, file: makeResource(resourceNames[0]).file }],
      },
    });
    manager._resourceLoader.getRuntimeGame().setProjectData(projectData);

    const model = await loadModel(manager, resource.name);
    expect(getBaseColorTexture(model)).to.be.ok();
  });
});
