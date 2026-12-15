import SelectField from '../UI/SelectField';
import SelectOption from '../UI/SelectOption';
import { Trans } from '@lingui/macro';
import * as React from 'react';
import FlatButton from '../UI/FlatButton';
import TextField from '../UI/TextField';
import Checkbox from '../UI/Checkbox';
import { ColumnStackLayout, ResponsiveLineStackLayout } from '../UI/Layout';
import Dialog, { DialogPrimaryButton } from '../UI/Dialog';
import ColorField from '../UI/ColorField';
import {
  type InstancesEditorSettings,
  cloneInstancesEditorSettings,
} from '../InstancesEditor/InstancesEditorSettings';
import {
  hexNumberToRGBString,
  rgbStringToHexNumber,
} from '../Utils/ColorTransformer';

type Props = {
  instancesEditorSettings: InstancesEditorSettings;
  onChangeInstancesEditorSettings: (
    instancesEditorSettings: InstancesEditorSettings
  ) => void;
  onApply: () => void;
  onCancel: () => void;
};

/** Below this value, rendering the grid is too costly (risk of infinite loop/memory saturation). */
const GRID_MIN_VALUE = 0.01;

export default function SetupGridDialog(props: Props): React.ReactNode {
  const [previousOptions] = React.useState(() =>
    cloneInstancesEditorSettings(props.instancesEditorSettings)
  );

  const settings = props.instancesEditorSettings;
  const update = (patch: Partial<InstancesEditorSettings>) =>
    props.onChangeInstancesEditorSettings({ ...settings, ...patch });
  const onCancel = () => {
    props.onChangeInstancesEditorSettings(previousOptions);
    props.onCancel();
  };

  return (
    <Dialog
      title={<Trans>Edit Grid Options</Trans>}
      actions={[
        <FlatButton
          key="cancel"
          label={<Trans>Cancel</Trans>}
          primary={false}
          onClick={onCancel}
        />,
        <DialogPrimaryButton
          key="apply"
          label={<Trans>Apply</Trans>}
          primary={true}
          onClick={props.onApply}
        />,
      ]}
      onRequestClose={onCancel}
      onApply={props.onApply}
      open
      maxWidth="sm"
      exceptionallyStillAllowRenderingInstancesEditors
    >
      <ColumnStackLayout noMargin>
        <ResponsiveLineStackLayout noMargin expand noResponsiveLandscape>
          <ColorField
            floatingLabelText={<Trans>Line color</Trans>}
            fullWidth
            color={hexNumberToRGBString(
              props.instancesEditorSettings.gridColor
            )}
            alpha={props.instancesEditorSettings.gridAlpha}
            onChange={(color, alpha) => {
              props.onChangeInstancesEditorSettings({
                ...props.instancesEditorSettings,
                gridColor: rgbStringToHexNumber(color),
                // alpha can be 0 and we need to handle this case.
                gridAlpha: alpha === undefined || alpha === null ? 1 : alpha,
              });
            }}
          />
        </ResponsiveLineStackLayout>
        <ResponsiveLineStackLayout noMargin expand noResponsiveLandscape>
          <TextField
            floatingLabelText={<Trans>Cell width (in pixels)</Trans>}
            fullWidth
            type="number"
            value={props.instancesEditorSettings.gridWidth}
            onChange={(e, value) =>
              props.onChangeInstancesEditorSettings({
                ...props.instancesEditorSettings,
                gridWidth: Math.max(parseFloat(value), GRID_MIN_VALUE),
              })
            }
          />
          <TextField
            floatingLabelText={<Trans>Cell height (in pixels)</Trans>}
            fullWidth
            type="number"
            value={props.instancesEditorSettings.gridHeight}
            onChange={(e, value) =>
              props.onChangeInstancesEditorSettings({
                ...props.instancesEditorSettings,
                gridHeight: Math.max(parseFloat(value), GRID_MIN_VALUE),
              })
            }
          />
          <TextField
            floatingLabelText={<Trans>Cell depth (in pixels)</Trans>}
            fullWidth
            type="number"
            value={props.instancesEditorSettings.gridDepth}
            onChange={(e, value) =>
              props.onChangeInstancesEditorSettings({
                ...props.instancesEditorSettings,
                gridDepth: Math.max(parseFloat(value), GRID_MIN_VALUE),
              })
            }
          />
        </ResponsiveLineStackLayout>
        <ResponsiveLineStackLayout noMargin expand noResponsiveLandscape>
          <TextField
            floatingLabelText={<Trans>X offset (in pixels)</Trans>}
            fullWidth
            type="number"
            value={props.instancesEditorSettings.gridOffsetX}
            onChange={(e, value) =>
              props.onChangeInstancesEditorSettings({
                ...props.instancesEditorSettings,
                gridOffsetX: parseFloat(value),
              })
            }
          />
          <TextField
            floatingLabelText={<Trans>Y offset (in pixels)</Trans>}
            fullWidth
            type="number"
            value={props.instancesEditorSettings.gridOffsetY}
            onChange={(e, value) =>
              props.onChangeInstancesEditorSettings({
                ...props.instancesEditorSettings,
                gridOffsetY: parseFloat(value),
              })
            }
          />
          <TextField
            floatingLabelText={<Trans>Z offset (in pixels)</Trans>}
            fullWidth
            type="number"
            value={props.instancesEditorSettings.gridOffsetZ}
            onChange={(e, value) =>
              props.onChangeInstancesEditorSettings({
                ...props.instancesEditorSettings,
                gridOffsetZ: parseFloat(value),
              })
            }
          />
        </ResponsiveLineStackLayout>
        {settings.editorMode === '3d-editor' ? (
          <>
            <ResponsiveLineStackLayout noMargin expand noResponsiveLandscape>
              <Checkbox
                label={<Trans>World grid</Trans>}
                checked={settings.worldGridVisible !== false}
                onCheck={(_, value) => update({ worldGridVisible: value })}
              />
              <Checkbox
                label={<Trans>Colored axes</Trans>}
                checked={settings.worldGridAxes !== false}
                onCheck={(_, value) => update({ worldGridAxes: value })}
              />
              <Checkbox
                label={<Trans>Adaptive spacing</Trans>}
                checked={settings.worldGridAdaptive !== false}
                onCheck={(_, value) => update({ worldGridAdaptive: value })}
              />
            </ResponsiveLineStackLayout>
            <ResponsiveLineStackLayout noMargin expand noResponsiveLandscape>
              <SelectField
                fullWidth
                id="world-grid-plane"
                floatingLabelText={<Trans>Grid plane</Trans>}
                value={settings.worldGridPlane || 'XY'}
                onChange={(_, __, value) => {
                  if (value === 'XY' || value === 'XZ' || value === 'YZ')
                    update({ worldGridPlane: value });
                }}
              >
                <SelectOption
                  value="XY"
                  label={<Trans>XY at Z offset</Trans>}
                />
                <SelectOption
                  value="XZ"
                  label={<Trans>XZ at Y offset</Trans>}
                />
                <SelectOption
                  value="YZ"
                  label={<Trans>YZ at X offset</Trans>}
                />
              </SelectField>
              <TextField
                fullWidth
                type="number"
                floatingLabelText={<Trans>Major line every (2–10 cells)</Trans>}
                value={settings.worldGridMajor ?? 5}
                onChange={(_, value) =>
                  update({
                    worldGridMajor: Math.max(
                      2,
                      Math.min(10, Math.round(Number(value)))
                    ),
                  })
                }
              />
            </ResponsiveLineStackLayout>
            <ResponsiveLineStackLayout noMargin expand noResponsiveLandscape>
              <Checkbox
                label={<Trans>Snap to grid</Trans>}
                checked={settings.snap}
                onCheck={(_, value) => update({ snap: value })}
              />
              <TextField
                fullWidth
                type="number"
                floatingLabelText={<Trans>Rotation step (degrees, Alt)</Trans>}
                value={settings.rotationSnapDegrees ?? 45}
                onChange={(_, value) =>
                  update({
                    rotationSnapDegrees: Math.max(
                      0,
                      Math.min(180, Number(value))
                    ),
                  })
                }
              />
              <TextField
                fullWidth
                type="number"
                floatingLabelText={<Trans>Scale step (%, 0 uses grid)</Trans>}
                value={settings.scaleSnapPercent ?? 0}
                onChange={(_, value) =>
                  update({ scaleSnapPercent: Math.max(0, Number(value)) })
                }
              />
            </ResponsiveLineStackLayout>
          </>
        ) : (
          <ResponsiveLineStackLayout noMargin expand noResponsiveLandscape>
            <Checkbox
              checked={props.instancesEditorSettings.gridType === 'isometric'}
              label={<Trans>Isometric</Trans>}
              onCheck={(e, check) =>
                props.onChangeInstancesEditorSettings({
                  ...props.instancesEditorSettings,
                  gridType: check ? 'isometric' : 'rectangular',
                })
              }
            />
          </ResponsiveLineStackLayout>
        )}
      </ColumnStackLayout>
    </Dialog>
  );
}
