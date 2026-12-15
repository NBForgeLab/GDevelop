// Only used on the private test copy, never on the source project.
const prepareSpatialFixture = project => {
  const scene = project.layouts.find(entry => entry.name === 'Untitled scene');
  if (!scene) throw new Error('Missing test scene');
  const layer = (name, renderingType) => ({
    name, renderingType, visibility: true, isLocked: false,
    cameras: [], effects: [], isLightingLayer: false,
    followBaseLayerCamera: false,
    ambientLightColorR: 255, ambientLightColorG: 255, ambientLightColorB: 255,
  });
  scene.layers = [layer('', '3d'), layer('HUD', '2d')];
  const types = new Map(scene.objects.map(object => [object.name, object.type]));
  for (const instance of scene.instances) {
    const type = types.get(instance.name);
    if (!type) throw new Error('Unknown fixture object ' + instance.name);
    instance.layer = type.startsWith('Scene3D::') ? '' : 'HUD';
  }
  scene.activeSceneCameraId = 'main';
  scene.sceneCameras = [{
    persistentUuid: 'main', name: 'Main', fieldOfView: 45,
    nearPlane: 3, farPlane: 10000, orthographic: false,
  }];
  const effect = (name, doubleParameters, stringParameters, booleanParameters = {}) =>
    ({ name, effectType: 'Scene3D::' + name, doubleParameters, stringParameters, booleanParameters });
  scene.environmentEffects = [
    effect('DirectionalLight', { intensity: 1, elevation: 45, rotation: 0, shadowDistance: 3000 },
      { color: '255;255;255', top: 'Z+', shadowRenderingMode: 'fittedToCameraView' },
      { isCastingShadow: true }),
    effect('AmbientLight', { intensity: 1 }, { color: '255;255;255' }),
    effect('ShadowSettings', {}, { shadowQuality: 'high', shadowFilter: 'pcf' }),
    effect('SSAO', { intensity: 1 }, {}),
  ];
};

module.exports = { prepareSpatialFixture };
