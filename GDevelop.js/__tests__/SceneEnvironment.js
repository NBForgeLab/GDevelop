const initializeGDevelopJs = require('../../Binaries/embuild/GDevelop.js/libGD.js');

describe('Scene environment and camera ownership', () => {
  let gd;
  let project;
  let scene;

  beforeAll(async () => {
    gd = await initializeGDevelopJs();
  });

  beforeEach(() => {
    project = new gd.Project();
    scene = project.insertNewLayout('World', 0);
  });

  afterEach(() => project.delete());

  it('preserves the shared environment when copying a project without JSON', () => {
    const copy = gd.ProjectHelper.createNewGDJSProject();
    const data = new gd.SerializerElement();
    try {
      expect(project.shareEnvironment(scene, 'Day')).toBe(true);
      project.serializeTo(data);
      const loaded = copy.unserializeFrom(data);
      expect(copy.getLayout('World').getEnvironmentId()).toBe(
        scene.getEnvironmentId()
      );
      expect(loaded).toBe(true);
    } finally {
      data.delete();
      copy.delete();
    }
  });

  it.each(['scene', 'object', 'variant', 'duplicate'])(
    'rejects invalid layers before replacing the project (%s)',
    kind => {
      const input = JSON.parse(serialize(project));
      const invalid = { name: 'Bad', renderingType: '2d+3d' };
      input.layouts[0].name = 'Replacement';
      if (kind === 'scene') input.layouts[0].layers = [invalid];
      else if (kind === 'duplicate')
        input.layouts[0].layers = ['A', 'B'].map(name => ({
          name, persistentUuid: 'same', renderingType: '2d',
        }));
      else input.eventsFunctionsExtensions = [{
        name: 'Test',
        eventsBasedObjects: [{
          name: 'Item',
          ...(kind === 'object'
            ? { layers: [invalid] }
            : { variants: [{ name: 'Dark', layers: [invalid] }] }),
        }],
      }];
      const data = gd.Serializer.fromJSON(JSON.stringify(input));
      expect(project.unserializeFrom(data)).toBe(false);
      expect(project.getLayoutAt(0).getName()).toBe('World');
      if (kind === 'object' || kind === 'variant') {
        const extensions = gd.Serializer.fromJSON(
          JSON.stringify(input.eventsFunctionsExtensions)
        );
        expect(project.unserializeAndInsertExtensionsFrom(extensions)).toBe(false);
        expect(project.hasEventsFunctionsExtensionNamed('Test')).toBe(false);
      }
    }
  );

  it('rejects invalid standalone layers before changing the owner', () => {
    const variant = new gd.EventsBasedObjectVariant();
    try {
      variant.setName('Original');
      const invalid = gd.Serializer.fromJSON(JSON.stringify({
        name: 'Replacement',
        layers: [{ renderingType: 'unknown' }],
      }));
      expect(variant.unserializeFrom(project, invalid)).toBe(false);
      expect(variant.getName()).toBe('Original');
      expect(scene.unserializeFrom(project, invalid)).toBe(false);
      expect(scene.getLayerAt(0).getRenderingType()).toBe('2d');
    } finally {
      variant.delete();
    }
  });

  it('generates separate IDs for legacy layers without IDs or types', () => {
    const input = JSON.parse(serialize(project));
    input.layouts[0].layers = [{ name: '' }, { name: 'HUD' }];
    const data = gd.Serializer.fromJSON(JSON.stringify(input));
    expect(project.unserializeFrom(data)).toBe(true);
    const loaded = project.getLayoutAt(0);
    expect(loaded.getLayerAt(0).getRenderingType()).toBe('2d');
    expect(loaded.getLayerAt(0).getPersistentUuid()).not.toBe(
      loaded.getLayerAt(1).getPersistentUuid()
    );
  });

  const serialize = value => {
    const data = new gd.SerializerElement();
    try {
      value.serializeTo(data);
      return gd.Serializer.toJSON(data);
    } finally {
      data.delete();
    }
  };

  const getSun = layout => layout.getEnvironmentEffects().getEffect('Sun');

  it('restores one shared definition with independent cameras and isolated project instances', () => {
    project.addPlatform(gd.JsPlatform.get());
    const other = project.insertNewLayout('Valley', 1);
    scene.getLayerAt(0).setRenderingType('3d');
    other.getLayerAt(0).setRenderingType('3d');
    const mainId = scene.addSceneCamera('Player').getPersistentUuid();
    const otherId = other.addSceneCamera('Overhead').getPersistentUuid();
    const sun = scene.getEnvironmentEffects().insertNewEffect('Sun', 0);
    sun.setEffectType('Scene3D::DirectionalLight');
    sun.setDoubleParameter('intensity', 1.65);
    const sunId = sun.getPersistentUuid();
    expect(project.shareEnvironment(scene, 'Daylight')).toBe(true);
    const id = scene.getEnvironmentId();
    expect(id).toBeTruthy();
    expect(project.linkEnvironment(other, id)).toBe(true);
    getSun(other).setDoubleParameter('intensity', 2.5);
    expect(getSun(scene).getDoubleParameter('intensity')).toBe(2.5);
    const json = serialize(project);
    const saved = JSON.parse(json);
    expect(saved.environments).toHaveLength(1);
    expect(saved.environments[0]).toMatchObject({ id, name: 'Daylight' });
    expect(saved.environments[0].effects).toHaveLength(1);
    for (const layout of saved.layouts) {
      expect(layout.environmentId).toBe(id);
      expect(layout.environmentEffects).toBeUndefined();
    }

    const reopened = gd.ProjectHelper.createNewGDJSProject();
    try {
      reopened.unserializeFrom(gd.Serializer.fromJSON(json));
      expect(reopened.getEnvironmentCount()).toBe(1);
      expect(reopened.getEnvironmentIdAt(0)).toBe(id);
      expect(reopened.getEnvironmentName(id)).toBe('Daylight');
      const world = reopened.getLayout('World');
      const valley = reopened.getLayout('Valley');
      expect(world.getActiveSceneCameraId()).toBe(mainId);
      expect(valley.getActiveSceneCameraId()).toBe(otherId);
      expect(world.getEnvironmentId()).toBe(id);
      expect(valley.getEnvironmentId()).toBe(id);
      expect(getSun(world).getPersistentUuid()).toBe(sunId);
      expect(getSun(valley).getDoubleParameter('intensity')).toBe(2.5);
      getSun(world).setDoubleParameter('intensity', 0.75);
      expect(getSun(valley).getDoubleParameter('intensity')).toBe(0.75);
      expect(getSun(scene).getDoubleParameter('intensity')).toBe(2.5);

      valley.makeEnvironmentLocal();
      expect(valley.getEnvironmentId()).toBe('');
      expect(getSun(valley).getDoubleParameter('intensity')).toBe(0.75);
      getSun(valley).setDoubleParameter('intensity', 0.25);
      expect(getSun(world).getDoubleParameter('intensity')).toBe(0.75);
      expect(reopened.removeUnusedEnvironment(id)).toBe(false);
      reopened.removeLayout('World');
      expect(reopened.removeUnusedEnvironment(id)).toBe(true);
      expect(reopened.getEnvironmentCount()).toBe(0);
      expect(getSun(valley).getDoubleParameter('intensity')).toBe(0.25);
    } finally {
      reopened.delete();
    }
  });

  it('rejects invalid links without replacing the existing local or shared effects', () => {
    const other = project.insertNewLayout('Other', 1);
    for (const layout of [scene, other]) {
      layout.getLayerAt(0).setRenderingType('3d');
      layout.getEnvironmentEffects().insertNewEffect(layout.getName(), 0);
    }
    expect(project.shareEnvironment(scene, '')).toBe(false);
    expect(project.shareEnvironment(scene, 'Day')).toBe(true);
    const id = scene.getEnvironmentId();
    expect(project.shareEnvironment(scene, 'Another')).toBe(false);
    expect(project.shareEnvironment(other, 'Day')).toBe(false);
    expect(project.linkEnvironment(other, 'missing')).toBe(false);
    expect(other.getEnvironmentId()).toBe('');
    expect(other.getEnvironmentEffects().hasEffectNamed('Other')).toBe(true);
    expect(project.linkEnvironment(scene, 'missing')).toBe(false);
    expect(scene.getEnvironmentId()).toBe(id);
    expect(scene.getEnvironmentEffects().hasEffectNamed('World')).toBe(true);
    expect(project.getEnvironmentCount()).toBe(1);
  });

  it('keeps standalone layout copies portable without binding to the source project', () => {
    scene.getLayerAt(0).setRenderingType('3d');
    scene.addSceneCamera('Player');
    const sun = scene.getEnvironmentEffects().insertNewEffect('Sun', 0);
    sun.setEffectType('Scene3D::DirectionalLight');
    sun.setDoubleParameter('intensity', 1.65);
    expect(project.shareEnvironment(scene, 'Outdoor')).toBe(true);
    const json = serialize(scene);
    expect(JSON.parse(json).environmentId).toBeUndefined();
    const destination = gd.ProjectHelper.createNewGDJSProject();
    try {
      const copy = destination.insertNewLayout('Copy', 0);
      expect(project.linkEnvironment(copy, scene.getEnvironmentId())).toBe(false);
      copy.unserializeFrom(destination, gd.Serializer.fromJSON(json));
      expect(copy.getEnvironmentId()).toBe('');
      expect(getSun(copy).getDoubleParameter('intensity')).toBeCloseTo(1.65);
      getSun(copy).setDoubleParameter('intensity', 0.1);
      expect(getSun(scene).getDoubleParameter('intensity')).toBeCloseTo(1.65);
    } finally {
      destination.delete();
    }
  });

  it('rejects ambiguous dimensions without overwriting a valid layer', () => {
    const layer = scene.getLayerAt(0);
    expect(layer.getRenderingType()).toBe('2d');
    expect(layer.setRenderingType('3d')).toBe(true);
    const id = layer.getPersistentUuid();
    for (const renderingType of ['', '2d+3d', 'unknown']) {
      expect(layer.setRenderingType(renderingType)).toBe(false);
      // The [Value] binding returns a borrowed static element until the next call.
      const data = gd.Serializer.fromJSON(
        JSON.stringify({ name: 'Invalid', renderingType })
      );
      expect(layer.unserializeFrom(data)).toBe(false);
      expect(layer.getPersistentUuid()).toBe(id);
      expect(layer.getRenderingType()).toBe('3d');
      expect(layer.getName()).toBe('');
    }
  });

  it('preserves identity on move and gives duplicates a separate identity', () => {
    const layers = scene.getLayers();
    layers.insertNewLayer('World', 1);
    const world = layers.getLayer('World');
    world.setRenderingType('3d');
    const id = world.getPersistentUuid();
    expect(id).toBeTruthy();
    layers.insertLayer(world, 2);
    layers.getLayerAt(2).setName('Props');
    expect(layers.getLayer('Props').getPersistentUuid()).not.toBe(id);
    layers.moveLayer(1, 0);
    expect(layers.getLayerAt(0).getPersistentUuid()).toBe(id);
    const effects = scene.getEnvironmentEffects();
    const sun = effects.insertNewEffect('Sun', 0);
    const sunId = sun.getPersistentUuid();
    expect(sunId).toBeTruthy();
    effects.insertEffect(sun, 1);
    expect(effects.getEffectAt(1).getPersistentUuid()).not.toBe(sunId);
    effects.moveEffect(0, 1);
    expect(effects.getEffectAt(1).getPersistentUuid()).toBe(sunId);
  });

  it('attributes environment textures to the scene even after a layer rename', () => {
    const game = gd.ProjectHelper.createNewGDJSProject();
    const platform = gd.JsPlatform.get();
    const extension = new gd.PlatformExtension();
    extension.setExtensionInformation('SkyTest', 'Sky', '', '', 'MIT');
    extension
      .addEffect('Sky')
      .getProperties()
      .getOrCreate('texture')
      .setType('resource')
      .addExtraInfo('image');
    platform.addNewExtension(extension);
    try {
      expect(platform.isExtensionLoaded('SkyTest')).toBe(true);
      const texture = new gd.ImageResource();
      texture.setName('clouds.png');
      texture.setFile('clouds.png');
      game.getResourcesManager().addResource(texture);
      texture.delete();
      const level = game.insertNewLayout('SkyWorld', 0);
      const layer = level.getLayerAt(0);
      layer.setRenderingType('3d');
      const sky = level.getEnvironmentEffects().insertNewEffect('Daylight', 0);
      sky.setEffectType('SkyTest::Sky');
      sky.setStringParameter('texture', 'clouds.png');
      layer.setName('Terrain');
      const usages = gd.ResourceUsagesFinder.findResourceUsages(game, 'clouds.png');
      try {
        expect(usages.size()).toBe(1);
        const usage = usages.at(0);
        expect(usage.getKind()).toBe('scene-environment');
        expect(usage.getSceneName()).toBe('SkyWorld');
        expect(usage.getEffectName()).toBe('Daylight');
        expect(usage.getLayerName()).toBe('');
      } finally {
        usages.delete();
      }
    } finally {
      game.delete();
      platform.removeExtension('SkyTest');
    }
  });

  it('clears previous world data when restoring an empty 2D scene', () => {
    scene.getLayerAt(0).setRenderingType('2d');
    const data = new gd.SerializerElement();
    try {
      scene.serializeTo(data);
      const json = JSON.parse(gd.Serializer.toJSON(data));
      expect(json.sceneCameras).toBeUndefined();
      expect(json.activeSceneCameraId).toBeUndefined();
      expect(json.environmentEffects).toBeUndefined();
      scene.addSceneCamera('Player');
      scene.getEnvironmentEffects().insertNewEffect('Sun', 0);
      scene.unserializeFrom(project, data);
      expect(scene.getSceneCamerasCount()).toBe(0);
      expect(scene.getActiveSceneCameraId()).toBe('');
      expect(scene.getEnvironmentEffects().getEffectsCount()).toBe(0);
    } finally {
      data.delete();
    }
  });

  it('preserves independent cameras and environment effects across JSON round trips', () => {
    scene.getLayerAt(0).setRenderingType('3d');
    const first = scene.addSceneCamera('Player');
    const firstId = first.getPersistentUuid();
    const second = scene.addSceneCamera('Cutscene');
    const secondId = second.getPersistentUuid();
    expect(firstId).not.toEqual(secondId);
    expect(scene.getActiveSceneCameraId()).toBe(firstId);
    expect(second.setProjection(true, 50, 2, 12000)).toBe(true);
    expect(scene.setActiveSceneCameraId(secondId)).toBe(true);
    second.setName('Overview');
    const sun = scene.getEnvironmentEffects().insertNewEffect('Sun', 0);
    sun.setEffectType('Scene3D::DirectionalLight');
    sun.setDoubleParameter('intensity', 1.65);

    const data = new gd.SerializerElement();
    scene.serializeTo(data);
    const json = gd.Serializer.toJSON(data);
    data.delete();
    const copy = project.insertNewLayout('Copy', 1);
    const source = gd.Serializer.fromJSON(json);
    copy.unserializeFrom(project, source);
    expect(copy.getSceneCamerasCount()).toBe(2);
    expect(copy.getSceneCameraAt(0).getPersistentUuid()).toBe(firstId);
    expect(copy.getActiveSceneCameraId()).toBe(secondId);
    const restored = copy.findSceneCamera(secondId);
    expect(restored.getName()).toBe('Overview');
    expect(restored.isOrthographic()).toBe(true);
    expect(restored.getFieldOfView()).toBe(50);
    expect(restored.getNearPlane()).toBe(2);
    expect(restored.getFarPlane()).toBe(12000);
    expect(copy.getLayerAt(0).getEffects().getEffectsCount()).toBe(0);
    const restoredSun = copy.getEnvironmentEffects().getEffect('Sun');
    expect(restoredSun.getPersistentUuid()).toBe(sun.getPersistentUuid());
    expect(copy.getLayerAt(0).getPersistentUuid()).toBe(
      scene.getLayerAt(0).getPersistentUuid()
    );
    expect(restoredSun.getDoubleParameter('intensity')).toBeCloseTo(1.65);
    restoredSun.setDoubleParameter('intensity', 0.2);
    expect(sun.getDoubleParameter('intensity')).toBeCloseTo(1.65);
  });

  it('switches by identity and selects a fallback before deleting an active camera', () => {
    scene.getLayerAt(0).setRenderingType('3d');
    const a = scene.addSceneCamera('First').getPersistentUuid();
    const b = scene.addSceneCamera('Third').getPersistentUuid();
    for (const id of [b, a, b]) {
      expect(scene.setActiveSceneCameraId(id)).toBe(true);
      expect(scene.getActiveSceneCameraId()).toBe(id);
    }
    expect(scene.setActiveSceneCameraId('missing')).toBe(false);
    expect(scene.removeSceneCamera('missing')).toBe(false);
    expect(scene.getActiveSceneCameraId()).toBe(b);
    expect(scene.removeSceneCamera(b)).toBe(true);
    expect(scene.getActiveSceneCameraId()).toBe(a);
    expect(scene.removeSceneCamera(a)).toBe(false);
    scene.getLayerAt(0).setRenderingType('2d');
    expect(scene.removeSceneCamera(a)).toBe(true);
    expect(scene.getActiveSceneCameraId()).toBe('');
  });

  it('round trips complete camera poses, optics and stable references', () => {
    scene.getLayerAt(0).setRenderingType('3d');
    const first = scene.addSceneCamera('First');
    expect(first.setPose(23, -8, 120, 15, 45, -50)).toBe(true);
    expect(first.setOptics(2, 480)).toBe(true);
    expect(first.setPose(0, NaN, 3, 4, 5, 6)).toBe(false);
    expect(first.setPose(0, 1, 3, 4, Infinity, 6)).toBe(false);
    expect(first.setOptics(0, 480)).toBe(false);
    expect(first.setOptics(1, -1)).toBe(false);
    const second = scene.duplicateSceneCamera(first.getPersistentUuid(), 'Second');
    expect(second.getPersistentUuid()).not.toBe(first.getPersistentUuid());
    expect(second.getRotationZ()).toBe(-50);
    expect(second.setPose(0, 1, -7, 0, 0, 359)).toBe(true);
    expect(second.setProjection(true, 72, 2, 9000)).toBe(true);
    expect(second.setOptics(0.5, 900)).toBe(true);
    expect(scene.setActiveSceneCameraId(second.getPersistentUuid())).toBe(true);
    const data = new gd.SerializerElement();
    scene.serializeTo(data);
    const copy = project.insertNewLayout('Camera copy', 1);
    copy.unserializeFrom(project, data);
    data.delete();
    const a = copy.findSceneCamera(first.getPersistentUuid());
    const b = copy.findSceneCamera(second.getPersistentUuid());
    expect([a.getX(), a.getY(), a.getZ(), a.getRotationX(), a.getRotationY(),
      a.getRotationZ(), a.getZoom(), a.getOrthographicExtent()])
      .toEqual([23, -8, 120, 15, 45, -50, 2, 480]);
    expect([b.getZ(), b.getRotationZ(), b.getZoom(), b.getOrthographicExtent(),
      b.isOrthographic(), b.getFieldOfView()]).toEqual([-7, 359, 0.5, 900, true, 72]);
    expect(copy.getActiveSceneCameraId()).toBe(b.getPersistentUuid());
  });

  it('validates a complete camera history snapshot before applying any changes', () => {
    expect(scene.ensureSceneCamera(800, 600)).toBe(false);
    scene.getLayerAt(0).setRenderingType('3d');
    expect(scene.ensureSceneCamera(800, 600)).toBe(true);
    expect(scene.ensureSceneCamera(800, 600)).toBe(false);
    const first = scene.getSceneCameraAt(0);
    const id = first.getPersistentUuid();
    expect(first.hasPose()).toBe(true);
    expect(first.getX()).toBe(400);
    expect(first.getY()).toBe(300);
    expect(first.getZ()).toBeCloseTo(724.264, 3);
    const second = scene.duplicateSceneCamera(id, 'Alternate');
    expect(scene.renameSceneCamera(id, 'Alternate')).toBe(false);
    expect(scene.renameSceneCamera(id, '   ')).toBe(false);
    expect(scene.renameSceneCamera(id, 'Start')).toBe(true);
    const snapshot = () => {
      const data = new gd.SerializerElement();
      try {
        scene.serializeSceneCamerasTo(data);
        return JSON.parse(gd.Serializer.toJSON(data));
      } finally {
        data.delete();
      }
    };
    const restore = value => {
      const element = gd.Serializer.fromJSON(JSON.stringify(value));
      return scene.unserializeSceneCamerasFrom(element);
    };
    const saved = snapshot();
    const [a, b] = saved.sceneCameras;
    for (const change of [
      { activeSceneCameraId: 'invalid' },
      { sceneCameras: [] },
      { sceneCameras: [a, { ...b, persistentUuid: id }] },
      { sceneCameras: [a, { ...b, name: a.name }] },
      { sceneCameras: [a, { ...b, rotationX: undefined }] },
      { sceneCameras: [a, { ...b, zoom: 0 }] },
      { sceneCameras: [a, { ...b, orthographicExtent: 0 }] },
    ]) {
      expect(restore({ ...saved, ...change })).toBe(false);
      expect(snapshot()).toEqual(saved);
    }
    expect(scene.removeSceneCamera(second.getPersistentUuid())).toBe(true);
    expect(restore(saved)).toBe(true);
    expect(snapshot()).toEqual(saved);
  });

  it('validates projection as a single update', () => {
    const camera = scene.addSceneCamera('Player');
    expect(camera.setProjection(false, 75, 1, 3000)).toBe(true);
    for (const args of [
      [180, 2, 4],
      [0, 1, 4],
      [60, 0, 4],
      [60, 4, 4],
      [60, 5, 4],
      [60, 1, Infinity],
      [NaN, 1, 4],
    ]) {
      expect(camera.setProjection(true, ...args)).toBe(false);
      expect(camera.isOrthographic()).toBe(false);
      expect(camera.getFieldOfView()).toBe(75);
      expect(camera.getNearPlane()).toBe(1);
      expect(camera.getFarPlane()).toBe(3000);
    }
  });
});
