import { type I18n as I18nType } from '@lingui/core';
import * as React from 'react';
import { type MenuItemTemplate } from '../UI/Menu/Menu';
import { type ResourceKind } from '../ResourcesList/ResourceSource';
import { type MessageDescriptor } from '../Utils/i18n/MessageDescriptor';

// An "instance" here is the objects for which properties are shown.
export type Instance = unknown;
export type Instances<TInstance = Instance> = Array<TInstance>;

export type FieldVisibility = 'basic' | 'advanced' | 'deprecated';
export type FieldDisablingMethod = 'never' | 'always' | 'onValuesDifferent';

// "Value" fields are fields displayed in the properties.
export type ValueFieldCommonProperties<TInstance = Instance> = {
  name: string;
  getLabel?: (instance: TInstance) => string;
  getDescription?: (instance: TInstance) => string;
  hideLabel?: boolean;
  isHighlighted?: (instance: TInstance) => boolean;
  getExtraDescription?: (instance: TInstance) => string;
  hasImpactOnAllOtherFields?: boolean;
  canBeUnlimitedUsingMinus1?: boolean;
  disabled?: (instances: Array<TInstance>) => FieldDisablingMethod;
  onEditButtonBuildMenuTemplate?: (i18n: I18nType) => Array<MenuItemTemplate>;
  onEditButtonClick?: () => void;
  getValueFromDisplayedValue?: (arg0: string) => string;
  getDisplayedValueFromValue?: (arg0: string) => string;
  visibility?: FieldVisibility | null;
  defaultValue?: string | number | boolean | null;
};

export type FieldChoices = {
  value: string;
  label: MessageDescriptor;
  labelIsUserDefined?: boolean;
};

export type EnumIconField<TInstance = Instance> = Omit<
  ValueFieldCommonProperties<TInstance>,
  'isHighlighted'
> & {
  /** Only supported on compact property editors. */
  valueType: 'enumIcon';
  renderIcon: (value: boolean | string) => React.ReactNode;
  getValue: (instance: TInstance) => boolean | string;
  isHighlighted: (value: boolean | string) => boolean;
  setValue: (instance: TInstance, newValue: boolean | string) => void;
  getNextValue: (currentValue: boolean | string) => boolean | string;
};

// "Primitive" value fields are "simple" fields.
export type PrimitiveValueField<TInstance = Instance> =
  | (ValueFieldCommonProperties<TInstance> & {
      valueType: 'number';
      getValue: (instance: TInstance) => number | null;
      setValue: (instance: TInstance, newValue: number) => void;
      getChoices?: (() => Array<FieldChoices>) | null;
      /** Only supported on non compact property editors. */
      getEndAdornment?: (instance: TInstance) => {
        label: string;
        tooltipContent: React.ReactNode;
      };
      getEndAdornmentIcon?: (
        instance: TInstance
      ) => ((className: string) => React.ReactNode) | null | undefined;
      onClickEndAdornment?: (instance: TInstance) => void;
      renderLeftIcon?: (className?: string) => React.ReactNode;
    })
  | (ValueFieldCommonProperties<TInstance> & {
      valueType: 'string';
      getValue: (instance: TInstance) => string | null;
      setValue: (instance: TInstance, newValue: string) => void;
      getChoices?: (() => Array<FieldChoices>) | null;
      isHiddenWhenOnlyOneChoice?: boolean;
      isAutocompleted?: boolean;
      isAllowingAnyValue?: boolean;
      getEndAdornmentIcon?: (
        instance: TInstance
      ) => ((className: string) => React.ReactNode) | null | undefined;
      onClickEndAdornment?: (instance: TInstance) => void;
      renderLeftIcon?: (className?: string) => React.ReactNode;
    })
  | (ValueFieldCommonProperties<TInstance> & {
      valueType: 'boolean';
      getValue: (instance: TInstance) => boolean | null;
      setValue: (instance: TInstance, newValue: boolean) => void;
    })
  | EnumIconField<TInstance>
  | (ValueFieldCommonProperties<TInstance> & {
      valueType: 'color';
      getValue: (instance: TInstance) => string;
      setValue: (instance: TInstance, newValue: string) => void;
    })
  | (ValueFieldCommonProperties<TInstance> & {
      /** A number of which each bit is displayed as a toggle. */
      valueType: 'bitmask';
      getValue: (instance: TInstance) => number;
      setValue: (instance: TInstance, newValue: number) => void;
      firstBit: number;
      bitCount: number;
    })
  | (ValueFieldCommonProperties<TInstance> & {
      valueType: 'multilinestring';
      getValue: (instance: TInstance) => string;
      setValue: (instance: TInstance, newValue: string) => void;
    });

// "Resource" fields are showing a resource selector.
export type ResourceField<TInstance = Instance> =
  ValueFieldCommonProperties<TInstance> & {
    valueType: 'resource';
    resourceKind: ResourceKind;
    getValue: (instance: TInstance) => string;
    setValue: (instance: TInstance, newValue: string) => void;
    renderLeftIcon?: (className?: string) => React.ReactNode;
  };

export type LeaderboardIdField<TInstance = Instance> =
  ValueFieldCommonProperties<TInstance> & {
    valueType: 'leaderboardId';
    getValue: (instance: TInstance) => string;
    setValue: (instance: TInstance, newValue: string) => void;
  };

export type Title<TInstance = Instance> = {
  name: string;
  title: string;
  renderLeftIcon: (className?: string) => React.ReactNode;
  getValue?: (instance: TInstance) => string;
  nonFieldType: 'title';
  defaultValue?: string;
};

export type SectionTitle = {
  name: string;
  title: string;
  nonFieldType: 'sectionTitle';
  getValue: undefined;
};

export type VerticalCenterWithBar<TInstance = Instance> = {
  name: string;
  nonFieldType: 'verticalCenterWithBar';
  child: PrimitiveValueField<TInstance>;
};

export type ActionButton<TInstance = Instance> = {
  label: string;
  disabled: 'onValuesDifferent';
  getValue: (instance: TInstance) => string;
  nonFieldType: 'button';
  getIcon?: (arg0: { fontSize: string }) => React.ReactNode;
  showRightIcon?: boolean;
  onClick: (instance: TInstance) => void;
};

export type ToggleButtons<TInstance = Instance> =
  ValueFieldCommonProperties<TInstance> & {
    nonFieldType: 'toggleButtons';
    buttons: Array<{
      name: string;
      renderIcon: (className?: string) => React.ReactNode;
      tooltip: React.ReactNode;
      getValue: (instance: TInstance) => boolean;
      setValue: (instance: TInstance, newValue: boolean) => void;
    }>;
  };

// A value field is a primitive or a resource.
export type ValueField<TInstance = Instance> =
  | PrimitiveValueField<TInstance>
  | ResourceField<TInstance>
  | LeaderboardIdField<TInstance>;

// A field can be a primitive, a resource or a list of fields
export type Field<TInstance = Instance> =
  | PrimitiveValueField<TInstance>
  | ResourceField<TInstance>
  | LeaderboardIdField<TInstance>
  | SectionTitle
  | Title<TInstance>
  | ActionButton<TInstance>
  | ToggleButtons<TInstance>
  | VerticalCenterWithBar<TInstance>
  | {
      name: string;
      type: 'row' | 'column';
      preventWrap?: boolean;
      removeSpacers?: boolean;
      title?: string | null;
      /** A section inside a group, with a smaller title. */
      isSubgroup?: boolean;
      children: Array<Field<TInstance>>;
      isHidden?: (arg0: Array<TInstance>) => boolean;
    };

// The schema is the tree of all fields.
export type Schema<TInstance = Instance> = Array<Field<TInstance>>;
