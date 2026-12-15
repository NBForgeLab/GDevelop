import type { Schema } from '../PropertiesEditor/PropertiesEditorSchema';

const exclusiveEnvironmentSlot = (type: string): string | null => {
  switch (type) {
    case 'Scene3D::LinearFog':
    case 'Scene3D::ExponentialFog':
      return 'fog';
    case 'Scene3D::Exposure':
    case 'Scene3D::ToneMapping':
    case 'Scene3D::Skybox':
    case 'Scene3D::HemisphereLight':
      return type;
    default:
      return null;
  }
};

export const canAddEnvironmentEffect = (
  effects: gdEffectsContainer,
  type: string
): boolean => {
  if (type === 'Scene3D::ShadowSettings') return false;
  const slot = exclusiveEnvironmentSlot(type);
  if (!slot) return true;
  for (let index = 0; index < effects.getEffectsCount(); index++) {
    if (
      exclusiveEnvironmentSlot(effects.getEffectAt(index).getEffectType()) ===
      slot
    )
      return false;
  }
  return true;
};

export const readShadowState = (effects: gdEffectsContainer) => {
  let settings: gdEffect | undefined;
  const lights: gdEffect[] = [];
  for (let i = 0; i < effects.getEffectsCount(); ++i) {
    const effect = effects.getEffectAt(i);
    switch (effect.getEffectType()) {
      case 'Scene3D::ShadowSettings':
        settings = effect;
        break;
      case 'Scene3D::DirectionalLight':
        lights.push(effect);
        break;
    }
  }
  const enabled =
    !settings ||
    (settings.isEnabled() &&
      (!settings.hasBooleanParameter('shadowsEnabled') ||
        settings.getBooleanParameter('shadowsEnabled')));
  const casting = lights.filter(
    (light) =>
      enabled &&
      light.isEnabled() &&
      light.hasBooleanParameter('isCastingShadow') &&
      light.getBooleanParameter('isCastingShadow')
  );
  return { settings, enabled, lights, casting };
};

// Older scenes may have no settings owner. Reading them must not dirty the project.
export const ensureShadowSettings = (effects: gdEffectsContainer): gdEffect => {
  const { settings } = readShadowState(effects);
  if (settings) return settings;
  let name = '3D Shadows';
  for (let i = 2; effects.hasEffectNamed(name); ++i) name = '3D Shadows ' + i;
  const owner = effects.insertNewEffect(name, effects.getEffectsCount());
  owner.setEffectType('Scene3D::ShadowSettings');
  owner.setBooleanParameter('shadowsEnabled', true);
  owner.setStringParameter('shadowQuality', 'medium');
  owner.setStringParameter('shadowFilter', 'pcf');
  return owner;
};

export const isLightFieldVisible = (effect: gdEffect, key: string): boolean => {
  if (!key.startsWith('shadow') && key !== 'minimumShadowBias') return true;
  if (
    !effect.hasBooleanParameter('isCastingShadow') ||
    !effect.getBooleanParameter('isCastingShadow')
  )
    return false;
  const mode = effect.hasStringParameter('shadowRenderingMode')
    ? effect.getStringParameter('shadowRenderingMode')
    : 'fittedToCameraView';
  switch (key) {
    case 'shadowBoxSize':
      return mode === 'cameraBox';
    case 'shadowLambda':
      return (
        mode === 'fittedToCameraView' &&
        (!effect.hasDoubleParameter('shadowCascades') ||
          effect.getDoubleParameter('shadowCascades') > 1)
      );
    case 'shadowDistance':
    case 'shadowCascades':
      return mode === 'fittedToCameraView';
    case 'minimumShadowBias':
    case 'shadowNormalBias':
      return effect.hasStringParameter('shadowBiasMode')
        ? effect.getStringParameter('shadowBiasMode') === 'manual'
        : ['minimumShadowBias', 'shadowNormalBias'].some(
            (name) =>
              effect.hasDoubleParameter(name) &&
              effect.getDoubleParameter(name) > 0
          );
    default:
      return true;
  }
};

export const visibleEnvironmentSchema = (
  schema: Schema<gdEffect>,
  effect: gdEffect,
  separateExposure: boolean
): Schema<gdEffect> => {
  const type = effect.getEffectType();
  if (
    type !== 'Scene3D::DirectionalLight' &&
    type !== 'Scene3D::ToneMapping' &&
    type !== 'Scene3D::Exposure'
  )
    return schema;
  return schema.flatMap((field): Schema<gdEffect> => {
    if ('children' in field) {
      const children = visibleEnvironmentSchema(
        field.children,
        effect,
        separateExposure
      );
      return children.length ? [{ ...field, children }] : [];
    }
    if (!('name' in field)) return [field];
    if (
      field.name === 'exposure' &&
      (type === 'Scene3D::Exposure') !== separateExposure
    )
      return [];
    if (
      type === 'Scene3D::DirectionalLight' &&
      !isLightFieldVisible(effect, field.name)
    )
      return [];
    if (
      field.name === 'shadowBiasMode' &&
      'valueType' in field &&
      field.valueType === 'string' &&
      !effect.hasStringParameter('shadowBiasMode') &&
      isLightFieldVisible(effect, 'minimumShadowBias')
    ) {
      return [{ ...field, getValue: () => 'manual' }];
    }
    return [field];
  });
};
