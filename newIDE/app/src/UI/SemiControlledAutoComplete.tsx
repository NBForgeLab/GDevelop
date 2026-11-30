import * as React from 'react';
import { useState } from 'react';
import { I18n } from '@lingui/react';
import { type I18n as I18nType } from '@lingui/core';
import TextField from '@material-ui/core/TextField';
import { type MessageDescriptor } from '../Utils/i18n/MessageDescriptor';
import ListItemIcon from '@material-ui/core/ListItemIcon';
import ListItemText from '@material-ui/core/ListItemText';
import { MarkdownText } from './MarkdownText';
import Autocomplete, {
  type AutocompleteRenderInputParams,
  type AutocompleteRenderOptionState,
} from '@material-ui/lab/Autocomplete';
import ListItem from '@material-ui/core/ListItem';
import { computeTextFieldStyleProps } from './TextField';
import { type FieldFocusFunction } from '../EventsSheet/ParameterFields/ParameterFieldCommons';
import { makeStyles } from '@material-ui/core/styles';
import muiZIndex from '@material-ui/core/styles/zIndex';
import {
  shouldCloseOrCancel,
  shouldSubmit,
  shouldValidate,
} from './KeyboardShortcuts/InteractionKeys';
import { textEllipsisStyle } from './TextEllipsis';
import Popper from '@material-ui/core/Popper';
import Paper from './Paper';
import PortalContainerContext from './PortalContainerContext';

export const AutocompletePaperComponent = ({
  id,
  style,
  children,
}: React.HTMLAttributes<HTMLElement>): React.ReactNode => (
  // Use light background so that it's in contrast with background that
  // is either dark or medium (in dialogs).
  <Paper id={id} style={style} background="light">
    {children}
  </Paper>
);

export type AutoCompleteOption =
  | {
      type: 'separator';
    }
  | {
      type?: undefined;
      // The text used for filtering. If empty, item is always shown.
      text: string;
      // The value to show on screen and to be selected
      value: string;
      translatableValue?: MessageDescriptor;
      // If defined, will be called when the item is clicked. onChange/onChoose won't be called.
      onClick?: () => void | Promise<void>;
      renderIcon?: (() => React.ReactElement) | null;
      // If true, the item is disabled and cannot be selected.
      disabled?: boolean;
      id?: string;
    };

export type DataSource = Array<AutoCompleteOption>;

type Props = {
  value: string;
  onChange: (arg0: string) => void;
  onChoose?: (arg0: string) => void;
  onInputValueChange?: (arg0: string) => void;
  dataSource: DataSource;
  id?: string | null;
  onBlur?: (event: React.FocusEvent<HTMLInputElement>) => void;
  onClick?: (event: React.PointerEvent<HTMLInputElement>) => void;
  onFocus?: (event: React.FocusEvent<HTMLInputElement>) => void;
  commitOnInputChange?: boolean;
  onRequestClose?: () => void;
  onApply?: () => void;
  errorText?: React.ReactNode;
  disabled?: boolean;
  floatingLabelText?: React.ReactNode;
  helperMarkdownText?: string | null;
  hintText?: MessageDescriptor | string;
  fullWidth?: boolean;
  margin?: 'none' | 'dense';
  textFieldStyle?: React.CSSProperties;
  openOnFocus?: boolean;
  style?: React.CSSProperties;
  inputStyle?: React.CSSProperties;
  filterOptionById?: (arg0: string) => boolean;
};

export type SemiControlledAutoCompleteInterface = {
  focus: FieldFocusFunction;
  forceInputValueTo: (newValue: string) => void;
  getInputValue: () => string;
};

export const autocompleteStyles = {
  container: {
    position: 'relative' as const,
    width: '100%',
  },
  listItem: {
    // Make the list items very dense:
    padding: 0,
    margin: 0,
  },
  listbox: { padding: 0, margin: 0 },
  listItemText: {
    margin: '1px 0',
  },
};

const useStyles = makeStyles({
  option: {
    cursor: 'default',
  },
  listbox: autocompleteStyles.listbox,
  input: {
    width: 'auto',
    flexGrow: 1,
  },
  inputRoot: {
    flexWrap: 'wrap',
  },
  popper: {
    zIndex: muiZIndex.tooltip + 100,
  },
});

const makeRenderItem =
  (i18n: I18nType) =>
  (
    option: AutoCompleteOption,
    state: AutocompleteRenderOptionState
  ): React.ReactNode => {
    if (option.type && option.type === 'separator') {
      return (
        <ListItem
          divider
          disableGutters
          component={'div'}
          style={autocompleteStyles.listItem}
        />
      );
    }

    const value = option.translatableValue
      ? i18n._(option.translatableValue)
      : option.value;
    return (
      <ListItem
        dense={true}
        component={'div'}
        style={autocompleteStyles.listItem}
      >
        {option.renderIcon && (
          <ListItemIcon>{option.renderIcon()}</ListItemIcon>
        )}
        <ListItemText
          style={autocompleteStyles.listItemText}
          primary={
            <div title={value} style={textEllipsisStyle}>
              {value}
            </div>
          }
        />
      </ListItem>
    );
  };

const isOptionDisabled = (option: AutoCompleteOption) =>
  option.type === 'separator' || !!option.disabled;

const filterFunction = (
  options: DataSource,
  state: unknown,
  value: string,
  filterOptionById: ((arg0: string) => boolean) | null
): DataSource => {
  const lowercaseInputValue = value.toLowerCase();
  const optionList = options.filter((option) => {
    if (option.type === 'separator') return true;
    if (!option.text) {
      return filterOptionById && option.id ? filterOptionById(option.id) : true;
    }
    return option.text.toLowerCase().indexOf(lowercaseInputValue) !== -1;
  });

  if (
    !optionList.filter(
      (option) =>
        option.type !== 'separator' &&
        (option.value || option.translatableValue)
    ).length
  )
    return [];

  // Remove divider(s) if they are at the start or end of array
  while (
    optionList[optionList.length - 1] !== undefined &&
    optionList[optionList.length - 1].type !== undefined
  )
    optionList.pop();
  while (optionList[0] !== undefined && optionList[0].type !== undefined)
    optionList.shift();

  return optionList;
};

const handleChange = (
  input: HTMLInputElement,
  option: AutoCompleteOption,
  props: Props
): void => {
  if (option.type === 'separator' || option.disabled) return;
  else if (option.onClick) option.onClick();
  else {
    // Force the input to the selected value. We do this, bypassing inputValue state,
    // because the change could be immediately followed by a blur, in which case the blur
    // must have the updated value.
    // Search for "blur-value" in this file for the rest of this "workaround".
    input.value = option.value;

    // Call the props to notify of the change. Note that if the component is blurred just after,
    // onChange could be called again. Hence why we immediately set the input.value below.
    // Search for "blur-value" in this file for the rest of this "workaround".
    if (props.onChoose) {
      props.onChoose(option.value);
    } else {
      props.onChange(option.value);
    }

    // Call onApply (if specified) as an option was chosen.
    if (props.onApply) props.onApply();
    else if (props.onRequestClose) props.onRequestClose();
  }
};

const getDefaultStylingProps = (
  params: AutocompleteRenderInputParams,
  props: Props
) => {
  const { InputProps, inputProps, InputLabelProps, ...other } = params;
  return {
    ...other,
    InputProps: {
      ...InputProps,
      className: undefined,
      endAdornment: null,
      style: props.inputStyle,
    },
    inputProps: {
      ...inputProps,
      className: undefined,
      disabled: props.disabled,
      onKeyDown: (event: React.KeyboardEvent<HTMLInputElement>): void => {
        if (shouldCloseOrCancel(event)) {
          if (props.onRequestClose) props.onRequestClose();
        } else if (shouldSubmit(event)) {
          // Make sure the current value is reported to the parent before
          // calling onApply (or onRequestClose), otherwise the parent would only
          // know about the previous value.
          props.onChange(event.currentTarget.value);

          if (props.onApply) props.onApply();
          else if (props.onRequestClose) props.onRequestClose();
        } else if (shouldValidate(event)) {
          // Make sure the current value is reported to the parent.
          // Otherwise a parent like an InlineParameterEditor would close when detecting
          // the validation (Enter key pressed) without having the latest value.
          props.onChange(event.currentTarget.value);
        }
      },
    },
  };
};

const getOptionLabel = (option: AutoCompleteOption, value: string): string =>
  option.type !== 'separator' && option.value ? option.value : value;

export default React.forwardRef<SemiControlledAutoCompleteInterface, Props>(
  function SemiControlledAutoComplete(props, ref) {
    const input = React.useRef<HTMLInputElement | null>(null);
    const [inputValue, setInputValue] = useState(null as string | null);
    const [isMenuOpen, setIsMenuOpen] = useState(false);
    const classes = useStyles();
    const portalContainer = React.useContext(PortalContainerContext);

    const focus: FieldFocusFunction = (options) => {
      const inputElement = input.current;
      if (inputElement) {
        inputElement.focus();
        if (options && options.selectAll) {
          inputElement.select();
        }
      }
    };

    React.useImperativeHandle(ref, () => ({
      focus,
      forceInputValueTo: (newValue: string) => {
        if (inputValue !== null) setInputValue(newValue);
        if (props.onInputValueChange) {
          props.onInputValueChange(newValue);
        }
      },
      getInputValue: () => (input.current ? input.current.value : ''),
    }));

    const currentInputValue = inputValue !== null ? inputValue : props.value;

    const helperText = props.helperMarkdownText ? (
      <MarkdownText source={props.helperMarkdownText} />
    ) : null;

    const handleInputChange = (
      event: React.ChangeEvent<unknown>,
      value: string,
      reason: string
    ): void => {
      setInputValue(value);
      if (props.onInputValueChange) {
        props.onInputValueChange(value);
      }
      if (!isMenuOpen) setIsMenuOpen(true);
      if (props.commitOnInputChange) props.onChange(value);
    };

    return (
      <I18n>
        {({ i18n }) => (
          <Autocomplete
            freeSolo
            classes={classes}
            PopperComponent={
              portalContainer
                ? (popperProps) => (
                    <Popper {...popperProps} container={portalContainer} />
                  )
                : undefined
            }
            onChange={(
              event: React.ChangeEvent<unknown>,
              option: AutoCompleteOption | string | null
            ) => {
              if (
                option === null ||
                typeof option === 'string' ||
                !input.current
              )
                return;

              handleChange(input.current, option, props);
              setInputValue(null);
              setIsMenuOpen(false);
            }}
            onFocus={props.onFocus}
            open={isMenuOpen}
            style={{
              ...props.style,
              ...autocompleteStyles.container,
            }}
            inputValue={currentInputValue}
            value={currentInputValue}
            onInputChange={handleInputChange}
            PaperComponent={AutocompletePaperComponent}
            options={props.dataSource}
            renderOption={makeRenderItem(i18n)}
            getOptionDisabled={isOptionDisabled}
            getOptionLabel={(option: AutoCompleteOption) =>
              getOptionLabel(option, currentInputValue)
            }
            filterOptions={(options: DataSource, state) =>
              filterFunction(
                options,
                state,
                currentInputValue,
                props.filterOptionById || null
              )
            }
            id={props.id || undefined}
            renderInput={(params) => {
              const { InputProps, inputProps, ...otherStylingProps } =
                getDefaultStylingProps(params, props);
              return (
                <TextField
                  color="secondary"
                  InputProps={{
                    ...InputProps,
                    placeholder:
                      typeof props.hintText === 'string'
                        ? props.hintText
                        : props.hintText
                          ? i18n._(props.hintText)
                          : undefined,
                  }}
                  inputProps={{
                    ...inputProps,
                    onClick: props.onClick,
                    onFocus: (
                      event: React.FocusEvent<HTMLInputElement>
                    ): void => {
                      setIsMenuOpen(true);
                      if (input.current)
                        input.current.selectionStart =
                          input.current.value.length;
                    },
                    // Redefine onBlur to call onChange when the component is blurred.
                    // We do this because the default behavior of the Autocomplete is not
                    // to call onChange when blurred (though it should according to the docs?).
                    onBlur: (
                      event: React.FocusEvent<HTMLInputElement>
                    ): void => {
                      setInputValue(null);
                      setIsMenuOpen(false);

                      // Use the value of the input, rather than inputValue
                      // that could be not updated.
                      // Search for "blur-value" in this file for the rest of this "workaround".
                      props.onChange(event.currentTarget.value);

                      if (props.onBlur) props.onBlur(event);
                    },
                    onMouseDown: (
                      event: React.MouseEvent<HTMLInputElement>
                    ): void => {
                      // Toggle the menu when clicked and empty
                      if (input.current && !input.current.value.length)
                        setIsMenuOpen(!isMenuOpen);
                    },
                  }}
                  {...otherStylingProps}
                  {...computeTextFieldStyleProps(props)}
                  style={props.textFieldStyle}
                  label={props.floatingLabelText}
                  inputRef={input}
                  disabled={props.disabled}
                  error={!!props.errorText}
                  helperText={helperText || props.errorText}
                  fullWidth={props.fullWidth}
                />
              );
            }}
          />
        )}
      </I18n>
    );
  }
);
