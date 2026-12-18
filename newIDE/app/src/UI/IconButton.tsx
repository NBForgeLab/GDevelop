import * as React from 'react';
import MUIIconButton from '@material-ui/core/IconButton';
import Tooltip from '@material-ui/core/Tooltip';
import { I18n } from '@lingui/react';
import { type I18n as I18nType } from '@lingui/core';
import { type MessageDescriptor } from '../Utils/i18n/MessageDescriptor';
import { adaptAcceleratorString } from './AcceleratorString';
import { tooltipEnterDelay } from './Tooltip';
import GDevelopThemeContext from './Theme/GDevelopThemeContext';
import { type GDevelopTheme } from './Theme';
import { makeStyles } from '@material-ui/core/styles';

type IconProps =
  | {
      children?: React.ReactNode;
      className?: string;
    }
  | {
      children?: React.ReactNode;
      className:
        | 'icon-youtube'
        | 'icon-twitter'
        | 'icon-facebook'
        | 'icon-discord'
        | 'icon-reddit'
        | string;
    };

export type IconButtonProps = IconProps &
  Omit<
    React.ButtonHTMLAttributes<HTMLButtonElement>,
    | 'color'
    | 'disabled'
    | 'onClick'
    | 'onContextMenu'
    | 'style'
    | 'children'
    | 'id'
    | 'className'
  > & {
    onClick?:
      | ((ev: React.MouseEvent<HTMLButtonElement>) => void | Promise<void>)
      | null;
    target?: string;
    onContextMenu?: (ev: React.MouseEvent<HTMLButtonElement>) => void;
    disabled?: boolean;
    selected?: boolean;
    edge?: 'start' | 'end' | false;
    id?: string;
    className?: string;
    style?: React.CSSProperties;
    size?: 'small' | 'medium';
    tooltip?:
      MessageDescriptor | { id: string; default?: string } | React.ReactNode;
    acceleratorString?: string;
    'aria-label'?: string;
    disableRipple?: boolean;
    disableFocusRipple?: boolean;
    disableHover?: boolean;
    color?: 'default' | 'inherit' | 'primary' | 'secondary';
    [key: `data-${string}`]: string | number | boolean | undefined;
  };

const useStylesForIconButton = ({
  theme,
  selected,
  disableHover,
}: {
  theme?: GDevelopTheme;
  selected?: boolean;
  disableHover?: boolean;
}) =>
  makeStyles({
    root: {
      color: selected ? theme?.iconButton?.selectedColor : undefined,
      '&:hover': disableHover ? { backgroundColor: 'transparent' } : {},
    },
    label: {
      backgroundColor: selected
        ? theme?.iconButton?.selectedBackgroundColor
        : undefined,
      borderRadius: selected ? 4 : undefined,
    },
  })();

const getTooltipTitle = (
  i18n: I18nType,
  tooltip?:
    MessageDescriptor | { id: string; default?: string } | React.ReactNode,
  acceleratorString?: string
): NonNullable<React.ReactNode> => {
  if (!tooltip) return '';
  if (React.isValidElement(tooltip)) {
    return acceleratorString ? (
      <>
        {tooltip} ({adaptAcceleratorString(acceleratorString)})
      </>
    ) : (
      tooltip
    );
  }
  let text = '';
  if (typeof tooltip === 'string') {
    text = i18n && typeof i18n._ === 'function' ? i18n._(tooltip) : tooltip;
  } else if (typeof tooltip === 'number') {
    text = String(tooltip);
  } else if (
    typeof tooltip === 'object' &&
    tooltip !== null &&
    'id' in tooltip &&
    typeof tooltip.id === 'string'
  ) {
    if (i18n && typeof i18n._ === 'function') {
      text = i18n._(tooltip);
    } else {
      text =
        ('default' in tooltip && typeof tooltip.default === 'string'
          ? tooltip.default
          : '') ||
        tooltip.id ||
        '';
    }
  } else {
    return '';
  }
  if (acceleratorString) {
    text += ' (' + adaptAcceleratorString(acceleratorString) + ')';
  }
  return text;
};

/**
 * A button showing just an icon, based on Material-UI icon button.
 * Supports displaying a tooltip.
 */
const IconButton = React.forwardRef<HTMLButtonElement, IconButtonProps>(
  (props: IconButtonProps, ref) => {
    const {
      selected,
      tooltip,
      acceleratorString,
      color,
      style,
      disableHover,
      onClick,
      ...otherProps
    } = props;

    const gdevelopTheme = React.useContext(GDevelopThemeContext);
    const classes = useStylesForIconButton({
      theme: gdevelopTheme,
      selected,
      disableHover,
    });

    const iconButton = (
      <MUIIconButton
        {...otherProps}
        onClick={onClick || undefined}
        classes={classes}
        style={style}
        color={selected ? 'inherit' : color || 'secondary'}
        ref={ref}
      />
    );

    if (!tooltip) return iconButton;
    return (
      <I18n>
        {({ i18n }) => {
          // Material UI removes title on hover and omits the tooltip for
          // disabled controls. Keep the accessible name stable in both cases.
          const title = getTooltipTitle(i18n, tooltip, acceleratorString);
          const button =
            !props['aria-label'] && typeof title === 'string' && title
              ? React.cloneElement(iconButton, { 'aria-label': title })
              : iconButton;
          if (props.disabled) return button;
          return (
            <Tooltip
              title={title}
              placement="bottom"
              enterDelay={tooltipEnterDelay}
            >
              {button}
            </Tooltip>
          );
        }}
      </I18n>
    );
  }
);

export default IconButton;
