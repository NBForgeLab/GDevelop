import * as React from 'react';
import SelectOption from '../UI/SelectOption';
import { type ResourceManagementProps } from '../ResourcesList/ResourceSource';
import {
  ResponsiveLineStackLayout,
  ColumnStackLayout,
  LineStackLayout,
} from '../UI/Layout';
import CompactSelectField from '../UI/CompactSelectField';
import CompactSemiControlledTextField from '../UI/CompactSemiControlledTextField';
import CompactSemiControlledNumberField from '../UI/CompactSemiControlledNumberField';
import { type UnsavedChanges } from '../MainFrame/UnsavedChangesContext';
import { Column, Line, Spacer, marginsSize } from '../UI/Grid';
import Text from '../UI/Text';
import useForceUpdate from '../Utils/UseForceUpdate';
import Edit from '../UI/CustomSvgIcons/Edit';
import IconButton from '../UI/IconButton';
import FlatButton from '../UI/FlatButton';
import VerticallyCenterWithBar from '../UI/VerticallyCenterWithBar';
import GDevelopThemeContext from '../UI/Theme/GDevelopThemeContext';
import { textEllipsisStyle } from '../UI/TextEllipsis';
import CompactPropertiesEditorRowField from './CompactPropertiesEditorRowField';
import CompactToggleButtons from '../UI/CompactToggleButtons';
import { CompactToggleField } from '../UI/CompactToggleField';
import { CompactTextAreaField } from '../UI/CompactTextAreaField';
import { CompactBitmaskField } from '../UI/CompactBitmaskField';
import { CompactColorField } from '../UI/CompactColorField';
import { rgbOrHexToRGBString } from '../Utils/ColorTransformer';
import { CompactResourceSelectorWithThumbnail } from '../ResourcesList/CompactResourceSelectorWithThumbnail';
import CompactLeaderboardIdPropertyField from './CompactLeaderboardIdPropertyField';
import {
  type Schema,
  type ValueField,
  type ActionButton,
  type Title,
  type ResourceField,
  type LeaderboardIdField,
  type Instances,
  type PrimitiveValueField,
  type ToggleButtons,
  type VerticalCenterWithBar,
} from '../PropertiesEditor/PropertiesEditorSchema';
import {
  getFieldValue,
  getFieldStringValue,
  getFieldNumberValue,
  getFieldBitmaskValue,
  hasMixedValues,
  getDisabled,
} from '../PropertiesEditor';

type Props<TInstance> = {
  onInstancesModified?: (instances: Instances<TInstance>) => void;
  onRefreshAllFields: () => void;
  instances: Instances<TInstance>;
  schema: Schema<TInstance>;
  mode?: 'column' | 'row';
  preventWrap?: boolean;
  removeSpacers?: boolean;
  isHidden?: (arg0: Array<TInstance>) => boolean;
  // If set, render the "extra" description content from fields
  // (see getExtraDescription).
  renderExtraDescriptionText?: (extraDescription: string) => string;
  unsavedChanges?: UnsavedChanges | null;
  // Optional context:
  project?: gdProject | null;
  resourceManagementProps?: ResourceManagementProps | null;
};

const styles = {
  columnContainer: {
    display: 'flex',
    flexDirection: 'column',
  },
  fieldContainer: {
    flex: 1,
    display: 'flex',
    flexDirection: 'row',
    alignItems: 'baseline',
  },
  field: {
    flex: 1,
    width: 'auto',
  },
  subHeader: {
    paddingLeft: 0,
  },
  container: { flex: 1, minWidth: 0 },
  separator: {
    marginTop: marginsSize,
    borderTop: '1px solid black', // Border color is changed in the component.
  },
  level2Separator: {
    flex: 1,
    borderTop: '1px solid black', // Border color is changed in the component.
  },
};

export const Separator = (): React.ReactElement => {
  const gdevelopTheme = React.useContext(GDevelopThemeContext);
  return (
    <div
      style={{
        ...styles.separator,
        borderColor: gdevelopTheme.listItem.separatorColor,
      }}
    />
  );
};

export const Level2Separator = (): React.ReactElement => {
  const gdevelopTheme = React.useContext(GDevelopThemeContext);
  return (
    <div
      style={{
        ...styles.level2Separator,
        borderColor: gdevelopTheme.listItem.separatorColor,
      }}
    />
  );
};

const getFieldEndAdornmentIcon = <TInstance,>({
  instances,
  field,
}: {
  instances: Instances<TInstance>;
  field: ValueField<TInstance>;
}): ((className: string) => React.ReactNode) | null | undefined => {
  if (!instances[0]) {
    console.warn(
      'getFieldEndAdornmentIcon was called with an empty list of instances (or containing undefined). This is a bug that should be fixed.'
    );
    return null;
  }
  if (!('getEndAdornmentIcon' in field) || !field.getEndAdornmentIcon)
    return null;

  for (const instance of instances) {
    const getEndAdornmentIcon = field.getEndAdornmentIcon(instance);
    if (getEndAdornmentIcon) return getEndAdornmentIcon;
  }
  return null;
};

const isFieldHighlighted = <TInstance,>({
  instances,
  field,
}: {
  instances: Instances<TInstance>;
  field: ValueField<TInstance>;
}): boolean => {
  if (!instances[0]) {
    console.warn(
      'isFieldHighlighted was called with an empty list of instances (or containing undefined). This is a bug that should be fixed.'
    );
    return false;
  }

  return field.valueType !== 'enumIcon' && field.isHighlighted
    ? field.isHighlighted(instances[0])
    : false;
};

const getFieldLabel = <TInstance,>({
  instances,
  field,
}: {
  instances: Instances<TInstance>;
  field: ValueField<TInstance>;
}): string => {
  if (!instances[0]) {
    console.warn(
      'getFieldLabel was called with an empty list of instances (or containing undefined). This is a bug that should be fixed.'
    );
    return field.name;
  }

  if (field.getLabel) return field.getLabel(instances[0]);

  return field.name;
};

const CompactPropertiesEditor = <TInstance,>({
  onInstancesModified,
  onRefreshAllFields,
  instances,
  schema,
  mode,
  renderExtraDescriptionText,
  unsavedChanges,
  project,
  resourceManagementProps,
  preventWrap,
  removeSpacers,
  isHidden,
}: Props<TInstance>): null | React.ReactNode => {
  const forceUpdate = useForceUpdate();

  const onFieldChanged = React.useCallback(
    ({
      instances,
      hasImpactOnAllOtherFields,
    }: {
      instances: Instances<TInstance>;
      hasImpactOnAllOtherFields: boolean | null | undefined;
    }) => {
      // This properties editor is dealing with fields that are
      // responsible to update their state (see field.setValue).

      if (unsavedChanges) unsavedChanges.triggerUnsavedChanges();
      if (onInstancesModified) onInstancesModified(instances);
      if (hasImpactOnAllOtherFields) {
        if (onRefreshAllFields) onRefreshAllFields();
      }
      forceUpdate();
    },
    [unsavedChanges, onInstancesModified, onRefreshAllFields, forceUpdate]
  );

  const getFieldDescription = React.useCallback(
    (field: ValueField<TInstance>): string | null | undefined => {
      if (!instances[0]) {
        console.warn(
          'getFieldDescription was called with an empty list of instances (or containing undefined). This is a bug that should be fixed.'
        );
        return undefined;
      }

      const descriptions: Array<string> = [];
      if (field.getDescription)
        descriptions.push(field.getDescription(instances[0]));
      if (renderExtraDescriptionText && field.getExtraDescription)
        descriptions.push(
          renderExtraDescriptionText(field.getExtraDescription(instances[0]))
        );

      return descriptions.join('\n') || undefined;
    },
    [instances, renderExtraDescriptionText]
  );

  const renderInputField = React.useCallback(
    (field: PrimitiveValueField<TInstance>) => {
      if (field.name === 'PLEASE_ALSO_SHOW_EDIT_BUTTON_THANKS') return null; // This special property was used in GDevelop 4 IDE to ask for a Edit button to be shown, ignore it.

      if (field.valueType === 'boolean') {
        const { setValue } = field;
        const mixedValues = hasMixedValues({ instances, field });
        return (
          <CompactToggleField
            key={field.name}
            label={getFieldLabel({ instances, field })}
            markdownDescription={getFieldDescription(field)}
            id={field.name}
            checked={Boolean(getFieldValue({ instances, field }))}
            onCheck={(newValue) => {
              instances.forEach((i) => setValue(i, newValue));
              onFieldChanged({
                instances,
                hasImpactOnAllOtherFields: field.hasImpactOnAllOtherFields,
              });
            }}
            disabled={getDisabled({ instances, field, mixedValues })}
            fullWidth
            labelColor={
              isFieldHighlighted({ instances, field }) ? 'primary' : 'secondary'
            }
          />
        );
      } else if (field.valueType === 'number') {
        const { setValue, onClickEndAdornment } = field;

        const mixedValues = hasMixedValues({ instances, field });
        const value: number | '' = mixedValues
          ? ''
          : getFieldNumberValue({
              instances,
              field,
            });
        const commonProps = {
          key: field.name,
          id: field.name,
          value,
          placeholder: mixedValues ? '(Multiple values)' : undefined,
          onChange: (newValue: number) => {
            // If the value is not a number, the user is probably still typing, adding a dot or a comma.
            // So don't update the value, it will be reverted if they leave the field.
            if (isNaN(newValue)) return;
            instances.forEach((i) => setValue(i, newValue));
            onFieldChanged({
              instances,
              hasImpactOnAllOtherFields: field.hasImpactOnAllOtherFields,
            });
          },
          disabled: getDisabled({ instances, field, mixedValues }),
          renderEndAdornmentOnHover:
            getFieldEndAdornmentIcon({ instances, field }) || undefined,
          onClickEndAdornment: () => {
            if (!onClickEndAdornment) return;
            instances.forEach((i) => onClickEndAdornment(i));
            onFieldChanged({
              instances,
              hasImpactOnAllOtherFields: field.hasImpactOnAllOtherFields,
            });
          },
          getValueFromDisplayedValue: field.getValueFromDisplayedValue,
          getDisplayedValueFromValue: field.getDisplayedValueFromValue,
        };
        if (field.renderLeftIcon || field.hideLabel) {
          return (
            <CompactSemiControlledNumberField
              {...commonProps}
              canBeUnlimitedUsingMinus1={field.canBeUnlimitedUsingMinus1}
              useLeftIconAsNumberControl
              renderLeftIcon={field.renderLeftIcon}
              leftIconTooltip={getFieldLabel({ instances, field })}
            />
          );
        } else {
          const { key, ...otherCommonProps } = commonProps;
          return (
            <CompactPropertiesEditorRowField
              key={key}
              label={getFieldLabel({ instances, field })}
              markdownDescription={getFieldDescription(field)}
              field={
                <CompactSemiControlledNumberField
                  canBeUnlimitedUsingMinus1={field.canBeUnlimitedUsingMinus1}
                  {...otherCommonProps}
                />
              }
              labelColor={
                isFieldHighlighted({ instances, field })
                  ? 'primary'
                  : 'secondary'
              }
            />
          );
        }
      } else if (field.valueType === 'color') {
        const { setValue } = field;

        const mixedValues = hasMixedValues({ instances, field });
        const value = getFieldStringValue({
          instances,
          field,
        });
        return (
          <CompactPropertiesEditorRowField
            key={field.name}
            label={getFieldLabel({ instances, field })}
            markdownDescription={getFieldDescription(field)}
            field={
              <CompactColorField
                id={field.name}
                disableAlpha
                color={mixedValues ? '' : value}
                placeholder={mixedValues ? '(Multiple values)' : undefined}
                onChange={(color) => {
                  if (color === '' && mixedValues) {
                    return;
                  }
                  const rgbString =
                    color.length === 0 ? '' : rgbOrHexToRGBString(color);
                  instances.forEach((i) => setValue(i, rgbString));
                  onFieldChanged({
                    instances,
                    hasImpactOnAllOtherFields: field.hasImpactOnAllOtherFields,
                  });
                }}
                disabled={getDisabled({ instances, field, mixedValues })}
              />
            }
            labelColor={
              isFieldHighlighted({ instances, field }) ? 'primary' : 'secondary'
            }
          />
        );
      } else if (field.valueType === 'enumIcon') {
        const rawValue = getFieldValue({ instances, field });
        const value: boolean | string =
          typeof rawValue === 'string' || typeof rawValue === 'boolean'
            ? rawValue
            : false;
        const mixedValues = hasMixedValues({ instances, field });
        return (
          <IconButton
            key={field.name}
            id={field.name}
            size="small"
            tooltip={getFieldLabel({ instances, field })}
            selected={field.isHighlighted(value)}
            onClick={() => {
              instances.forEach((i) =>
                field.setValue(i, field.getNextValue(value))
              );
              onFieldChanged({
                instances,
                hasImpactOnAllOtherFields: field.hasImpactOnAllOtherFields,
              });
            }}
            disabled={getDisabled({ instances, field, mixedValues })}
          >
            {field.renderIcon(value)}
          </IconButton>
        );
      } else if (field.valueType === 'bitmask') {
        const { setValue, firstBit, bitCount } = field;
        const mixedValues = hasMixedValues({ instances, field });
        return (
          <CompactBitmaskField
            key={field.name}
            id={field.name}
            label={getFieldLabel({ instances, field })}
            markdownDescription={getFieldDescription(field)}
            value={mixedValues ? 0 : getFieldBitmaskValue({ instances, field })}
            firstBit={firstBit}
            bitCount={bitCount}
            onChange={(newValue) => {
              instances.forEach((i) => setValue(i, newValue));
              onFieldChanged({
                instances,
                hasImpactOnAllOtherFields: field.hasImpactOnAllOtherFields,
              });
            }}
            disabled={getDisabled({ instances, field, mixedValues })}
            labelColor={
              isFieldHighlighted({ instances, field }) ? 'primary' : 'secondary'
            }
          />
        );
      } else if (field.valueType === 'multilinestring') {
        const { setValue } = field;
        const mixedValues = hasMixedValues({ instances, field });
        return (
          <CompactTextAreaField
            key={field.name}
            id={field.name}
            onChange={(text) => {
              instances.forEach((i) => setValue(i, text || ''));
              onFieldChanged({
                instances,
                hasImpactOnAllOtherFields: field.hasImpactOnAllOtherFields,
              });
            }}
            value={
              mixedValues
                ? ''
                : getFieldStringValue({
                    instances,
                    field,
                  })
            }
            placeholder={mixedValues ? '(Multiple values)' : undefined}
            label={getFieldLabel({ instances, field })}
            markdownDescription={getFieldDescription(field)}
            labelColor={
              isFieldHighlighted({ instances, field }) ? 'primary' : 'secondary'
            }
            disabled={getDisabled({ instances, field, mixedValues })}
          />
        );
      } else {
        const {
          // TODO: Still support onEditButtonClick & onEditButtonBuildMenuTemplate ?
          // onEditButtonBuildMenuTemplate,
          // onEditButtonClick,
          setValue,
          onClickEndAdornment,
        } = field;
        const mixedValues = hasMixedValues({ instances, field });
        const commonProps = {
          key: field.name,
          id: field.name,
          value: mixedValues
            ? ''
            : getFieldStringValue({
                instances,
                field,
              }),
          placeholder: mixedValues ? '(Multiple values)' : undefined,
          onChange: (newValue: string) => {
            instances.forEach((i) => setValue(i, newValue || ''));
            onFieldChanged({
              instances,
              hasImpactOnAllOtherFields: field.hasImpactOnAllOtherFields,
            });
          },

          disabled: getDisabled({ instances, field, mixedValues }),
          renderEndAdornmentOnHover:
            getFieldEndAdornmentIcon({ instances, field }) || undefined,
          onClickEndAdornment: () => {
            if (!onClickEndAdornment) return;
            instances.forEach((i) => onClickEndAdornment(i));
            onFieldChanged({
              instances,
              hasImpactOnAllOtherFields: field.hasImpactOnAllOtherFields,
            });
          },
        };
        if (field.renderLeftIcon || field.hideLabel) {
          return (
            <CompactSemiControlledTextField
              {...commonProps}
              renderLeftIcon={field.renderLeftIcon}
              leftIconTooltip={getFieldLabel({ instances, field })}
            />
          );
        } else {
          const { key, ...otherCommonProps } = commonProps;

          return (
            <CompactPropertiesEditorRowField
              key={key}
              label={getFieldLabel({ instances, field })}
              markdownDescription={getFieldDescription(field)}
              field={<CompactSemiControlledTextField {...otherCommonProps} />}
              labelColor={
                isFieldHighlighted({ instances, field })
                  ? 'primary'
                  : 'secondary'
              }
            />
          );
        }
      }
    },
    [instances, getFieldDescription, onFieldChanged]
  );

  const renderSelectField = React.useCallback(
    (field: ValueField<TInstance>) => {
      if (!('getChoices' in field) || !field.getChoices || !field.getValue)
        return null;

      const choices = field.getChoices();
      if (
        choices.length < 2 &&
        'isHiddenWhenOnlyOneChoice' in field &&
        field.isHiddenWhenOnlyOneChoice
      ) {
        return null;
      }
      const children = choices.map(({ value, label, labelIsUserDefined }) => (
        <SelectOption
          key={value}
          value={value}
          label={label}
          shouldNotTranslate={labelIsUserDefined}
        />
      ));

      const mixedValues = hasMixedValues({ instances, field });
      const value = getFieldStringValue({
        instances,
        field,
      });
      if (mixedValues) {
        children.splice(
          0,
          0,
          <SelectOption
            key={value}
            value={'(Multiple values)'}
            label={'(Multiple values)'}
            shouldNotTranslate={true}
          />
        );
      }

      let compactSelectField;
      if (field.valueType === 'number') {
        const { setValue } = field;
        compactSelectField = (
          <CompactSelectField
            key={field.name}
            value={mixedValues ? '(Multiple values)' : '' + value}
            id={field.name}
            onChange={(newValue: string) => {
              if (mixedValues && newValue === '(Multiple values)') {
                return;
              }
              instances.forEach((i) => setValue(i, parseFloat(newValue) || 0));
              onFieldChanged({
                instances,
                hasImpactOnAllOtherFields: field.hasImpactOnAllOtherFields,
              });
            }}
            disabled={getDisabled({ instances, field, mixedValues })}
          >
            {children}
          </CompactSelectField>
        );
      } else if (field.valueType === 'string') {
        const { setValue } = field;
        compactSelectField = (
          <CompactSelectField
            key={field.name}
            value={mixedValues ? '(Multiple values)' : value}
            id={field.name}
            onChange={(newValue: string) => {
              if (mixedValues && newValue === '(Multiple values)') {
                return;
              }
              instances.forEach((i) => setValue(i, newValue || ''));
              onFieldChanged({
                instances,
                hasImpactOnAllOtherFields: field.hasImpactOnAllOtherFields,
              });
            }}
            disabled={getDisabled({ instances, field, mixedValues })}
            renderLeftIcon={field.renderLeftIcon}
            leftIconTooltip={getFieldLabel({ instances, field })}
          >
            {children}
          </CompactSelectField>
        );
      }

      if (!compactSelectField) return null;
      if (field.renderLeftIcon || field.hideLabel) return compactSelectField;

      return (
        <CompactPropertiesEditorRowField
          key={field.name}
          label={getFieldLabel({ instances, field })}
          markdownDescription={getFieldDescription(field)}
          field={compactSelectField}
          labelColor={
            isFieldHighlighted({ instances, field }) ? 'primary' : 'secondary'
          }
        />
      );
    },
    [instances, getFieldDescription, onFieldChanged]
  );

  const renderButton = React.useCallback(
    (field: ActionButton<TInstance>) => {
      let disabled = false;
      if (field.disabled === 'onValuesDifferent') {
        disabled = hasMixedValues({
          instances,
          field,
        });
      }
      return (
        <FlatButton
          key={`button-${field.label}`}
          fullWidth
          primary
          leftIcon={
            field.showRightIcon ? null : field.getIcon ? (
              field.getIcon({ fontSize: 'small' })
            ) : (
              <Edit fontSize="small" />
            )
          }
          rightIcon={
            !field.showRightIcon ? null : field.getIcon ? (
              field.getIcon({ fontSize: 'small' })
            ) : (
              <Edit fontSize="small" />
            )
          }
          disabled={disabled}
          label={field.label}
          onClick={() => {
            if (!instances[0]) return;
            field.onClick(instances[0]);
          }}
        />
      );
    },
    [instances]
  );

  const renderToggleButtons = React.useCallback(
    (field: ToggleButtons<TInstance>) => {
      const buttons = field.buttons.map((button) => {
        // Button is toggled if all instances have a truthy value for it.
        const isToggled =
          instances.filter((instance) => button.getValue(instance)).length ===
          instances.length;
        return {
          id: button.name,
          renderIcon: button.renderIcon,
          tooltip: button.tooltip,
          isActive: isToggled,
          onClick: () => {
            instances.forEach((instance) =>
              button.setValue(instance, !isToggled)
            );
            onFieldChanged({
              instances,
              hasImpactOnAllOtherFields: field.hasImpactOnAllOtherFields,
            });
          },
        };
      });

      return (
        <React.Fragment key={`toggle-buttons-${field.name}`}>
          <CompactToggleButtons id={field.name} buttons={buttons} expand />
        </React.Fragment>
      );
    },
    [instances, onFieldChanged]
  );

  const renderResourceField = (field: ResourceField<TInstance>) => {
    if (!project || !resourceManagementProps) {
      console.error(
        'You tried to display a resource field in a PropertiesEditor that does not support display resources. If you need to display resources, pass additional props (project, resourceManagementProps).'
      );
      return null;
    }

    const { setValue } = field;
    const mixedValues = hasMixedValues({ instances, field });
    return (
      <CompactPropertiesEditorRowField
        key={field.name}
        label={getFieldLabel({ instances, field })}
        markdownDescription={getFieldDescription(field)}
        field={
          <CompactResourceSelectorWithThumbnail
            project={project}
            resourceManagementProps={resourceManagementProps}
            resourceKind={field.resourceKind}
            resourceName={
              mixedValues
                ? ''
                : getFieldStringValue({
                    instances,
                    field,
                  })
            }
            placeholder={mixedValues ? '(Multiple values)' : undefined}
            onChange={(newValue) => {
              instances.forEach((i) => setValue(i, newValue));
              onFieldChanged({
                instances,
                hasImpactOnAllOtherFields: field.hasImpactOnAllOtherFields,
              });
            }}
            disabled={getDisabled({ instances, field, mixedValues })}
          />
        }
        labelColor={
          isFieldHighlighted({ instances, field }) ? 'primary' : 'secondary'
        }
      />
    );
  };

  const renderLeaderboardIdField = (field: LeaderboardIdField<TInstance>) => {
    if (!project) {
      return null;
    }

    const { setValue } = field;
    const mixedValues = hasMixedValues({ instances, field });
    return (
      <CompactPropertiesEditorRowField
        key={field.name}
        label={getFieldLabel({ instances, field })}
        markdownDescription={getFieldDescription(field)}
        field={
          <CompactLeaderboardIdPropertyField
            key={field.name}
            project={project}
            value={
              mixedValues
                ? getFieldStringValue({
                    instances,
                    field,
                  })
                : '(Multiple values)'
            }
            onChange={(newValue) => {
              instances.forEach((i) => setValue(i, newValue));
              onFieldChanged({
                instances,
                hasImpactOnAllOtherFields: field.hasImpactOnAllOtherFields,
              });
            }}
            disabled={getDisabled({ instances, field, mixedValues })}
          />
        }
        labelColor={
          isFieldHighlighted({ instances, field }) ? 'primary' : 'secondary'
        }
      />
    );
  };

  const renderVerticalCenterWithBar = (
    field: VerticalCenterWithBar<TInstance>
  ) =>
    field.child && typeof field.child.getValue === 'function' ? (
      <VerticallyCenterWithBar key={field.name}>
        {renderInputField(field.child)}
      </VerticallyCenterWithBar>
    ) : (
      'TODO'
    );

  const renderContainer =
    isHidden && isHidden(instances)
      ? (fields: React.ReactNode) => null
      : mode === 'row'
        ? (fields: React.ReactNode) =>
            preventWrap ? (
              removeSpacers ? (
                <Line noMargin alignItems="center" expand>
                  {fields}
                </Line>
              ) : (
                <LineStackLayout noMargin alignItems="center" expand>
                  {fields}
                </LineStackLayout>
              )
            ) : (
              <ResponsiveLineStackLayout noMargin alignItems="center" expand>
                {fields}
              </ResponsiveLineStackLayout>
            )
        : (fields: React.ReactNode) =>
            removeSpacers ? (
              <Column noMargin expand>
                {fields}
              </Column>
            ) : (
              <ColumnStackLayout noMargin expand>
                {fields}
              </ColumnStackLayout>
            );

  const renderTitle = React.useCallback(
    (field: Title<TInstance>) => {
      const { getValue, renderLeftIcon } = field;

      let additionalText = null;

      if (getValue) {
        const mixedValues = hasMixedValues({ instances, field });
        let selectedInstancesValue = mixedValues
          ? field.defaultValue || 'Multiple Values'
          : getFieldStringValue({
              instances,
              field,
            });
        if (!!selectedInstancesValue) additionalText = selectedInstancesValue;
      }

      if (!!additionalText) {
        return (
          <LineStackLayout
            alignItems="center"
            key={`section-title-${field.name}`}
            expand
            noMargin
          >
            {renderLeftIcon()}
            <Text displayInlineAsSpan noMargin>
              {field.title}
            </Text>
            <Text displayInlineAsSpan noMargin>
              -
            </Text>
            <Text
              allowSelection
              displayInlineAsSpan
              noMargin
              style={textEllipsisStyle}
            >
              {additionalText}
            </Text>
          </LineStackLayout>
        );
      }

      return (
        <LineStackLayout
          key={`title-${field.name}`}
          expand
          noMargin
          alignItems="center"
        >
          {renderLeftIcon()}
          <Text displayInlineAsSpan size="sub-title" noMargin>
            {field.title}
          </Text>
        </LineStackLayout>
      );
    },
    [instances]
  );
  const renderSectionTitle = React.useCallback(
    (field: { name: string; title: string }) => {
      return [
        <Separator key={field.name + '-separator'} />,
        <Line key={`section-title-${field.name}`} noMargin>
          <Text displayInlineAsSpan size="sub-title" noMargin>
            {field.title}
          </Text>
        </Line>,
      ];
    },
    []
  );

  const renderSectionLevel2Title = React.useCallback(
    (field: { name: string; title: string }) => {
      return [
        <Column expand noMargin key={field.name + '-title'}>
          <Spacer />
          <LineStackLayout expand noMargin alignItems="center">
            <Text size="body" noMargin>
              {field.title}
            </Text>
            <Level2Separator key={field.name + '-separator'} />
          </LineStackLayout>
        </Column>,
      ];
    },
    []
  );

  const renderSubgroupTitle = React.useCallback(
    (field: { name: string; title: string }) => {
      return [
        <LineStackLayout
          expand
          noMargin
          alignItems="center"
          key={field.name + '-title'}
        >
          <Text size="body-small" color="secondary" noMargin>
            {field.title}
          </Text>
          <Level2Separator />
        </LineStackLayout>,
      ];
    },
    []
  );

  return renderContainer(
    schema.map((field) => {
      if ('nonFieldType' in field && !!field.nonFieldType) {
        if (field.nonFieldType === 'title') {
          return renderTitle(field);
        } else if (field.nonFieldType === 'sectionTitle') {
          return renderSectionTitle(field);
        } else if (field.nonFieldType === 'button') {
          return renderButton(field);
        } else if (field.nonFieldType === 'toggleButtons') {
          return renderToggleButtons(field);
        } else if (field.nonFieldType === 'verticalCenterWithBar') {
          return renderVerticalCenterWithBar(field);
        }
        return null;
      } else if ('children' in field && field.children) {
        const contentView =
          field.type === 'row' ? (
            <CompactPropertiesEditor
              key={field.name}
              project={project}
              resourceManagementProps={resourceManagementProps}
              schema={field.children}
              instances={instances}
              mode="row"
              unsavedChanges={unsavedChanges}
              onInstancesModified={onInstancesModified}
              onRefreshAllFields={onRefreshAllFields}
              preventWrap={field.preventWrap}
              removeSpacers={field.removeSpacers}
              isHidden={field.isHidden}
            />
          ) : (
            <div key={field.name} style={styles.container}>
              <CompactPropertiesEditor
                project={project}
                resourceManagementProps={resourceManagementProps}
                schema={field.children}
                instances={instances}
                mode="column"
                unsavedChanges={unsavedChanges}
                onInstancesModified={onInstancesModified}
                onRefreshAllFields={onRefreshAllFields}
                preventWrap={field.preventWrap}
                removeSpacers={field.removeSpacers}
                isHidden={field.isHidden}
              />
            </div>
          );

        if (field.title) {
          const titleField = { title: field.title, name: field.name };
          return [
            ...(field.isSubgroup
              ? renderSubgroupTitle(titleField)
              : renderSectionLevel2Title(titleField)),
            contentView,
          ];
        }
        return contentView;
      } else if ('valueType' in field) {
        if (field.valueType === 'resource') {
          return renderResourceField(field);
        } else if (field.valueType === 'leaderboardId') {
          return renderLeaderboardIdField(field);
        } else {
          if (
            'getChoices' in field &&
            field.getChoices &&
            typeof field.getValue === 'function'
          )
            return renderSelectField(field);
          if (typeof field.getValue === 'function')
            return renderInputField(field);
        }
      }
      return null;
    })
  );
};

export default CompactPropertiesEditor;
