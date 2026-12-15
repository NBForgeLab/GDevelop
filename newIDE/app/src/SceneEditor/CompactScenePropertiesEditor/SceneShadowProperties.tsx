import * as React from 'react';
import { Trans } from '@lingui/macro';
import {
  ensureShadowSettings,
  readShadowState,
} from '../../EffectsList/EnvironmentEffects';
import Checkbox from '../../UI/Checkbox';
import FlatButton from '../../UI/FlatButton';
import { ColumnStackLayout } from '../../UI/Layout';
import SelectField from '../../UI/SelectField';
import SelectOption from '../../UI/SelectOption';
import Text from '../../UI/Text';

export const SceneShadowProperties = ({
  effects,
  onChanged,
  onSelectLight,
}: {
  effects: gdEffectsContainer;
  onChanged: () => void;
  onSelectLight: (light: gdEffect) => void;
}) => {
  const { settings, enabled, casting, lights } = readShadowState(effects);
  const read = (name: string, fallback: string) =>
    settings?.hasStringParameter(name)
      ? settings.getStringParameter(name)
      : fallback;
  const change = (name: string, value: string) => {
    ensureShadowSettings(effects).setStringParameter(name, value);
    onChanged();
  };
  return (
    <ColumnStackLayout noMargin>
      <Checkbox
        id="scene-shadows-enabled"
        label={<Trans>Enable scene shadows</Trans>}
        checked={enabled}
        onCheck={(_, value) => {
          const owner = ensureShadowSettings(effects);
          owner.setEnabled(true);
          owner.setBooleanParameter('shadowsEnabled', value);
          onChanged();
        }}
      />
      <SelectField
        fullWidth
        id="scene-shadow-quality"
        floatingLabelText={<Trans>Shadow quality</Trans>}
        value={read('shadowQuality', 'medium')}
        onChange={(_, __, value: string) => change('shadowQuality', value)}
      >
        <SelectOption value="low" label={<Trans>Low (512)</Trans>} />
        <SelectOption value="medium" label={<Trans>Medium (1024)</Trans>} />
        <SelectOption value="high" label={<Trans>High (2048)</Trans>} />
        <SelectOption
          value="ultra"
          label={<Trans>Ultra (4096, high memory use)</Trans>}
        />
      </SelectField>
      <SelectField
        fullWidth
        id="scene-shadow-filter"
        floatingLabelText={<Trans>Shadow filter</Trans>}
        value={read('shadowFilter', 'pcf')}
        onChange={(_, __, value: string) => change('shadowFilter', value)}
      >
        <SelectOption value="hard" label={<Trans>Hard edges</Trans>} />
        <SelectOption value="pcf" label={<Trans>PCF (4 samples)</Trans>} />
        <SelectOption
          value="pcf-high"
          label={<Trans>PCF High (9 samples)</Trans>}
        />
      </SelectField>
      <Text size="body2" noMargin>
        <Trans>
          Lights casting shadows: {casting.length} of {lights.length}
        </Trans>
      </Text>
      {lights.map((light) => (
        <FlatButton
          key={light.ptr}
          label={
            casting.includes(light) ? (
              <Trans>{light.getName()} (casting)</Trans>
            ) : (
              <Trans>{light.getName()} (off)</Trans>
            )
          }
          onClick={() => onSelectLight(light)}
        />
      ))}
    </ColumnStackLayout>
  );
};
