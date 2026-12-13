import type { ParameterFieldProps } from './ParameterFieldCommons';
import {
  getPreviousParameterValue,
  tryExtractStringLiteralContent,
} from './ParameterMetadataTools';
import { mapVector } from '../../Utils/MapFor';
import { getChoiceDisplayLabel } from '../../Utils/ChoiceLabel';

const gd: libGDevelop = global.gd;

// Resolve the actual effect only for literal layer and effect names. Expressions
// are evaluated by the game and may point at a different layer on each frame.
function resolveProperties(props: ParameterFieldProps, propertyIndex: number) {
  const { project, scope, instruction, expression } = props;
  const source = scope.layout || scope.eventsBasedObject;
  if (!source || !project || propertyIndex < 2) return null;
  const layerValue = getPreviousParameterValue({
    instruction,
    expression,
    parameterIndex: propertyIndex - 1,
  });
  const layerName = layerValue
    ? tryExtractStringLiteralContent(layerValue)
    : '';
  const effectName = tryExtractStringLiteralContent(
    getPreviousParameterValue({
      instruction,
      expression,
      parameterIndex: propertyIndex,
    })
  );
  if (layerName == null || !effectName) return null;
  const layers = source.getLayers();
  if (!layers.hasLayerNamed(layerName)) return null;
  const effects = layers.getLayer(layerName).getEffects();
  if (!effects.hasEffectNamed(effectName)) return null;
  const type = effects.getEffect(effectName).getEffectType();
  return gd.MetadataProvider.getEffectMetadata(
    project.getCurrentPlatform(),
    type
  ).getProperties();
}

export function acceptsEffectProperty(action: string, type: string): boolean {
  switch (action) {
    case 'SetLayerEffectParameter':
      return type === 'number' || type === 'numberwithchoices';
    case 'SetLayerEffectBooleanParameter':
      return type === 'boolean';
    case 'SetLayerEffectStringParameter':
      return !['number', 'numberwithchoices', 'boolean'].includes(type);
    default:
      return true;
  }
}
export function getLayerPropertyNames(props: ParameterFieldProps) {
  const properties = resolveProperties(props, props.parameterIndex ?? 0);
  if (!properties) return [];
  const type = props.instruction?.getType() || '';
  return properties
    .keys()
    .toJSArray()
    .filter((name: string) =>
      acceptsEffectProperty(type, properties.get(name).getType().toLowerCase())
    )
    .sort();
}

export function getLayerPropertyChoices(props: ParameterFieldProps) {
  const { instruction, parameterIndex } = props;
  if (
    instruction?.getType() !== 'SetLayerEffectStringParameter' ||
    parameterIndex === undefined
  )
    return null;
  const name = tryExtractStringLiteralContent(
    getPreviousParameterValue({
      instruction,
      expression: undefined,
      parameterIndex,
    })
  );
  if (!name) return null;
  const properties = resolveProperties(props, parameterIndex - 1);
  if (!properties || !properties.keys().toJSArray().includes(name)) return null;
  return getPropertyChoices(properties.get(name));
}

export function getPropertyChoices(property: gdPropertyDescriptor) {
  if (property.getType().toLowerCase() !== 'choice') return null;
  const labels = new Map<string, string>();
  const choices = mapVector(property.getChoices(), (choice) => {
    const value = choice.getValue();
    labels.set(value, getChoiceDisplayLabel(value, choice.getLabel()));
    return value;
  });
  for (const value of property.getExtraInfo().toJSArray())
    if (!labels.has(value)) {
      labels.set(value, value);
      choices.push(value);
    }
  if (!labels.size) return null;
  return { choices, labels, defaultChoice: property.getValue() };
}
