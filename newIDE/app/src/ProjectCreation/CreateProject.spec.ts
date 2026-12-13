import { addDefaultLightToAllLayers } from './CreateProject';

const gd: libGDevelop = global.gd;

describe('default layer lighting', () => {
  it('adds the balanced Pixi lighting and tone curve only to 3D-capable layers', () => {
    const project = gd.ProjectHelper.createNewGDJSProject();
    try {
      const layout = project.insertNewLayout('Scene', 0);
      layout.insertNewLayer('World', 1);
      layout.insertNewLayer('Mixed', 2);
      layout.insertNewLayer('HUD', 3);
      layout.insertNewLayer('Lights', 4);
      layout.getLayer('World').setRenderingType('3d');
      layout.getLayer('Mixed').setRenderingType('2d+3d');
      layout.getLayer('HUD').setRenderingType('2d');
      layout.getLayer('Lights').setLightingLayer(true);
      addDefaultLightToAllLayers(layout);

      for (const name of ['', 'World', 'Mixed']) {
        const effects = layout.getLayer(name).getEffects();
        expect(effects.getEffectsCount()).toBe(3);
        const sun = effects.getEffect('3D Sun Light');
        expect(sun.getEffectType()).toBe('Scene3D::DirectionalLight');
        expect(sun.getDoubleParameter('intensity')).toBeCloseTo(1.65);
        expect(sun.getDoubleParameter('shadowNormalBias')).toBe(0);
        expect(sun.hasDoubleParameter('distanceFromCamera')).toBe(false);
        expect(sun.hasDoubleParameter('frustumSize')).toBe(false);
        expect(sun.getStringParameter('shadowFilter')).toBe('pcf');
        expect(sun.getDoubleParameter('shadowCascades')).toBe(3);
        expect(sun.getDoubleParameter('shadowLambda')).toBe(0.5);
        const sky = effects.getEffect('3D Ambient Hemisphere Light');
        expect(sky.getEffectType()).toBe('Scene3D::HemisphereLight');
        expect(sky.getDoubleParameter('intensity')).toBeCloseTo(0.45);
        expect(sky.getStringParameter('groundColor')).toBe('127;127;127');
        const tone = effects.getEffect('3D Tone Mapping');
        expect(tone.getEffectType()).toBe('Scene3D::ToneMapping');
        expect(tone.getStringParameter('mode')).toBe('ACES');
        expect(tone.getDoubleParameter('exposure')).toBe(1);
      }
      for (const name of ['HUD', 'Lights']) {
        expect(layout.getLayer(name).getEffects().getEffectsCount()).toBe(0);
      }
    } finally {
      project.delete();
    }
  });
});
