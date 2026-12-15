// Opt in with --cube-profile quick or --cube-profile full. No screenshots or
// readbacks in the timing loop. Always compare on the same browser and device.
describe('Cube3D rendering', function () {
  this.timeout(900000);
  const full = window.__karma__.config.profile === 'full';
  const effects = window.__karma__.config.effects;
  const groups = window.__karma__.config.groups;
  const warm = full ? 120 : groups ? 40 : 8;
  const frames = full ? 600 : groups ? 120 : 24;
  const rounds = full ? 5 : 3;
  const faces = ['right', 'left', 'bottom', 'top', 'front', 'back'];
  function createScene(
    width,
    height,
    count,
    offscreen,
    repeats,
    shadows,
    materialType
  ) {
    const content = {
      width: 15,
      height: 15,
      depth: 15,
      facesOrientation: 'Y',
      materialType,
      tint: '255;255;255',
      tileScale: 1,
      isCastingShadow: shadows,
      isReceivingShadow: shadows,
    };
    for (const [i, face] of faces.entries()) {
      content[face + 'FaceVisible'] = true;
      content[face + 'FaceResourceName'] = 'albedo';
      content[face + 'FaceResourceRepeat'] = i < repeats;
    }
    const columns = Math.ceil(Math.sqrt((count * width) / height));
    const step = width / columns;
    const instances = Array.from({ length: count }, (_, i) => ({
      name: 'Box',
      layer: '',
      persistentUuid: 'test-' + i,
      initialVariables: [],
      x: (i % columns) * step + (i < count * offscreen ? width * 3 : 0),
      y: Math.floor(i / columns) * step,
      z: 0,
      angle: 0,
      zOrder: 0,
      customSize: true,
      width: step * 0.65,
      height: step * 0.65,
      depth: step * 0.65,
      numberProperties: [],
      stringProperties: [],
    }));
    return gdjs.createProjectData({
      propertiesOverrides: { windowWidth: width, windowHeight: height },
      resources: {
        resources: [
          {
            kind: 'image',
            name: 'albedo',
            file: 'base/GDJS/tests/tests-utils/assets/64x64.jpg',
            metadata: '',
            userAdded: true,
          },
        ],
      },
      layouts: [
        {
          name: 'Profile',
          mangledName: 'Profile',
          r: 25,
          v: 45,
          b: 85,
          renderer3DWorldScale: 100,
          variables: [],
          behaviorsSharedData: [],
          objectsGroups: [],
          usedResources: [{ name: 'albedo' }],
          environmentEffects: [
                {
                  name: 'Sun',
                  effectType: 'Scene3D::DirectionalLight',
                  doubleParameters: {
                    intensity: 1.65,
                    elevation: 45,
                    rotation: 30,
                    shadowDistance: 4000,
                  },
                  stringParameters: {
                    shadowRenderingMode: 'fittedToCameraView',
                    top: 'Z+',
                  },
                  booleanParameters: { isCastingShadow: shadows },
                },
              ],
          layers: [
            {
              name: '',
              visibility: true,
              renderingType: '3d',
              cameraType: 'orthographic',
              isLightingLayer: false,
              followBaseLayerCamera: false,
              cameras: [],
              effects: [],
            },
          ],
          objects: [
            {
              name: 'Box',
              type: 'Scene3D::Cube3DObject',
              variables: [],
              behaviors: [],
              effects: [],
              content,
            },
          ],
          instances,
        },
      ],
    });
  }
  async function profileEffects(scene, measure) {
    const layer = scene.getRenderer().getSceneView3D();
    const view = layer.view;
    const names = [
      'BrightnessAndContrast',
      'HueAndSaturation',
      'Bloom',
      'SSAO',
    ];
    for (const name of names) {
      layer.addEffect({
        name,
        effectType: 'Scene3D::' + name,
        doubleParameters: {},
        booleanParameters: {},
        stringParameters: name === 'SSAO' ? { quality: 'Performance' } : {},
      });
      layer.enableEffect(name, false);
    }
    expect(view.passes.length).to.be(4);
    const [bc, hs, bloom, ao] = names;
    const variants = [
      ['direct', []],
      ['composite', [bc]],
      ['two neutral', [bc, hs]],
      ['bloom', [bloom]],
      ['ambient occlusion', [ao]],
      ['all', names],
      [
        'animated',
        [hs],
        (i) => layer.setEffectDoubleParameter(hs, 'hue', i % 180),
      ],
      ['toggle', [bc], (i) => layer.enableEffect(bc, i % 2 === 0)],
    ];
    for (let round = 0; round < rounds; round++) {
      for (const [variant, enabled, update] of round % 2
        ? variants.slice().reverse()
        : variants) {
        layer.setEffectDoubleParameter(hs, 'hue', 0);
        for (const name of names)
          layer.enableEffect(name, enabled.includes(name));
        expect(view.passes.filter((pass) => pass.enabled).length).to.be(
          enabled.length
        );
        await measure(variant, round, update);
      }
    }
  }

  // Alternate the production renderer and a vertex-color reference path.
  for (const width of full || window.__karma__.config.bothSizes
    ? [1280, 1920]
    : [1280]) {
    for (const [
      count,
      offscreen,
      repeats,
      shadows,
      materialType = 'StandardWithoutMetalness',
    ] of groups ? [[100, 0, 0, true]] : effects
      ? [[100, 0, 0, false]]
      : full
        ? [100, 1000].flatMap((n) =>
            [0, 0.75].flatMap((o) =>
              [0, 1, 6].flatMap((r) => [false, true].map((s) => [n, o, r, s]))
            )
          )
        : [
            [100, 0, 0, false],
            [1000, 0.75, 0, false],
            [100, 0, 1, false],
            [100, 0, 6, true],
            [100, 0, 0, false, 'Basic'],
          ]) {
      it(
        [width, count, offscreen, repeats, shadows, materialType].join('/'),
        async () => {
          const height = (width * 9) / 16;
          const game = new gdjs.RuntimeGame(
            createScene(
              width,
              height,
              count,
              offscreen,
              repeats,
              shadows,
              materialType
            )
          );
          const host = document.createElement('div');
          document.body.appendChild(host);
          const owned = [];
          try {
            await game.getRenderer().createStandardCanvas(host);
            await game._resourcesLoader.loadResources(['albedo'], () => {});
            const scene = new gdjs.RuntimeScene(game);
            scene.loadFromScene(game.getSceneAndExtensionsData('Profile'));
            const pixi = game.getRenderer().getPIXIRenderer();
            const gl = pixi.gl;
            const ext = gl.getExtension('EXT_disjoint_timer_query_webgl2');
            const device = studioDevice(gl);
            expect(gl.drawingBufferWidth).to.be(width);
            expect(gl.drawingBufferHeight).to.be(height);
            const boxes = scene.getInstancesOf('Box');
            expect(boxes.length).to.be(count);
            const meshes = boxes.map(
              (box) => box.get3DRendererObject().children
            );
            const info = {
              width: gl.drawingBufferWidth,
              height: gl.drawingBufferHeight,
              device,
              browser: navigator.userAgent,
              dpr: devicePixelRatio,
              msaa: gl.getContextAttributes().antialias,
              count,
              offscreen,
              repeats,
              shadows,
              materialType,
              warm,
              frames,
            };
            const measure = async (variant, round, update) => {
              const result = await studioMetrics.measure({
                gl,
                ext,
                warm,
                frames,
                render(i) {
                  if (update) update(i < 0 ? warm + i : i);
                  scene.renderAndStep(1000 / 60);
                },
              });
              const geometryCount = new Set(
                meshes.flat().map((m) => m.geometry)
              ).size;
              const materialCount = new Set(
                meshes.flat().map((m) => m.material)
              ).size;
              window.__karma__.info({
                timing: {
                  ...info,
                  variant,
                  round,
                  geometryCount,
                  materialCount,
                  ...result,
                },
              });
            };
            if (groups) {
              const world = scene.getRenderer().getSceneView3D();
              const data = game.getSceneData('Profile').layers[0];
              const pixels = new Uint8Array(width * height * 4);
              let reference;
              let baseline;
              // The probe runs outside the measured interval. Restore native GL
              // methods before sampling CPU and GPU times.
              function probe() {
                const counts = { draws: 0, framebufferAllocations: 0 };
                const methods = ['drawElements', 'drawArrays', 'drawArraysInstanced', 'drawElementsInstanced', 'createFramebuffer'];
                const originals = methods.map(name => gl[name]);
                try {
                  methods.forEach((name, index) => {
                    gl[name] = function (...args) {
                      if (name === 'createFramebuffer') ++counts.framebufferAllocations;
                      else ++counts.draws;
                      return originals[index].apply(this, args);
                    };
                  });
                  scene.render();
                } finally {
                  methods.forEach((name, index) => { gl[name] = originals[index]; });
                }
                return counts;
              }
              for (let round = 0; round < rounds; ++round) {
                const order = [1, 4, 16];
                for (let j = 0; j < 3; ++j) {
                  const size = order[(round + j) % 3];
                  while (world.groups.size < size)
                    scene.addLayer({ ...data, name: 'Group' + world.groups.size });
                  boxes.forEach((box, index) => {
                    const group = Math.floor(index * size / boxes.length);
                    box.setLayer(group === 0 ? '' : 'Group' + group);
                  });
                  while (world.groups.size > size)
                    scene.removeLayer('Group' + (world.groups.size - 1));
                  expect(world.groups.size).to.be(size);
                  expect(scene.getRenderer().getSceneView3D()).to.be(world);
                  expect(scene.getRenderer().getRendererObject().children.filter(
                    child => child instanceof PIXI3D.View3D)).to.have.length(1);
                  scene.renderAndStep(1000 / 60);
                  const counters = probe();
                  expect(counters.draws).to.be.greaterThan(0);
                  gl.readPixels(0, 0, width, height, gl.RGBA, gl.UNSIGNED_BYTE, pixels);
                  expect(gl.getError()).to.be(gl.NO_ERROR);
                  studioMetrics.requireContent(pixels);
                  if (!reference) {
                    reference = pixels.slice();
                    baseline = counters;
                  }
                  const difference = studioMetrics.compare(reference, pixels, width, height);
                  expect(difference.max).to.be(0);
                  expect(difference.alphaMax).to.be(0);
                  expect(counters.draws).to.be(baseline.draws);
                  expect(counters.framebufferAllocations).to.be(0);
                  Object.assign(info, counters, {
                    groupCount: size, views: 1, passes: world.view.passes.length,
                    sampleCount: gl.getParameter(gl.SAMPLES), shadowQuality: world.view.shadowQuality,
                    shadowFilter: world.view.shadowFilter, maxChannelDifference: difference.max,
                  });
                  await measure('groups-' + size, round);
                }
              }
              scene.unloadScene();
              expect(scene.getRenderer().getSceneView3D()).to.be(null);
              return;
            }
            if (effects) {
              await profileEffects(scene, measure);
              return;
            }
            await measure('white', 0);
            for (const box of boxes) box.setColor('64;96;176');
            const actual = meshes.map((row) =>
              row.map((m) => ({ geometry: m.geometry, material: m.material }))
            );
            const tint = [64, 96, 176].map((v) => PIXI3D.srgbToLinear(v / 255));
            const reference = actual.map((row) =>
              row.map(({ geometry, material }, j) => {
                const uvs = new Float32Array(geometry.uvs);
                if (j < repeats) {
                  // All test cubes are uniform, upright and use one square source.
                  const size =
                    boxes[0].getWidth() / material.textures.baseColor.width;
                  for (let k = 0; k < uvs.length; k += 2) {
                    uvs[k] *= size;
                    uvs[k + 1] = (uvs[k + 1] - 1) * size;
                  }
                }
                // Native geometry normally stores padded, signed-normalized XYZW.
                // Decode to the original XYZ before constructing a second geometry.
                const packed = geometry.normals;
                const normals =
                  packed instanceof Int16Array
                    ? Float32Array.from(
                        { length: 12 },
                        (_, i) => packed[i + Math.floor(i / 3)] / 32767
                      )
                    : packed.slice();
                const dynamic = new PIXI3D.Geometry3D({
                  positions: geometry.positions.slice(),
                  normals,
                  indices: geometry.indices.slice(),
                  uvs,
                  colors: new Float32Array(
                    Array(4)
                      .fill([...tint, 1])
                      .flat()
                  ),
                  dynamic: true,
                });
                owned.push(dynamic);
                const shared = game.getImageManager().getMaterial3D('albedo', {
                  vertexColors: true,
                  repeat: j < repeats,
                  forceBasicMaterial: materialType === 'Basic',
                  useTransparentTexture: false,
                });
                expect(shared.constructor).to.be(material.constructor);
                return { geometry: dynamic, material: shared };
              })
            );
            const select = (candidate) => {
              const selected = candidate ? actual : reference;
              meshes.forEach((row, i) =>
                row.forEach((mesh, j) => {
                  mesh.geometry = selected[i][j].geometry;
                  mesh.material = selected[i][j].material;
                })
              );
            };
            function pixels(candidate) {
              select(candidate);
              scene.renderAndStep(1000 / 60);
              const data = new Uint8Array(
                gl.drawingBufferWidth * gl.drawingBufferHeight * 4
              );
              gl.readPixels(
                0,
                0,
                gl.drawingBufferWidth,
                gl.drawingBufferHeight,
                gl.RGBA,
                gl.UNSIGNED_BYTE,
                data
              );
              return data;
            }
            const a = pixels(false),
              b = pixels(true);
            studioMetrics.requireContent(a);
            studioMetrics.requireContent(b);
            let delta = 0;
            for (let i = 0; i < a.length; i += 4) {
              for (let c = 0; c < 4; c++)
                delta = Math.max(delta, Math.abs(a[i + c] - b[i + c]));
            }
            console.log('Pixel delta', count, repeats, materialType, delta);
            expect(delta).to.be.lessThan(3);
            for (let round = 0; round < rounds; round++) {
              for (const candidate of round % 2
                ? [true, false]
                : [false, true]) {
                select(candidate);
                await measure(candidate ? 'material' : 'vertex', round);
              }
            }
            select(true);
          } finally {
            game.dispose(true);
            for (const geometry of owned)
              if (geometry.buffers) geometry.destroy(true);
            host.remove();
          }
        }
      );
    }
  }
});
