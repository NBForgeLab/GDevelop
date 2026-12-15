import {
  acceptsEffectProperty,
  getPropertyChoices,
} from './LayerEffectProperties';
import { setEffectDefaultParameters } from '../../EffectsList/EnumerateEffects';
const gd: libGDevelop = global.gd;

describe('3D effect properties for the editor and event sheet', () => {
  it('filters layer properties by the actual event value type', () => {
    expect(acceptsEffectProperty('SetLayerEffectParameter', 'choice')).toBe(
      false
    );
    expect(acceptsEffectProperty('SetLayerEffectParameter', 'number')).toBe(
      true
    );
    expect(
      acceptsEffectProperty('SetLayerEffectBooleanParameter', 'boolean')
    ).toBe(true);
    expect(
      acceptsEffectProperty('SetLayerEffectBooleanParameter', 'number')
    ).toBe(false);
    expect(
      acceptsEffectProperty('SetLayerEffectStringParameter', 'choice')
    ).toBe(true);
    expect(
      acceptsEffectProperty('SetLayerEffectStringParameter', 'color')
    ).toBe(true);
    expect(
      acceptsEffectProperty('SetLayerEffectStringParameter', 'boolean')
    ).toBe(false);
  });

  it('loads all real 3D descriptors and initializes each property with its declared type and default', () => {
    const source = require('../../../../../Extensions/3D/JsExtension.js');
    const extension: gdPlatformExtension = source.createExtension(
      (s: string) => s,
      gd
    );
    const project = gd.ProjectHelper.createNewGDJSProject();
    try {
      const effects = project
        .insertNewLayout('Scene', 0)
        .getEnvironmentEffects();
      const types = extension.getExtensionEffectTypes().toJSArray();
      expect(types.sort()).toEqual([
        'AmbientLight', 'Bloom', 'BrightnessAndContrast', 'DirectionalLight',
        'ExponentialFog', 'Exposure', 'HemisphereLight', 'HueAndSaturation',
        'LinearFog', 'SSAO', 'ShadowSettings', 'Skybox', 'ToneMapping',
      ].map(type => 'Scene3D::' + type));
      for (const type of types) {
        const metadata = extension.getEffectMetadata(type);
        const effect = effects.insertNewEffect(type, 0);
        effect.setEffectType(type);
        setEffectDefaultParameters(effect, metadata);
        const properties = metadata.getProperties();
        for (const name of properties.keys().toJSArray()) {
          const p = properties.get(name);
          const value = p.getValue();
          switch (p.getType().toLowerCase()) {
            case 'number':
              expect(effect.getDoubleParameter(name)).toBe(Number(value));
              break;
            case 'boolean':
              expect(effect.getBooleanParameter(name)).toBe(value === 'true');
              break;
            case 'choice':
              expect(getPropertyChoices(p)?.choices).toContain(value);
              expect(effect.getStringParameter(name)).toBe(value);
              break;
            default:
              expect(effect.getStringParameter(name)).toBe(value);
          }
        }
      }
      const sun = extension
        .getEffectMetadata('Scene3D::DirectionalLight')
        .getProperties();
      const shadows = extension.getEffectMetadata('Scene3D::ShadowSettings').getProperties();
      expect(getPropertyChoices(sun.get('shadowBiasMode'))?.choices).toEqual(['automatic', 'manual']);
      expect(acceptsEffectProperty('Scene3D::SetEnvironmentEffectBooleanParameter',
        shadows.get('shadowsEnabled').getType())).toBe(true);
      expect(sun.keys().toJSArray()).not.toContain('shadowQuality');
      expect(sun.keys().toJSArray()).not.toContain('shadowFilter');
      expect(getPropertyChoices(shadows.get('shadowQuality'))?.choices).toEqual([
        'low',
        'medium',
        'high',
        'ultra',
      ]);
      expect(getPropertyChoices(shadows.get('shadowFilter'))?.choices).toEqual([
        'hard',
        'pcf',
        'pcf-high',
      ]);
      expect(sun.keys().toJSArray()).not.toContain('shadowSoftness');
      const ao = extension.getEffectMetadata('Scene3D::SSAO').getProperties();
      expect(getPropertyChoices(ao.get('quality'))?.defaultChoice).toBe('High');
      expect(getPropertyChoices(ao.get('resolution'))?.defaultChoice).toBe(
        'inherit'
      );
      expect(getPropertyChoices(ao.get('maxDistance'))).toBeNull();
    } finally {
      project.delete();
      extension.delete();
    }
  });
});
