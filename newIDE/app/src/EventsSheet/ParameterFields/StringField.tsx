import * as React from 'react';
import StringWithSelectorField from './StringWithSelectorField';
import { getLayerPropertyChoices } from './LayerEffectProperties';
import GenericExpressionField from './GenericExpressionField';
import {
  type ParameterFieldProps,
  type ParameterFieldInterface,
  type FieldFocusFunction,
} from './ParameterFieldCommons';

export default React.forwardRef<ParameterFieldInterface, ParameterFieldProps>(
  function StringField(props: ParameterFieldProps, ref) {
    const options = getLayerPropertyChoices(props);
    if (options)
      return (
        <StringWithSelectorField
          key={JSON.stringify(options.choices)}
          {...props}
          ref={ref}
          choices={options.choices}
          choiceLabels={options.labels}
          defaultChoice={options.defaultChoice}
        />
      );
    return <StringExpressionField {...props} ref={ref} />;
  }
);

const StringExpressionField = React.forwardRef<
  ParameterFieldInterface,
  ParameterFieldProps
>(function StringExpressionField(props, ref) {
  const field = React.useRef<GenericExpressionField | null>(null);
  const focus: FieldFocusFunction = (options) => {
    if (field.current) field.current.focus(options);
  };
  React.useImperativeHandle(ref, () => ({
    focus,
  }));

  return (
    <GenericExpressionField
      expressionType="string"
      ref={field}
      {...props}
      id={
        props.parameterIndex !== undefined
          ? `parameter-${props.parameterIndex}-string-field`
          : undefined
      }
    />
  );
});
