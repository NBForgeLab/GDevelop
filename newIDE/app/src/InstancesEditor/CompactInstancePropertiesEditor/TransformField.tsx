import * as React from 'react';
import type { I18n } from '@lingui/core';
import { t } from '@lingui/macro';
import type { PrimitiveValueField } from '../../PropertiesEditor/PropertiesEditorSchema';
import LetterX from '../../UI/CustomSvgIcons/LetterX';
import LetterY from '../../UI/CustomSvgIcons/LetterY';
import LetterZ from '../../UI/CustomSvgIcons/LetterZ';
import RotateX from '../../UI/CustomSvgIcons/RotateX';
import RotateY from '../../UI/CustomSvgIcons/RotateY';
import RotateZ from '../../UI/CustomSvgIcons/RotateZ';
import LetterW from '../../UI/CustomSvgIcons/LetterW';
import LetterH from '../../UI/CustomSvgIcons/LetterH';
import LetterD from '../../UI/CustomSvgIcons/LetterD';

const definitions = {
  x: { name: 'X', label: t`X`, Icon: LetterX },
  y: { name: 'Y', label: t`Y`, Icon: LetterY },
  z: { name: 'Z', label: t`Z`, Icon: LetterZ },
  rotationX: { name: 'Rotation X', label: t`Rotation (X)`, Icon: RotateX },
  rotationY: { name: 'Rotation Y', label: t`Rotation (Y)`, Icon: RotateY },
  angle: { name: 'Angle', label: t`Rotation (Z)`, Icon: RotateZ },
  width: { name: 'Width', label: t`Width`, Icon: LetterW },
  height: { name: 'Height', label: t`Height`, Icon: LetterH },
  depth: { name: 'Depth', label: t`Depth`, Icon: LetterD },
};

export function transformField<T>(
  i18n: I18n,
  key: keyof typeof definitions,
  getValue: (instance: T) => number,
  setValue: (instance: T, value: number) => void
): Extract<PrimitiveValueField<T>, { valueType: 'number' }> {
  const { name, label, Icon } = definitions[key];
  return {
    name,
    getLabel: () => i18n._(label),
    valueType: 'number',
    getValue,
    setValue,
    renderLeftIcon: (className) => <Icon className={className} />,
  };
}
