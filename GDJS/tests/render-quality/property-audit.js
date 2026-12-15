// Run public property actions against the real registered browser adapters.
describe('Editor effect contracts', function () {
  let game, host, scene;
  const descriptors = window.__karma__.config.descriptors;
  before(async function () {
    const resources = ['shared', 'replacement'].map((name) => ({
      name,
      kind: 'image',
      file: 'base/GDJS/tests/tests-utils/assets/white-16x16.jpg',
      metadata: '',
      userAdded: false,
    }));
    game = gdjs.getPixiRuntimeGame({
      resources: { resources },
      propertiesOverrides: { windowWidth: 320, windowHeight: 180 },
    });
    host = document.createElement('div');
    document.body.appendChild(host);
    await game.getRenderer().createStandardCanvas(host);
    studioDevice(game.getRenderer().getPIXIRenderer().gl);
    for (const resource of resources)
      await game.getImageManager().loadResource(resource.name);
    const image = game.getImageManager().getPIXITexture('shared');
    expect(image === game.getImageManager().getInvalidPIXITexture()).to.be(
      false
    );
    scene = new gdjs.RuntimeScene(game);
    for (const name of ['2d', '3d']) {
      scene.addLayer({
        name,
        renderingType: name,
        visibility: true,
        cameras: [],
        effects: [],
        ambientLightColorR: 0,
        ambientLightColorG: 0,
        ambientLightColorB: 0,
        isLightingLayer: false,
        followBaseLayerCamera: false,
      });
    }
  });
  after(function () {
    game?.dispose(true);
    host?.remove();
  });
  for (const { name, properties } of descriptors)
    it(name, () => {
      const layerName = name.startsWith('Scene3D::') ? '3d' : '2d';
      const spatial = layerName === '3d';
      const layer = spatial ? scene.getRenderer().getSceneView3D() : scene.getLayer(layerName);
      const effect = {
        name,
        effectType: name,
        stringParameters: {},
        doubleParameters: {},
        booleanParameters: {},
      };
      for (const { key, type, value, choices } of properties) {
        if (type === 'number' || type === 'numberwithchoices')
          effect.doubleParameters[key] = Number(value);
        else if (type === 'boolean')
          effect.booleanParameters[key] = value === 'true';
        else
          effect.stringParameters[key] = type === 'resource' ? 'shared' : value;
        if (
          ![
            'choice',
            'number',
            'numberwithchoices',
            'boolean',
            'color',
            'resource',
          ].includes(type)
        )
          throw Error('Missing contract test for ' + type);
        if (type === 'choice') expect(choices.includes(value)).to.be(true);
      }
      const shared = game.getImageManager().getPIXITexture('shared');
      const source = shared.source;
      const sampling = [
        source.addressMode,
        source.scaleMode,
        source.autoGenerateMipmaps,
      ];
      layer.addEffect(effect);
      const filter = layer.getRendererEffects()[name];
      if (!filter || filter instanceof gdjs.PixiFiltersTools.EmptyFilter)
        throw Error('Missing adapter ' + name);
      const releases = [];
      if (name === 'Glitch') {
        filter.pixiFilter.on('destroy', () => releases.push('shader'));
        filter.pixiFilter.texture.source.on('destroy', () =>
          releases.push('texture')
        );
      }
      let lastMap;
      try {
        const actions = gdjs.evtTools.camera;
        const check = (key, expected) => {
          const actual = filter.getDoubleParameter(key);
          if (
            !Number.isFinite(actual) ||
            Math.abs(actual - expected) > 1e-5 * Math.max(1, Math.abs(expected))
          )
            throw Error(
              name + '.' + key + ' expected ' + expected + ' received ' + actual
            );
        };
        for (const { type, key, value, choices } of properties) {
          if (type === 'number' || type === 'numberwithchoices')
            check(key, Number(value));
          if (type === 'choice') {
            const states = new Set();
            for (const choice of choices) {
              if (spatial) actions.setEnvironmentEffectStringParameter(scene, name, key, choice);
            else actions.setLayerEffectStringParameter(scene, layerName, name, key, choice);
              filter.updatePreRender(layer);
              states.add(JSON.stringify(filter.getNetworkSyncData()));
            }
            if (states.size !== choices.length)
              throw Error(
                name + '.' + key + ' did not distinguish all choices'
              );
            if (spatial) actions.setEnvironmentEffectStringParameter(scene, name, key, value);
            else actions.setLayerEffectStringParameter(scene, layerName, name, key, value);
            filter.updatePreRender(layer);
          }
          if (type === 'boolean') {
            for (const next of [value !== 'true', value === 'true']) {
              if (spatial) actions.setEnvironmentEffectBooleanParameter(scene, name, key, next);
            else actions.setLayerEffectBooleanParameter(scene, layerName, name, key, next);
              const actual = filter.pixiFilter
                ? filter.pixiFilter[key]
                : filter.getNetworkSyncData()[
                    key === 'isCastingShadow' ? 'cast' : key
                  ];
              if (actual !== next)
                throw Error(name + '.' + key + ' boolean action failed');
            }
          }
          if (type === 'color') {
            if (spatial) actions.setEnvironmentEffectStringParameter(scene, name, key, '51;102;204');
            else actions.setLayerEffectStringParameter(scene, layerName, name, key, '51;102;204');
            const result = filter.getColorParameter(key);
            if (result !== 0x3366cc)
              throw Error(name + '.' + key + ' unexpected RGB ' + result);
          }
        }
        const write = (key, value) => {
          if (spatial) actions.setEnvironmentEffectDoubleParameter(scene, name, key, value);
            else actions.setLayerEffectDoubleParameter(scene, layerName, name, key, value);
          check(key, value);
        };
        // Exercise non-default values as well. A constant or missing getter
        // otherwise passes whenever the metadata default happens to be zero.
        const probes = {
          kernelSize: 9,
          quality: 2,
          sampleSize: 256,
          slices: 8,
          shadowCascades: 4,
          levels: 4,
          far: 1000,
          radius: 0.75,
          minSize: 4,
          fillMode: 1,
          blendmode: 1,
          density: 0.002,
          fadeEnd: 500,
        };
        for (const { type, key, value } of properties) {
          if (type !== 'number' && type !== 'numberwithchoices') continue;
          const current = Number(value);
          const probe = probes[key] ?? (current === 1 ? 0.5 : 1);
          if (probe === current)
            throw Error(name + '.' + key + ' needs a distinct test value');
          write(key, probe);
          write(key, current);
        }
        if (name === 'ColorMap' || name === 'Displacement') {
          const p = filter.pixiFilter;
          const key =
            name === 'ColorMap' ? 'colorMapTexture' : 'displacementMapTexture';
          const original = p.resources.uMapTexture;
          expect(original === source).to.be(false);
          if (name === 'ColorMap')
            if (spatial) actions.setEnvironmentEffectBooleanParameter(scene, name, 'nearest', true);
            else actions.setLayerEffectBooleanParameter(scene, layerName, name, 'nearest', true);
          if (spatial) actions.setEnvironmentEffectStringParameter(scene, name, key, 'replacement');
            else actions.setLayerEffectStringParameter(scene, layerName, name, key, 'replacement');
          expect(original.destroyed).to.be(true);
          lastMap = p.resources.uMapTexture;
          expect(lastMap === source).to.be(false);
          expect(lastMap.style).to.be(p.resources.uMapSampler);
          expect([
            source.addressMode,
            source.scaleMode,
            source.autoGenerateMipmaps,
          ]).to.eql(sampling);
        }
        if (name === 'RadialBlur') {
          write('angle', 30);
          write('kernelSize', 9);
          write('centerX', 0.25);
          write('centerY', 0.75);
          write('padding', 8);
          write('radius', 100);
        }
        if (name === 'ZoomBlur') {
          write('strength', 0.2);
          expect(filter.pixiFilter.strength).to.be(0.2);
        }
        if (name === 'ColorMap') {
          write('mix', 25);
          expect(filter.pixiFilter.mix).to.be(0.25);
        }
        if (name === 'KawaseBlur') {
          const p = filter.pixiFilter;
          expect(p.padding).to.be(0);
          write('padding', 7);
          write('blur', 8);
          write('quality', 4);
          expect(p.padding).to.be(7);
          const snapshot = filter.getNetworkSyncData();
          write('padding', 0);
          expect(p.padding).to.be(0);
          filter.updateFromNetworkSyncData(snapshot);
          expect(p.padding).to.be(7);
        }
        if (name === 'DropShadow' || name === 'Outline') {
          const p = filter.pixiFilter;
          const base = p.padding;
          expect(base).to.be.greaterThan(0);
          write('padding', 6);
          expect(p.padding).to.be(base + 6);
          const snapshot = filter.getNetworkSyncData();
          write(name === 'Outline' ? 'thickness' : 'blur', 7);
          check('padding', 6);
          const changed = p.padding;
          write('padding', 0);
          expect(p.padding).to.be(changed - 6);
          expect(p.padding).to.be.greaterThan(0);
          filter.updateFromNetworkSyncData(snapshot);
          expect(p.padding).to.be(base + 6);
          check('padding', 6);
        }
        if (spatial) actions.enableEnvironmentEffect(scene, name, false);
        else actions.enableLayerEffect(scene, layerName, name, false);
        expect(layer.isEffectEnabled(name)).to.be(false);
        if (spatial) actions.enableEnvironmentEffect(scene, name, true);
        else actions.enableLayerEffect(scene, layerName, name, true);
        expect(layer.isEffectEnabled(name)).to.be(true);
      } finally {
        layer.removeEffect(name);
      }
      if (name === 'Glitch') expect(releases).to.eql(['shader', 'texture']);
      if (lastMap) expect(lastMap.destroyed).to.be(true);
      expect(shared.destroyed).to.be(false);
      expect(source.destroyed).to.be(false);
    });
});
