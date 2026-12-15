import React from 'react';
import { Trans, t } from '@lingui/macro';
import {
  type ParameterFieldProps,
  type ParameterFieldInterface,
  type FieldFocusFunction,
} from './ParameterFieldCommons';
import SelectField, { type SelectFieldInterface } from '../../UI/SelectField';

import GenericExpressionField from './GenericExpressionField';
import SelectOption from '../../UI/SelectOption';
import { TextFieldWithButtonLayout } from '../../UI/Layout';
import RaisedButton from '../../UI/RaisedButton';
import Functions from '@material-ui/icons/Functions';
import FlatButton from '../../UI/FlatButton';
import TypeCursorSelect from '../../UI/CustomSvgIcons/TypeCursorSelect';

import type { ParameterInlineRendererProps } from './ParameterInlineRenderer';
import { renderInlineDefaultField } from './DefaultField';
import { cameraList } from '../../SceneEditor/SceneCameraCommands';

export function renderInlineSceneCamera(props: ParameterInlineRendererProps) {
  const {
    scope: { layout },
    value,
    InvalidParameterValue,
  } = props;
  if (!layout || !/^"[^"]*"$/.test(value))
    return renderInlineDefaultField(props);
  const id = value.slice(1, -1);
  const camera = cameraList(layout).find((c) =>
    id.startsWith('name:')
      ? c.getName() === id.slice(5)
      : c.getPersistentUuid() === id
  );
  if (camera) return camera.getName();
  return (
    <InvalidParameterValue>
      <Trans>Missing camera</Trans> ({id})
    </InvalidParameterValue>
  );
}

export default React.forwardRef<ParameterFieldInterface, ParameterFieldProps>(
  function SceneCameraField(props, ref) {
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

    const { layout } = props.scope;
    const cameras = layout ? cameraList(layout) : [];
    const canAutocomplete = cameras.length > 0;
    const [isExpressionField, setIsExpressionField] = React.useState(
      !canAutocomplete ||
        (!!props.value &&
          !cameras.some(
            (c) => JSON.stringify(c.getPersistentUuid()) === props.value
          ))
    );
    const switchFieldType = () => setIsExpressionField(!isExpressionField);
    const onChangeSelectValue = (event: { target: { value: string } }) => {
      props.onChange(event.target.value);
    };

    const onChangeTextValue = (value: string) => {
      props.onChange(value);
    };

    const fieldLabel = props.parameterMetadata
      ? props.parameterMetadata.getDescription()
      : undefined;

    const selectOptions = cameras.map((camera) => (
      <SelectOption
        key={camera.getPersistentUuid()}
        value={JSON.stringify(camera.getPersistentUuid())}
        label={camera.getName()}
        shouldNotTranslate
      />
    ));
    return (
      <TextFieldWithButtonLayout
        renderTextField={() =>
          canAutocomplete && !isExpressionField ? (
            <SelectField
              ref={selectFieldRef}
              id={
                props.parameterIndex !== undefined
                  ? `parameter-${props.parameterIndex}-scene-camera-field`
                  : undefined
              }
              value={
                cameras.some(
                  (c) => JSON.stringify(c.getPersistentUuid()) === props.value
                )
                  ? props.value
                  : ''
              }
              onChange={onChangeSelectValue}
              margin={props.isInline ? 'none' : 'dense'}
              fullWidth
              floatingLabelText={fieldLabel}
              translatableHintText={t`Choose a camera`}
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
                  ? `parameter-${props.parameterIndex}-scene-camera-field`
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
