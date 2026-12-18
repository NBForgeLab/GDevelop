import GizmoOptions from './GizmoOptions';
import * as React from 'react';
import { I18n } from '@lingui/react';
import { t } from '@lingui/macro';
import Check from '@material-ui/icons/Check';
import Close from '@material-ui/icons/Close';
import IconButton from '../../UI/IconButton';
import GDevelopThemeContext from '../../UI/Theme/GDevelopThemeContext';
import type { Tool } from './Transform';
import styles from './SpatialToolbar.module.css';

type Props = {
  tool: Tool;
  freeCamera: boolean;
  onCameraChange: (free: boolean) => void;
  onToolChange: (tool: Tool) => void;
  onFocus: () => void;
  navigation: { pilot: boolean } | null;
  cameraSelected: boolean;
  canApply: boolean;
  onApply: () => void;
  onExit: () => void;
};

export default function SpatialToolbar(props: Props) {
  const theme = React.useContext(GDevelopThemeContext);
  const { navigation, freeCamera, tool } = props;
  const divider = (
    <span
      className={styles.divider}
      style={{ backgroundColor: theme.toolbar.separatorColor }}
    />
  );
  const button = (
    label: string,
    icon: string | React.ReactElement,
    onClick: () => void,
    selected?: boolean,
    disabled = false
  ) => {
    return (
      <IconButton
        aria-label={label}
        tooltip={label}
        aria-pressed={selected}
        disabled={disabled}
        onClick={onClick}
        style={{
          padding: 2,
          borderRadius: 4,
          color: selected
            ? theme.iconButton.selectedColor
            : theme.text.color.primary,
          backgroundColor: selected
            ? theme.iconButton.selectedBackgroundColor
            : undefined,
          opacity: disabled ? 0.4 : 1,
        }}
      >
        {typeof icon === 'string' ? (
          <span className={[styles.icon, icon].join(' ')} />
        ) : (
          icon
        )}
      </IconButton>
    );
  };
  return (
    <I18n>
      {({ i18n }) => (
        <div
          className={styles.toolbar}
          role="group"
          aria-label={i18n._(t`3D tools`)}
        >
          <span
            className={styles.background}
            style={{ backgroundColor: theme.toolbar.backgroundColor }}
          />
          {navigation ? (
            <>
              {navigation.pilot &&
                button(
                  i18n._(t`Apply`),
                  <Check fontSize="small" />,
                  props.onApply,
                  undefined,
                  !props.canApply
                )}
              {button(
                navigation.pilot ? i18n._(t`Cancel`) : i18n._(t`Exit`),
                <Close fontSize="small" />,
                props.onExit
              )}
            </>
          ) : (
            <>
              {button(
                i18n._(t`Free camera mode`),
                styles.freeIcon,
                () => props.onCameraChange(true),
                freeCamera
              )}
              {button(
                i18n._(t`Orbit camera mode`),
                styles.orbitIcon,
                () => props.onCameraChange(false),
                !freeCamera
              )}
              {divider}
              {button(
                i18n._(t`Move`),
                styles.moveIcon,
                () => props.onToolChange('Move'),
                tool === 'Move'
              )}
              {button(
                i18n._(t`Rotate`),
                styles.rotateIcon,
                () => props.onToolChange('Rotate'),
                tool === 'Rotate'
              )}
              {!props.cameraSelected &&
                button(
                  i18n._(t`Scale`),
                  styles.scaleIcon,
                  () => props.onToolChange('Scale'),
                  tool === 'Scale'
                )}
              {divider}
              {button(i18n._(t`Focus`), styles.focusIcon, props.onFocus)}
              <GizmoOptions tool={tool} />
            </>
          )}
        </div>
      )}
    </I18n>
  );
}
