// An opt-in visual lab. The regular snapshot suite and its baselines stay untouched.
describe('3D quality studio', function () {
  this.timeout(120000);
  const width = 1280,
    height = 720;

  function fixture(view) {
    const materials = new Set(),
      geometries = new Set(),
      textures = new Set();
    const root = new PIXI3D.Container3D();
    view.root.addChild(root);
    function paint(baseColor, roughness = 0.6, metallic = 0, options = {}) {
      const material = new PIXI3D.Material3D({
        baseColor,
        roughness,
        metallic,
        ...options,
      });
      materials.add(material);
      return material;
    }
    function add(geometry, material, x, y, z, sx = 1, sy = 1, sz = 1) {
      geometries.add(geometry);
      const mesh = new PIXI3D.Mesh3D({
        geometry,
        material,
        castShadow: true,
        receiveShadow: true,
      });
      mesh.position.set(x, y, z);
      mesh.scale.set(sx, sy, sz);
      root.addChild(mesh);
      return mesh;
    }
    const cube = new PIXI3D.CubeGeometry({ width: 1, height: 1, depth: 1 });
    const ball = new PIXI3D.SphereGeometry({
      radius: 1,
      widthSegments: 80,
      heightSegments: 48,
    });
    const cylinder = new PIXI3D.CylinderGeometry({
      radiusTop: 1,
      radiusBottom: 1,
      height: 1,
      radialSegments: 112,
    });
    const box = (...args) => add(cube, ...args);
    const disc = (m, x, y, z, r, h) => add(cylinder, m, x, y, z, r, h, r);
    const ring = (m, x, y, z, r, t) =>
      add(
        new PIXI3D.TorusGeometry({
          radius: r,
          tube: t,
          tubularSegments: 120,
          radialSegments: 20,
        }),
        m,
        x,
        y,
        z
      );

    // Seeded, neutral albedo detail. No baked shadows, highlights or JPEG artifacts.
    function surface(wood) {
      let seed = 713;
      const noise = () =>
        (seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 4294967296 -
        0.5;
      const canvas = document.createElement('canvas');
      canvas.width = canvas.height = 512;
      const ctx = canvas.getContext('2d'),
        image = ctx.createImageData(512, 512);
      for (let y = 0; y < 512; y++)
        for (let x = 0; x < 512; x++) {
          const f = x + 0.9 * Math.sin(y / 46) + 3 * Math.sin(y / 111 + x / 35);
          const grain = wood
            ? 204 +
              18 * Math.sin(f * 0.22) +
              9 * Math.sin(f * 1.85) +
              20 * noise()
            : 232 +
              17 * noise() +
              4 * Math.sin(x / 42 + y / 63) +
              3 * Math.sin(y / 7 + Math.sin(x / 19));
          const i = (y * 512 + x) * 4;
          image.data[i] = image.data[i + 1] = image.data[i + 2] = grain;
          image.data[i + 3] = 255;
        }
      ctx.putImageData(image, 0, 0);
      const t = PIXI.Texture.from(canvas, true);
      textures.add(t);
      return t;
    }
    // Rotate a vertical profile around Y. Smooth normals include the radial grooves.
    function vessel(m, x, y, z, profile, flutes = 0) {
      // Interpolate the body only. Preserve the sharp rim and interior.
      const knots = profile;
      profile = [];
      for (let j = 0; j < knots.length - 1; j++) {
        const a = knots[Math.max(0, j - 1)],
          b = knots[j],
          c = knots[j + 1],
          d = knots[Math.min(j + 2, knots.length - 1)];
        const steps = j >= 1 && c[1] > b[1] && d[1] >= c[1] ? 6 : 1;
        for (let k = 0; k < steps; k++) {
          const t = k / steps;
          profile.push(
            b.map(
              (v, i) =>
                v +
                0.5 *
                  t *
                  (c[i] -
                    a[i] +
                    t *
                      (2 * a[i] -
                        5 * v +
                        4 * c[i] -
                        d[i] +
                        t * (-a[i] + 3 * v - 3 * c[i] + d[i])))
            )
          );
        }
      }
      profile.push(knots[knots.length - 1]);
      const positions = [],
        normals = [],
        indices = [],
        uvs = [],
        n = 192;
      for (let row = 0; row < profile.length; row++) {
        const [r, h] = profile[row],
          a = profile[Math.max(0, row - 1)],
          b = profile[Math.min(profile.length - 1, row + 1)];
        for (let i = 0; i <= n; i++) {
          const t = (i * 2 * Math.PI) / n,
            c = Math.cos(t),
            s = Math.sin(t);
          const k = 1 + 0.012 * Math.sin(flutes * t),
            slope = (0.012 * flutes * Math.cos(flutes * t)) / k;
          const dy = b[1] - a[1],
            dr = (b[0] - a[0]) * k,
            inv = 1 / Math.hypot(dy, dy * slope, dr);
          positions.push(r * k * c, h, r * k * s);
          normals.push(
            (c + s * slope) * dy * inv,
            -dr * inv,
            (s - c * slope) * dy * inv
          );
          uvs.push(i / n, row / (profile.length - 1));
          if (i < n && row > 0) {
            const j = (row - 1) * (n + 1) + i;
            indices.push(j, j + n + 1, j + 1, j + 1, j + n + 1, j + n + 2);
          }
        }
      }
      return add(
        new PIXI3D.Geometry3D({
          positions: new Float32Array(positions),
          normals: new Float32Array(normals),
          uvs: new Float32Array(uvs),
          indices: new Uint16Array(indices),
        }),
        m,
        x,
        y,
        z
      );
    }
    const sun = new PIXI3D.DirectionalLight({
      intensity: 3.2,
      color: 0xffedd6,
      castShadow: true,
      shadow: { bounds: PIXI3D.Box.fromCenterSize({ x: 0, y: 1.5, z: 0 }, 10) },
    });
    sun.position.set(-5, 7, 4);
    sun.lookAt({ x: 0, y: 0, z: 0 });
    root.addChild(sun);
    view.shadowQuality = 'high';
    view.shadowFilter = 'pcf-high';
    view.environment = {
      skyColor: 0xe5f1ff,
      groundColor: 0xc9b19a,
      intensity: 0.57,
    };
    view.camera.mode = 'perspective';
    view.camera.near = 0.1;
    view.camera.far = 70;
    view.camera.fov = 32;
    const gold = paint(0xe4a74e, 0.24, 0.88),
      black = paint(0x252727, 0.45, 0.38);
    const lamp = paint(0xffdda3, 0.32, 0, {
      emissive: { color: 0xffb853, strength: 5 },
    });
    const plaster = surface(false),
      oak = surface(true);
    const stone = paint(0xf0ddbe, 0.78, 0, { baseColorTexture: plaster });
    const wall = paint(0xdec8ad, 0.89, 0, { baseColorTexture: plaster });
    const wood = paint(0xa15a34, 0.58, 0, { baseColorTexture: oak });
    const green = paint(0x166161, 0.23, 0.12),
      clay = paint(0xc85836, 0.76),
      ivory = paint(0xfff6db, 0.28);
    function gallery() {
      view.camera.position.set(3.6, 3.15, 8.8);
      view.camera.lookAt({ x: 0, y: 1.48, z: 0 });
      box(wall, 0, 3, -2.4, 22, 7, 0.28);
      box(
        paint(0x194549, 0.82, 0, { baseColorTexture: plaster }),
        -3.55,
        3,
        -2.15,
        3.4,
        7,
        0.3
      );
      for (let i = 0; i < 22; i++)
        box(wood, 1.95 + i * 0.19, 3, -2.05, 0.102, 6, 0.31);
      box(lamp, 1.8, 3, -2.09, 0.032, 6, 0.08);
      for (let i = -5; i <= 5; i++)
        for (let j = -2; j <= 3; j++)
          box(stone, i * 1.6, -0.09, j * 1.6, 1.592, 0.18, 1.592);
      box(black, 0, -0.22, 0, 20, 0.12, 14);
      // Recessed bronze sun dial and a luminous inset in the wall.
      const coin = disc(gold, -0.67, 2.13, -2.15, 1.39, 0.09);
      coin.rotation.x = Math.PI / 2;
      const face = disc(
        paint(0xb35432, 0.82, 0, { baseColorTexture: plaster }),
        -0.67,
        2.13,
        -2.085,
        1.33,
        0.08
      );
      face.rotation.x = Math.PI / 2;
      ring(lamp, -0.67, 2.13, -2.026, 1.29, 0.014).rotation.x = Math.PI / 2;
      for (const [x, z, r, h] of [
        [-0.55, 0.15, 0.91, 1.09],
        [1.25, 0.08, 0.69, 0.74],
        [-2.1, 0.17, 0.54, 0.58],
      ]) {
        disc(black, x, 0.045, z, r * 0.92, 0.09);
        disc(stone, x, h / 2 + 0.045, z, r, h - 0.09);
        ring(gold, x, h - 0.08, z, r, 0.013);
        disc(gold, x, h + 0.008, z, r * 0.9, 0.016);
        disc(stone, x, h + 0.029, z, r * 0.89, 0.029);
      }
      vessel(
        green,
        -0.55,
        1.134,
        0.15,
        [
          [0.31, 0],
          [0.36, 0.035],
          [0.41, 0.13],
          [0.51, 0.42],
          [0.54, 0.64],
          [0.51, 0.82],
          [0.42, 1],
          [0.27, 1.16],
          [0.19, 1.25],
          [0.18, 1.54],
          [0.21, 1.58],
          [0.21, 1.62],
          [0.16, 1.62],
          [0.14, 1.55],
          [0.14, 1.26],
          [0.01, 1.22],
        ],
        32
      );
      ring(gold, -0.55, 2.74, 0.15, 0.207, 0.018);
      vessel(clay, 1.25, 0.784, 0.08, [
        [0.25, 0],
        [0.33, 0.045],
        [0.48, 0.21],
        [0.52, 0.39],
        [0.48, 0.53],
        [0.36, 0.64],
        [0.23, 0.72],
        [0.22, 0.79],
        [0.17, 0.79],
        [0.16, 0.74],
        [0.16, 0.63],
        [0.01, 0.57],
      ]);
      vessel(ivory, -2.1, 0.624, 0.17, [
        [0.17, 0],
        [0.21, 0.045],
        [0.23, 0.21],
        [0.26, 0.59],
        [0.24, 0.76],
        [0.16, 0.91],
        [0.11, 0.98],
        [0.11, 1.2],
        [0.085, 1.2],
        [0.08, 1.1],
        [0.01, 1.07],
      ]);
      add(ball, gold, 0.48, 0.258, 1.28, 0.258, 0.258, 0.258);
      // Narrow louvers at the side cast long oblique shadows.
      for (let i = 0; i < 11; i++)
        box(wood, -5, 3, i * 0.61 - 1, 0.18, 7, 0.14);
    }
    function moveCamera(distance) {
      view.camera.position.set(0.16 * distance, 2.15, distance);
      view.camera.lookAt({ x: 0, y: 1.7, z: 0 });
    }
    function courtyard() {
      view.camera.fov = 40;
      moveCamera(10.5);
      view.background = {
        skyColor: 0x489bde,
        groundColor: 0xd6efff,
        intensity: 1,
      };
      sun.shadow.bounds = undefined;
      sun.shadow.cascades = 3;
      sun.shadow.maxDistance = 30;
      sun.shadow.lambda = 0.5;

      // A paved walk, with exposed joints to show contact and distance filtering.
      box(wall, 0, -0.14, 4, 24, 0.2, 26);
      for (let i = -3; i <= 3; i++)
        for (let j = -3; j <= 7; j++)
          box(stone, i * 2, -0.05, j * 2, 1.986, 0.1, 1.986);
      const stucco = paint(0xc35a35, 0.94, 0, { baseColorTexture: plaster });
      box(wall, 0, 1.45, -7, 24, 3, 0.7);
      box(stucco, -2.3, 2.45, -6, 10, 5, 1);
      box(wall, 5.4, 1.9, -4.6, 4.4, 3.8, 1);
      // Open timber pergola. The crosspieces throw stripes over the paving.
      for (const x of [-6.4, -3.4]) {
        box(wood, x, 3.68, 3.2, 0.2, 0.24, 17);
        for (let i = 0; i < 6; i++)
          box(wall, x, 1.78, -4.8 + i * 3.2, 0.38, 3.56, 0.38);
      }
      for (let i = 0; i < 34; i++)
        box(wood, -4.9, 3.91, -5 + i * 0.5, 4.2, 0.22, 0.12);

      // Clipped cypresses behind a long, slatted bench.
      const foliage = paint(0x385239, 1);
      box(stucco, 5.8, 0.72, 4, 0.6, 1.5, 17);
      for (const [z, h] of [
        [-2.9, 4.6],
        [-1.4, 3.3],
        [3, 4],
        [8, 3],
      ]) {
        disc(wood, 4.8, 0.5, z, 0.11, 1);
        add(ball, foliage, 4.8, 0.55 + h / 2, z, 0.68, h / 2, 0.68);
      }
      for (const z of [-2, 1]) box(black, 3.55, 0.22, z, 0.74, 0.44, 0.12);
      for (let i = 0; i < 6; i++)
        box(wood, 3.2 + i * 0.14, 0.48, -0.5, 0.12, 0.08, 4);

      // A suspended enamel sphere inside a polished sun ring.
      disc(wall, 0, 0.1, 0, 1.83, 0.2);
      disc(green, 0, 0.33, 0, 1.58, 0.26);
      ring(gold, 0, 0.42, 0, 1.58, 0.015);
      ring(gold, 0, 1.93, 0, 1.28, 0.2).rotation.x = Math.PI / 2;
      ring(lamp, 0, 1.93, 0, 1.08, 0.018).rotation.x = Math.PI / 2;
      disc(gold, 0, 2.71, 0, 0.016, 0.66);
      add(ball, green, 0, 1.87, 0, 0.55, 0.55, 0.55);
    }
    function calibration() {
      sun.color = 0xffffff;
      view.environment = {
        skyColor: 0xffffff,
        groundColor: 0xaaaaaa,
        intensity: 0.53,
      };
      view.camera.position.set(0, 2.2, 9);
      view.camera.lookAt({ x: 0, y: 1.65, z: 0 });
      const gray = paint(0x808080, 0.95);
      box(gray, 0, 2, -1.1, 18, 9, 0.1);
      box(gray, 0, -0.05, 0, 18, 0.1, 12);
      for (let row = 0; row < 2; row++)
        for (let i = 0; i < 6; i++) {
          const x = (i - 2.5) * 1.22,
            y = 0.5 + row * 1.16;
          add(
            ball,
            paint(row ? 0xe9bf7a : 0xc3c3c3, 0.06 + 0.18 * i, row),
            x,
            y,
            0,
            0.5,
            0.5,
            0.5
          );
        }
      for (let i = 0; i < 11; i++) {
        const color = Math.round(i * 25.5) * 0x010101;
        box(paint(color, 1), (i - 5) * 0.67, 2.7, 0, 0.64, 0.54, 0.1);
      }
      [
        0xed3434, 0xf5ac30, 0xffe157, 0x39b777, 0x3f9dce, 0x3b52be, 0xbd4b86,
        0xe3ae8b, 0x8e5540, 0x513126,
      ].forEach((c, i) =>
        box(paint(c, 0.9), (i - 4.5) * 0.734, 3.33, 0, 0.71, 0.58, 0.1)
      );
      box(lamp, 0, 2.27, 0.04, 7.34, 0.038, 0.05);
    }
    return {
      gallery,
      calibration,
      courtyard,
      moveCamera,
      sun,
      dispose() {
        root.removeFromParent();
        root.destroy({ children: true, geometry: false, material: false });
        for (const g of geometries) g.destroy(true);
        for (const m of materials) m.destroy();
        for (const t of textures) t.destroy(true);
      },
    };
  }

  const bc = 'BrightnessAndContrast',
    hs = 'HueAndSaturation';
  function effect(type, numbers, strings = {}) {
    return {
      name: type,
      effectType: 'Scene3D::' + type,
      doubleParameters: numbers,
      stringParameters: strings,
      booleanParameters: {},
    };
  }

  function createStudioLayer(game, lightingEffects = []) {
    const scene = new gdjs.RuntimeScene(game);
    scene.addLayer({
      name: '',
      renderingType: '3d',
      visibility: true,
      cameras: [],
      ambientLightColorR: 0,
      ambientLightColorG: 0,
      ambientLightColorB: 0,
      isLightingLayer: false,
      followBaseLayerCamera: false,
      effects: [],
    });
    const layer = scene.getRenderer().getSceneView3D();
    layer.initializeEnvironment([
      ...lightingEffects,
      effect(bc, { brightness: 0, contrast: 0 }),
      effect(hs, { hue: 0, saturation: 0 }),
    ]);
    layer.updateEnvironment();
    const view = layer.view;
    view.visible = true;
    view.setSize(width, height);
    return layer;
  }

  function lightingEffects() {
    return [
      effect('ToneMapping', { exposure: 1 }, { mode: 'ACES' }),
      effect(
        'SSAO',
        { radius: 32, intensity: 1.2, maxDistance: 44.8 },
        { quality: 'Medium' }
      ),
      effect('Bloom', { strength: 0.55, radius: 0.45, threshold: 1.1 }),
    ];
  }

  const courtyardMode = window.__karma__.config.courtyard;
  if (courtyardMode) {
    const sizes =
      window.__karma__.config.bothSizes || courtyardMode === 'full'
        ? [720, 1080]
        : [720];
    for (const height of sizes) {
      it('moving courtyard ' + height + 'p', async function () {
        this.timeout(1800000);
        const width = (height * 16) / 9;
        const game = gdjs.getPixiRuntimeGame({
          propertiesOverrides: { windowWidth: width, windowHeight: height },
        });
        const host = document.createElement('div');
        document.body.appendChild(host);
        let studio, layer;
        try {
          await game.getRenderer().createStandardCanvas(host);
          layer = createStudioLayer(game, lightingEffects());
          layer.enableEffect(bc, false);
          layer.enableEffect(hs, false);
          const view = layer.view;
          view.setSize(width, height);
          studio = fixture(view);
          studio.courtyard();
          await runCourtyard({
            pixi: game.getRenderer().getPIXIRenderer(),
            view,
            studio,
            layer,
            width,
            height,
            mode: courtyardMode,
          });
        } finally {
          studio?.dispose();
          layer?.getRuntimeScene().removeLayer('');
          game.dispose(true);
          host.remove();
        }
      });
    }
    return;
  }

  it('matches display-space grading of an unlit RGBA chart', async () => {
    const game = gdjs.getPixiRuntimeGame({
      propertiesOverrides: { windowWidth: width, windowHeight: height },
    });
    const host = document.createElement('div');
    document.body.appendChild(host);
    const target = PIXI.RenderTexture.create({ width, height });
    const chart = new PIXI3D.Container3D();
    const geometry = new PIXI3D.PlaneGeometry();
    let layer;
    let gpuRenderer, staging;
    try {
      await game.getRenderer().createStandardCanvas(host);
      layer = createStudioLayer(game);
      if (window.__karma__.config.webgpuProbe) {
        if (!navigator.gpu) throw new Error('WebGPU is unavailable');
        const renderer = new PIXI.WebGPURenderer();
        await renderer.init({ width, height });
        gpuRenderer = renderer;
        const { adapter, device } = renderer.gpu;
        console.log(
          'WebGPU adapter',
          adapter.info?.vendor,
          adapter.info?.architecture
        );
        staging = device.createBuffer({
          size: width * 4,
          usage: GPUBufferUsage.COPY_DST | GPUBufferUsage.MAP_READ,
        });
      }
      const pixi = gpuRenderer || game.getRenderer().getPIXIRenderer();
      if (gpuRenderer) verifyStudioDevice(gpuRenderer.gpu.adapter.info?.vendor);
      else studioDevice(pixi.gl);
      const view = layer.view;
      const patches = [
        [0x000000],
        [0x080808],
        [0x404040],
        [0x606060],
        [0x808080],
        [0xa0a0a0],
        [0xc0c0c0],
        [0xffffff],
        [0xff0000],
        [0x00ff00],
        [0x0000ff],
        [0xe3ae8b],
        [0x8e5540],
        [0xff8030, 0.25],
        [0xff0000, 1 / 255],
        [0xffffff, 0],
        ...Array.from({ length: 256 }, (_, i) => [i * 0x010101]),
      ];
      const halfWidth = patches.length / 2;
      view.camera.useOrthographic(halfWidth);
      view.camera.position.set(0, 0, 5);
      view.camera.lookAt({ x: 0, y: 0, z: 0 });
      view.root.addChild(chart);
      patches.forEach(([baseColor, alpha = 1], i) => {
        const material = new PIXI3D.FlatMaterial({
          baseColor,
          alpha,
          alphaMode: alpha === 1 ? 'opaque' : 'blend',
        });
        const mesh = new PIXI3D.Mesh3D({ geometry, material });
        mesh.position.set(i + 0.5 - halfWidth, 0, 0);
        chart.addChild(mesh);
      });

      const row = new Uint8Array(width * 4);
      async function readRow() {
        if (gpuRenderer) {
          const device = pixi.gpu.device;
          const texture = pixi.texture.getGpuSource(target.source);
          const encoder = device.createCommandEncoder();
          encoder.copyTextureToBuffer(
            { texture, origin: [0, height / 2, 0] },
            { buffer: staging, bytesPerRow: width * 4 },
            [width, 1, 1]
          );
          device.queue.submit([encoder.finish()]);
          await staging.mapAsync(GPUMapMode.READ);
          row.set(new Uint8Array(staging.getMappedRange()));
          staging.unmap();
          // GPUTexture copies expose the target's native byte order.
          if (texture.format === 'bgra8unorm') {
            for (let i = 0; i < row.length; i += 4) {
              const blue = row[i];
              row[i] = row[i + 2];
              row[i + 2] = blue;
            }
          } else expect(texture.format).to.be('rgba8unorm');
        } else {
          const gl = pixi.gl;
          gl.readPixels(
            0,
            height / 2,
            width,
            1,
            gl.RGBA,
            gl.UNSIGNED_BYTE,
            row
          );
        }
      }
      async function check({
        hue = 0,
        saturation = 0,
        brightness = 0,
        contrast = 0,
        hueFirst = false,
      }) {
        layer.setEffectsOrder(hueFirst ? [hs, bc] : [bc, hs]);
        layer.setEffectDoubleParameter(hs, 'hue', hue);
        layer.setEffectDoubleParameter(hs, 'saturation', saturation);
        layer.setEffectDoubleParameter(bc, 'brightness', brightness);
        layer.setEffectDoubleParameter(bc, 'contrast', contrast);
        pixi.render({
          container: view,
          target,
          clear: true,
          clearColor: [0, 0, 0, 0],
          flipY: true,
        });
        await readRow();
        // After-curve targets clamp premultiplied channels between passes.
        const clamp = (v) => Math.max(0, Math.min(1, v));
        // A third-turn hue rotation is exactly a channel permutation.
        function rotate([r, g, b]) {
          const rgb =
            hue === 120 ? [b, r, g] : hue === -120 ? [g, b, r] : [r, g, b];
          const mean = (r + g + b) / 3;
          return rgb.map((v) => clamp(mean + (v - mean) * (1 + saturation)));
        }
        const ramp = [];
        patches.forEach(([color, alpha = 1], i) => {
          const rgb = [16, 8, 0].map(
            (shift) => (((color >> shift) & 255) / 255) * alpha
          );
          const adjust = (channels) =>
            channels.map((v) => {
              if (!alpha) return 0;
              const bright = v / alpha + brightness;
              return clamp(((bright - 0.5) * (1 + contrast) + 0.5) * alpha);
            });
          const graded = hueFirst ? adjust(rotate(rgb)) : rotate(adjust(rgb));
          const expected = [...graded, alpha].map((v) => Math.round(v * 255));
          const offset = 4 * Math.floor(((i + 0.5) * width) / patches.length);
          const actual = row.subarray(offset, offset + 4);
          if (i >= patches.length - 256) ramp.push(actual[0]);
          // Allow two byte levels for RGB rounding across passes. Alpha is exact.
          if (
            expected.some((v, c) => Math.abs(v - actual[c]) > (c === 3 ? 0 : 2))
          ) {
            throw new Error(
              `Patch ${i} (${hue}, ${saturation}, ${brightness}, ${contrast}, hueFirst=${hueFirst}) expected ${expected}, got ${actual}`
            );
          }
        });
        expect(ramp.every((v, i) => !i || v >= ramp[i - 1])).to.be(true);
        const steps = new Set(ramp).size;
        const endpoints = ramp.filter((v) => v === 0 || v === 255).length;
        console.log('Gray ramp steps and endpoints', steps, endpoints);
        if (!contrast && !brightness) expect(steps).to.be(256);
        if (contrast === 1) {
          // The exact 8-bit transform is clamp(2*i - 127.5). Inputs
          // 64 and 191 land on half-code ties next to black and white.
          // Check every code, allowing either nearest integer at a tie.
          console.log(
            'Contrast boundary codes',
            ...ramp.slice(63, 66),
            ...ramp.slice(190, 193)
          );
          ramp.forEach((value, i) => {
            const exact = Math.min(255, Math.max(0, 2 * i - 127.5));
            if (Math.abs(value - exact) > 0.5)
              throw new Error(
                `Contrast input ${i} expected nearest code to ${exact}, got ${value}`
              );
          });
          const tiesAtLimit =
            Number(ramp[64] === 0) + Number(ramp[191] === 255);
          expect(steps).to.be(130 - tiesAtLimit);
          expect(endpoints).to.be(128 + tiesAtLimit);
        }
      }
      await check({});
      await check({ hue: 120 });
      await check({ hue: -120 });
      await check({ saturation: -1 });
      await check({ saturation: 1 });
      await check({ contrast: 1 });
      // Clipping negative values between passes makes their order observable.
      for (const hueFirst of [false, true])
        await check({
          brightness: -0.12,
          contrast: 0.5,
          saturation: -0.5,
          hueFirst,
        });

      // Also verify the two content-relative shaders against uncomposited
      // RGBA data. A black or uncompiled filter must never pass this check.
      const scene = new gdjs.RuntimeScene(game);
      scene.addLayer({
        name: 'grain',
        renderingType: '2d',
        visibility: true,
        cameras: [],
        effects: [],
        ambientLightColorR: 0,
        ambientLightColorG: 0,
        ambientLightColorB: 0,
        isLightingLayer: false,
        followBaseLayerCamera: false,
      });
      const grainLayer = scene.getLayer('grain');
      const container = grainLayer.getRendererObject();
      container.filterArea = new PIXI.Rectangle(0, 0, width, height);
      const panel = new PIXI.Graphics()
        .rect(width / 4, 0, width / 2, height)
        .fill({ color: 0x00ff00, alpha: 0.5 });
      container.addChild(panel);
      try {
        for (const name of ['CRT', 'OldFilm']) {
          grainLayer.addEffect({
            name,
            effectType: name,
            stringParameters: {},
            booleanParameters: {},
            doubleParameters: { animationFrequency: 0, noise: 0.3 },
          });
          try {
            const filter = grainLayer.getRendererEffects()[name].pixiFilter;
            filter.seed = 0.375;
            pixi.render({
              container,
              target,
              clear: true,
              clearColor: [0, 0, 0, 0],
            });
            await readRow();
            const greens = new Set();
            for (let x = 0; x < width; x++) {
              const index = x * 4;
              if (x < width / 4 || x >= (width * 3) / 4) {
                if (
                  row[index] ||
                  row[index + 1] ||
                  row[index + 2] ||
                  row[index + 3]
                )
                  throw Error(name + ' leaked outside content at ' + x);
              } else {
                if (Math.abs(row[index + 3] - 127.5) > 0.5)
                  throw Error(
                    name + ' changed alpha at ' + x + ' to ' + row[index + 3]
                  );
                greens.add(row[index + 1]);
              }
            }
            expect(greens.size).to.be.above(12);
          } finally {
            grainLayer.removeEffect(name);
          }
        }
      } finally {
        panel.destroy();
        grainLayer.getRenderer().destroy();
      }
    } finally {
      chart.destroy({ children: true, material: true });
      geometry.destroy(true);
      target.destroy(true);
      if (layer) layer.getRuntimeScene().removeLayer('');
      staging?.destroy();
      gpuRenderer?.destroy();
      game.dispose(true);
      host.remove();
    }
  });

  for (const name of ['gallery', 'calibration', 'courtyard']) {
    it('renders ' + name + ' with isolated color passes', async () => {
      const game = gdjs.getPixiRuntimeGame({
        propertiesOverrides: { windowWidth: width, windowHeight: height },
      });
      const host = document.createElement('div');
      document.body.appendChild(host);
      let studio, renderer;
      try {
        await game.getRenderer().createStandardCanvas(host);
        const layer = createStudioLayer(game, lightingEffects());
        renderer = layer;
        const view = layer.view,
          pixi = game.getRenderer().getPIXIRenderer();
        studioDevice(pixi.gl);
        studio = fixture(view);
        studio[name]();
        expect(view.toneMapping).to.be('aces');
        const gl = pixi.gl;
        const read = new Uint8Array(width * height * 4);
        const capture = (variant) => {
          pixi.render({ container: view, clear: true });
          const canvas = pixi.canvas;
          expect(canvas.width).to.be(width);
          expect(canvas.height).to.be(height);
          gl.readPixels(0, 0, width, height, gl.RGBA, gl.UNSIGNED_BYTE, read);
          window.__karma__.info({
            studio: {
              name: name + '-' + variant,
              data: canvas.toDataURL('image/png').split(',')[1],
            },
          });
          return read;
        };
        function compare(a, b) {
          let changed = 0,
            max = 0;
          for (let i = 0; i < a.length; i += 4) {
            const delta = Math.max(
              Math.abs(a[i] - b[i]),
              Math.abs(a[i + 1] - b[i + 1]),
              Math.abs(a[i + 2] - b[i + 2])
            );
            if (delta > 2) changed++;
            max = Math.max(delta, max);
          }
          return { changed, max };
        }
        layer.enableEffect(hs, false);
        layer.enableEffect(bc, false);
        layer.enableEffect('SSAO', false);
        layer.enableEffect('Bloom', false);
        expect(view.passes.length).to.be(4);
        // Vary the two lights independently before comparing complete presets.
        // Keep the camera, material response, light direction and exposure fixed.
        const sunPower = studio.sun.intensity;
        const skyPower = view.environment.intensity;
        for (const [label, direct, sky, curve] of [
          ['control', 1.2, 0.35, 'None'],
          ['balanced', 1.65, 0.45, 'ACES'],
          ['sun-only', 2.75, 0.45, 'ACES'],
          ['sky-only', 1.65, 0.7, 'ACES'],
          ['daylight', 2.75, 0.7, 'ACES'],
        ]) {
          // Let Karma drain large PNGs between synchronous WebGL readbacks.
          await new Promise((resolve) => setTimeout(resolve, 0));
          studio.sun.intensity = direct;
          view.environment.intensity = sky;
          layer.setEffectStringParameter('ToneMapping', 'mode', curve);
          expect(view.toneMapping).to.be(curve.toLowerCase());
          const raw = capture('preset-' + label).slice();
          if (label.endsWith('-only')) continue;
          layer.enableEffect(bc, true);
          layer.enableEffect(hs, true);
          layer.setEffectDoubleParameter(bc, 'brightness', 0.05);
          layer.setEffectDoubleParameter(bc, 'contrast', 0.2);
          layer.setEffectDoubleParameter(hs, 'hue', 30);
          layer.setEffectDoubleParameter(hs, 'saturation', 0.3);
          expect(
            compare(raw, capture('graded-' + label)).changed
          ).to.be.greaterThan(1000);
          layer.enableEffect(bc, false);
          layer.enableEffect(hs, false);
        }
        layer.setEffectDoubleParameter(bc, 'brightness', 0);
        layer.setEffectDoubleParameter(bc, 'contrast', 0);
        layer.setEffectDoubleParameter(hs, 'hue', 0);
        layer.setEffectDoubleParameter(hs, 'saturation', 0);
        studio.sun.intensity = sunPower;
        view.environment.intensity = skyPower;
        const light = capture('light').slice();
        await new Promise((resolve) => setTimeout(resolve, 0));
        if (name === 'calibration') {
          // Patch centers at this camera and viewport, converted from top-left coordinates.
          let previous = -1;
          for (let i = 0; i < 11; i++) {
            const pixel = 4 * ((height - 1 - 212) * width + 168 + 94 * i);
            expect(light[pixel]).to.be.greaterThan(previous);
            previous = light[pixel];
          }
        }
        studio.sun.castShadow = false;
        expect(compare(light, capture('no-shadow')).changed).to.be.greaterThan(
          1000
        );
        studio.sun.castShadow = true;
        // Isolate the two offsets before checking their combined effect.
        studio.sun.shadow.bias = 0.00015;
        capture('depth-bias');
        studio.sun.shadow.bias = undefined;
        studio.sun.shadow.normalBias = 0.003;
        capture('normal-bias');
        studio.sun.shadow.bias = 0.00015;
        capture('contact');
        studio.sun.shadow.bias = undefined;
        studio.sun.shadow.normalBias = undefined;
        layer.enableEffect('SSAO', true);
        const ao = capture('ao').slice();
        expect(compare(light, ao).changed).to.be.greaterThan(100);
        layer.enableEffect('Bloom', true);
        const base = capture('base').slice();
        expect(compare(ao, base).changed).to.be.greaterThan(100);
        layer.enableEffect(hs, true);
        layer.enableEffect(bc, true);
        const neutral = compare(base, capture('neutral'));
        console.log(
          name,
          'neutral max channel delta',
          neutral.max,
          'pixels above 2',
          neutral.changed
        );
        layer.setEffectDoubleParameter(bc, 'brightness', 0.05);
        layer.setEffectDoubleParameter(bc, 'contrast', 0.2);
        expect(compare(base, capture('contrast')).changed).to.be.greaterThan(
          1000
        );
        layer.enableEffect(bc, false);
        layer.setEffectDoubleParameter(hs, 'hue', 30);
        layer.setEffectDoubleParameter(hs, 'saturation', 0.3);
        expect(compare(base, capture('hue')).changed).to.be.greaterThan(1000);
        layer.enableEffect(bc, true);
        capture('both');
        expect(neutral.max).to.be.lessThan(3);
        if (name === 'courtyard') {
          // Near 0.1, shadow range 30 and lambda 0.5 split at 5.37 and 12.26.
          // Track the same sculpture in all three cascades without grading.
          layer.enableEffect(hs, false);
          layer.enableEffect(bc, false);
          let previous = base;
          for (const [i, distance] of [15, 9, 4].entries()) {
            studio.moveCamera(distance);
            const frame = capture('motion-' + (i + 1)).slice();
            expect(compare(previous, frame).changed).to.be.greaterThan(
              width * height * 0.1
            );
            previous = frame;
          }
          studio.moveCamera(10.5);
        }

        // Exercise the actual runtime adapters separately from the artistic
        // lighting above. This fixture is Y-up like raw glTF previews.
        for (const pass of [hs, bc, 'Bloom', 'SSAO'])
          layer.enableEffect(pass, false);
        studio.sun.visible = false;
        const angles = { elevation: 40, rotation: 300 };
        layer.addEffect(
          effect(
            'HemisphereLight',
            { ...angles, intensity: 0.45 },
            {
              top: 'Y-',
              skyColor: '255;255;255',
              groundColor: '127;127;127',
            }
          )
        );
        layer.addEffect({
          ...effect(
            'DirectionalLight',
            {
              ...angles,
              intensity: 1.65,
              shadowDistance: 2000,
              minimumShadowBias: 0,
              shadowNormalBias: 0,
            },
            {
              top: 'Y-',
              color: '255;255;255',
              shadowRenderingMode: 'fittedToCameraView',
            }
          ),
          booleanParameters: { isCastingShadow: true },
        });
        layer.addEffect(effect('ShadowSettings', {}, { shadowQuality: 'medium', shadowFilter: 'pcf' }));
        layer.updateEnvironment();
        // The studio puts native meshes directly under the view root, outside
        // GDJS's instance container used to detect empty layers.
        view.visible = true;
        expect(view.environment.intensity).to.be(0.45);
        expect(view.shadowQuality).to.be('medium');
        expect(view.shadowFilter).to.be('pcf');
        expect(view.toneMapping).to.be('aces');
        const defaults = capture('project').slice();
        if (name === 'courtyard') {
          const scene = layer.getRuntimeScene();
          const actions = gdjs.evtTools.camera;
          // Drive the public event actions and the real effect adapters. Keep
          // the test camera and native geometry fixed between comparisons.
          function sample(label) {
            for (const filter of Object.values(layer.getRendererEffects()))
              filter.updatePreRender(layer);
            const rgba = capture('event-' + label).slice();
            expect(gl.getError()).to.be(gl.NO_ERROR);
            studioMetrics.requireContent(rgba);
            return rgba;
          }
          const sun = 'DirectionalLight';
          const change = (effect, property, value) =>
            actions.setEnvironmentEffectStringParameter(
              scene,
              effect,
              property,
              value
            );
          const number = (effect, property, value) =>
            actions.setEnvironmentEffectDoubleParameter(
              scene,
              effect,
              property,
              value
            );
          const enabled = (effect, value) =>
            actions.enableEnvironmentEffect(scene, effect, value);
          const reference = sample('reference');
          actions.setEnvironmentEffectBooleanParameter(
              scene,
            sun,
            'isCastingShadow',
            false
          );
          expect(
            compare(reference, sample('shadow-off')).changed
          ).to.be.greaterThan(1000);
          actions.setEnvironmentEffectBooleanParameter(
              scene,
            sun,
            'isCastingShadow',
            true
          );
          change('ShadowSettings', 'shadowFilter', 'pcf-high');
          number(sun, 'shadowCascades', 4);
          number(sun, 'shadowLambda', 0.7);
          const high = sample('pcf-high-four');
          expect(compare(reference, high).changed).to.be.greaterThan(100);
          change('ShadowSettings', 'shadowQuality', 'ultra');
          const ultra = sample('ultra');
          expect(view.shadowQuality).to.be('ultra');
          expect(compare(high, ultra).changed).to.be.greaterThan(100);
          change('ShadowSettings', 'shadowQuality', 'medium');
          number(sun, 'shadowCascades', 3);
          number(sun, 'shadowLambda', 0.5);
          change('ShadowSettings', 'shadowFilter', 'pcf');
          expect(
            compare(reference, sample('shadow-restored')).max
          ).to.be.lessThan(3);
          enabled('SSAO', true);
          const medium = sample('ssao-12');
          change('SSAO', 'quality', 'High');
          const sixteen = sample('ssao-16');
          change('SSAO', 'quality', 'Ultra');
          const thirtyTwo = sample('ssao-32');
          expect(compare(medium, sixteen).changed).to.be.greaterThan(100);
          expect(compare(sixteen, thirtyTwo).changed).to.be.greaterThan(100);
          enabled('Bloom', true);
          const glow = sample('bloom');
          number('Bloom', 'resolution', 1);
          number('Bloom', 'levels', 6);
          expect(compare(glow, sample('bloom-full')).changed).to.be.greaterThan(
            100
          );
          number('Bloom', 'resolution', 0.5);
          number('Bloom', 'levels', 5);
          expect(compare(glow, sample('bloom-restored')).max).to.be.lessThan(3);
          enabled('Bloom', false);
          enabled('SSAO', false);
          expect(compare(reference, sample('restored')).max).to.be.lessThan(3);
        }
        layer.enableEffect('DirectionalLight', false);
        expect(
          compare(defaults, capture('project-ambient')).changed
        ).to.be.greaterThan(1000);
      } finally {
        if (studio) studio.dispose();
        if (renderer) renderer.getRuntimeScene().removeLayer('');
        game.dispose(true);
        host.remove();
      }
    });
  }

  it('probes native point and spot lights, PBR inputs and Sprite3D', async () => {
    for (const name of ['PointLight', 'SpotLight', 'Sprite3D'])
      if (typeof PIXI3D[name] !== 'function')
        throw new Error('Missing native bundle export PIXI3D.' + name);

    const w = 320,
      h = 180;
    const game = gdjs.getPixiRuntimeGame({
      propertiesOverrides: { windowWidth: w, windowHeight: h },
    });
    const host = document.createElement('div');
    document.body.appendChild(host);
    const root = new PIXI3D.Container3D();
    let layer;
    try {
      await game.getRenderer().createStandardCanvas(host);
      layer = createStudioLayer(game);
      layer.enableEffect(bc, false);
      layer.enableEffect(hs, false);
      const view = layer.view;
      const pixi = game.getRenderer().getPIXIRenderer();
      view.setSize(w, h);
      studioDevice(pixi.gl);
      view.root.addChild(root);
      view.camera.useOrthographic(4);
      view.camera.position.set(0, 0, 5);
      view.camera.lookAt({ x: 0, y: 0, z: 0 });
      view.environment = {
        skyColor: 0xffffff,
        groundColor: 0x999999,
        intensity: 0.1,
      };
      view.shadowQuality = 'low';
      function frame() {
        pixi.render({ container: view, clear: true });
        const gl = pixi.gl;
        expect(gl.drawingBufferWidth).to.be(w);
        expect(gl.drawingBufferHeight).to.be(h);
        const pixels = new Uint8Array(w * h * 4);
        gl.readPixels(0, 0, w, h, gl.RGBA, gl.UNSIGNED_BYTE, pixels);
        return pixels;
      }
      // Orthographic projection at 40 pixels per unit, read from bottom left.
      const offset = (x, y = 0) => 4 * ((h / 2 + y * 40) * w + w / 2 + x * 40);
      const canvas = document.createElement('canvas');
      canvas.width = canvas.height = 8;
      const ctx = canvas.getContext('2d');
      ctx.fillStyle = '#e680cc';
      ctx.fillRect(0, 0, 8, 8);
      const paint = new PIXI3D.Material3D({
        baseColor: 0xb87740,
        metallic: 0,
        roughness: 0.8,
        normalTexture: PIXI.Texture.from(canvas, true),
        normalScale: 0,
        emissive: { color: 0x00ff00, strength: 0 },
      });
      root.addChild(
        new PIXI3D.Mesh3D({
          geometry: new PIXI3D.PlaneGeometry({ width: 8, height: 5 }),
          material: new PIXI3D.Material3D({ baseColor: 0xcccccc, metallic: 0 }),
          position: { x: 0, y: 0, z: -1.5 },
          receiveShadow: true,
          castShadow: false,
        }),
        new PIXI3D.Mesh3D({
          geometry: new PIXI3D.SphereGeometry({ radius: 0.85 }),
          material: paint,
          castShadow: true,
        })
      );
      const dark = frame();
      const light = {
        position: { x: -2, y: 0, z: 3 },
        range: 12,
        intensity: 35,
      };
      const point = new PIXI3D.PointLight(light);
      root.addChild(point);
      const lit = frame();
      // The ray through the sphere hits the wall at x=1, just outside its silhouette.
      const wall = offset(1.25);
      expect(lit[wall]).to.be.greaterThan(dark[wall] + 20);
      point.castShadow = true;
      expect(point.canCastShadow).to.be(false);
      const unchanged = frame();
      expect(unchanged.every((v, i) => v === lit[i])).to.be(true);
      point.visible = false;
      const spot = new PIXI3D.SpotLight({ ...light, coneAngle: 30 });
      spot.lookAt({ x: 0, y: 0, z: 0 });
      root.addChild(spot);
      const cone = frame();
      expect(lit[offset(-3)]).to.be.greaterThan(cone[offset(-3)] + 20);
      spot.castShadow = true;
      expect(spot.canCastShadow).to.be(true);
      expect(cone[wall]).to.be.greaterThan(frame()[wall] + 20);
      spot.castShadow = false;

      function checkSurface(label, reference) {
        const pixels = frame();
        let changed = 0;
        for (let i = offset(-0.75); i < offset(0.75); i += 4)
          if (Math.abs(pixels[i + 1] - reference[i + 1]) > 2) changed++;
        if (changed < 4)
          throw new Error(label + ' did not change sphere shading');
        return pixels;
      }
      for (const metallic of [0, 1]) {
        paint.metallic = metallic;
        const base = metallic ? checkSurface('metallic', cone) : cone;
        paint.roughness = 0.2;
        checkSurface('roughness', base);
        paint.roughness = 0.8;
        paint.normalScale = 1;
        checkSurface('normalScale', base);
        paint.normalScale = 0;
        paint.emissive.strength = 0.6;
        checkSurface('emissive', base);
        paint.emissive.strength = 0;
      }

      // A red top-left, blue bottom-left and transparent right half.
      const image = document.createElement('canvas');
      image.width = image.height = 8;
      const brush = image.getContext('2d');
      brush.fillStyle = '#f00';
      brush.fillRect(0, 0, 4, 4);
      brush.fillStyle = '#00f';
      brush.fillRect(0, 4, 4, 4);
      const behind = frame();
      root.addChild(
        new PIXI3D.Sprite3D({
          texture: PIXI.Texture.from(image, true),
          height: 2,
          position: { x: 0, y: 0, z: 1 },
        })
      );
      const sprite = frame();
      expect(sprite[offset(-0.5, 0.5)]).to.be.greaterThan(240);
      expect(sprite[offset(-0.5, -0.5) + 2]).to.be.greaterThan(240);
      const hole = offset(0.5, 0.5);
      for (let i = hole; i < hole + 4; i++) expect(sprite[i]).to.be(behind[i]);
    } finally {
      root.destroy(true);
      if (layer) layer.getRuntimeScene().removeLayer('');
      game.dispose(true);
      host.remove();
    }
  });
});
