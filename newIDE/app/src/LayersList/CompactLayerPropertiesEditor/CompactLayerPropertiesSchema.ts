import { type I18n as I18nType } from '@lingui/core';
import { t } from '@lingui/macro';
import {
  type Schema,
  type Field,
  type FieldChoices,
  type Instance as SchemaInstance,
} from '../../PropertiesEditor/PropertiesEditorSchema';
import {
  rgbColorToRGBString,
  rgbStringAndAlphaToRGBColor,
} from '../../Utils/ColorTransformer';

const defaultCameraBehaviorChoices: Array<FieldChoices> = [
  {
    value: 'do-nothing',
    label: t`Keep centered (best for game content)`,
  },
  {
    value: 'top-left-anchored-if-never-moved',
    label: t`Keep top-left corner fixed (best for content that can extend)`,
  },
];
const getDefaultCameraBehaviorField = ({
  i18n,
}: {
  i18n: I18nType;
}): Field => ({
  name: 'Default camera behavior',
  getLabel: () => i18n._(t`Default camera behavior`),
  valueType: 'string',
  getChoices: () => defaultCameraBehaviorChoices,
  getValue: (instance: SchemaInstance) =>
    (instance as gdLayer).getDefaultCameraBehavior(),

  setValue: (instance: SchemaInstance, newValue: string) =>
    (instance as gdLayer).setDefaultCameraBehavior(newValue),
});

const renderingTypeChoices: Array<FieldChoices> = [
  { value: '2d', label: t`2D objects` },
  { value: '3d', label: t`3D objects` },
];
const getRenderingTypeField = (i18n: I18nType, onEditLayer: (layer: gdLayer) => void): Field => ({
  name: 'Rendering type',
  getLabel: () => i18n._(t`Rendering type`),
  valueType: 'string',
  getChoices: () => renderingTypeChoices,
  getValue: (instance: SchemaInstance) =>
    (instance as gdLayer).getRenderingType(),

  disabled: () => 'always',
  getDescription: () => i18n._(t`Use layer properties to change the type of an empty layer.`),
  setValue: (instance: SchemaInstance) => onEditLayer(instance as gdLayer),
});

const getFollowingBaseLayerCameraField = ({
  i18n,
}: {
  i18n: I18nType;
}): Field => ({
  name: 'Automatically follow the base layer',
  getLabel: () => i18n._(t`Automatically follow the base layer.`),
  valueType: 'boolean',
  getValue: (instance: SchemaInstance) =>
    (instance as gdLayer).isFollowingBaseLayerCamera(),

  setValue: (instance: SchemaInstance, newValue: boolean) =>
    (instance as gdLayer).setFollowBaseLayerCamera(newValue),
});

const getAmbientLightColorField = ({ i18n }: { i18n: I18nType }): Field => ({
  name: 'Ambient light color',
  getLabel: () => i18n._(t`Ambient light color`),
  valueType: 'color',

  getValue: (instance: SchemaInstance) => {
    const layer = instance as gdLayer;
    return rgbColorToRGBString({
      r: layer.getAmbientLightColorRed(),
      g: layer.getAmbientLightColorGreen(),
      b: layer.getAmbientLightColorBlue(),
    });
  },

  setValue: (instance: SchemaInstance, newColor: string) => {
    const layer = instance as gdLayer;
    const currentRgbColor = {
      r: layer.getAmbientLightColorRed(),
      g: layer.getAmbientLightColorGreen(),
      b: layer.getAmbientLightColorBlue(),
    };
    const newRgbColor = rgbStringAndAlphaToRGBColor(newColor);
    if (
      newRgbColor &&
      (newRgbColor.r !== currentRgbColor.r ||
        newRgbColor.g !== currentRgbColor.g ||
        newRgbColor.b !== currentRgbColor.b)
    ) {
      layer.setAmbientLightColor(newRgbColor.r, newRgbColor.g, newRgbColor.b);
    }
  },
});

export const makeSchema = ({
  i18n,
  onEditLayer,
  layersContainer,
}: {
  i18n: I18nType;
  onEditLayer: (layer: gdLayer) => void;
  layersContainer: gdLayersContainer;
}): Schema<gdLayer> => {
  return [
    getDefaultCameraBehaviorField({ i18n }),
    {
      name: 'Not a lighting layer',
      type: 'column',
      isHidden: (layers) => layers[0] && layers[0].isLightingLayer(),
      children: [
        getRenderingTypeField(i18n, onEditLayer),
      ],
    },
    {
      name: 'Optional lighting layer settings',
      type: 'column',
      isHidden: (layers) => layers[0] && !layers[0].isLightingLayer(),
      children: [
        {
          name: 'Lighting settings',
          title: i18n._(t`Lighting settings`),
          nonFieldType: 'sectionTitle',
          getValue: undefined,
        },
        getFollowingBaseLayerCameraField({ i18n }),
        getAmbientLightColorField({ i18n }),
      ],
    },
  ];
};
