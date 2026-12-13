import * as React from 'react';
import GenericExpressionField from './GenericExpressionField';
import {
  type ParameterFieldProps,
  type ParameterFieldInterface,
  type FieldFocusFunction,
} from './ParameterFieldCommons';
import { getLayerPropertyNames } from './LayerEffectProperties';
import SelectField, { type SelectFieldInterface } from '../../UI/SelectField';
import SelectOption from '../../UI/SelectOption';
import { TextFieldWithButtonLayout } from '../../UI/Layout';
import { Trans, t } from '@lingui/macro';
import FlatButton from '../../UI/FlatButton';
import TypeCursorSelect from '../../UI/CustomSvgIcons/TypeCursorSelect';
import RaisedButton from '../../UI/RaisedButton';
import Functions from '@material-ui/icons/Functions';

export default React.forwardRef<ParameterFieldInterface, ParameterFieldProps>(
  function LayerEffectParameterNameField(props: ParameterFieldProps, ref) {
    const selectFieldRef = React.useRef<SelectFieldInterface | null>(null);
    const expressionFieldRef = React.useRef<GenericExpressionField | null>(
      null
    );
    const focus: FieldFocusFunction = (options) => {
      if (selectFieldRef.current) selectFieldRef.current.focus(options);
      if (expressionFieldRef.current) expressionFieldRef.current.focus(options);
    };
    React.useImperativeHandle(ref, () => ({
      focus,
    }));

    const { eventsFunctionsExtension, eventsBasedObject } = props.scope;
    const effectParameterNames = getLayerPropertyNames(props);

    const isCurrentValueInEffectParameterNamesList =
      !!effectParameterNames.find(
        (effectParameterName) => `"${effectParameterName}"` === props.value
      );

    const canAutocomplete =
      effectParameterNames.length > 0 &&
      (!eventsFunctionsExtension || eventsBasedObject);

    // If the current value is not in the list, display an expression field.
    const [isExpressionField, setIsExpressionField] = React.useState(
      (!!props.value && !isCurrentValueInEffectParameterNamesList) ||
        !canAutocomplete
    );

    const switchFieldType = () => {
      setIsExpressionField(!isExpressionField);
    };

    const onChangeSelectValue = (event: { target: { value: string } }) => {
      props.onChange(event.target.value);
    };

    const onChangeTextValue = (value: string) => {
      props.onChange(value);
    };

    const fieldLabel = props.parameterMetadata
      ? props.parameterMetadata.getDescription()
      : undefined;

    const selectOptions = effectParameterNames.map((effectParameterName) => {
      return (
        <SelectOption
          key={effectParameterName}
          value={`"${effectParameterName}"`}
          label={effectParameterName}
          shouldNotTranslate
        />
      );
    });

    return (
      <TextFieldWithButtonLayout
        renderTextField={() =>
          canAutocomplete && !isExpressionField ? (
            <SelectField
              ref={selectFieldRef}
              id={
                props.parameterIndex !== undefined
                  ? `parameter-${
                      props.parameterIndex
                    }-layer-effect-parameter-name-field`
                  : undefined
              }
              value={props.value}
              onChange={onChangeSelectValue}
              margin={props.isInline ? 'none' : 'dense'}
              fullWidth
              floatingLabelText={fieldLabel}
              translatableHintText={t`Choose a parameter`}
              helperMarkdownText={
                (props.parameterMetadata &&
                  props.parameterMetadata.getLongDescription()) ||
                null
              }
            >
              {selectOptions}
            </SelectField>
          ) : (
            <GenericExpressionField
              ref={expressionFieldRef}
              id={
                props.parameterIndex !== undefined
                  ? `parameter-${
                      props.parameterIndex
                    }-layer-effect-parameter-name-field`
                  : undefined
              }
              expressionType="string"
              {...props}
              onChange={onChangeTextValue}
            />
          )
        }
        renderButton={(style) =>
          canAutocomplete ? (
            isExpressionField ? (
              <FlatButton
                id="switch-expression-select"
                leftIcon={<TypeCursorSelect />}
                style={style}
                primary
                label={<Trans>Select</Trans>}
                onClick={switchFieldType}
              />
            ) : (
              <RaisedButton
                id="switch-expression-select"
                icon={<Functions />}
                style={style}
                primary
                label={<Trans>Use an expression</Trans>}
                onClick={switchFieldType}
              />
            )
          ) : null
        }
      />
    );
  }
);
