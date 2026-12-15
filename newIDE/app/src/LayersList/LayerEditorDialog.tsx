import { t, Trans } from '@lingui/macro';
import * as React from 'react';
import { canChangeLayerKind, changeSceneLayerKind, type SceneLayerKind } from '../ProjectCreation/CreateProject';
import FlatButton from '../UI/FlatButton';
import Dialog, { DialogPrimaryButton } from '../UI/Dialog';
import ColorField from '../UI/ColorField';
import { ColumnStackLayout } from '../UI/Layout';
import InlineCheckbox from '../UI/InlineCheckbox';
import {
  rgbColorToRGBString,
  rgbStringAndAlphaToRGBColor,
} from '../Utils/ColorTransformer';
import { useSerializableObjectCancelableEditor } from '../Utils/SerializableObjectCancelableEditor';
import DismissableAlertMessage from '../UI/DismissableAlertMessage';
import Text from '../UI/Text';
import useForceUpdate from '../Utils/UseForceUpdate';
import { type ResourceManagementProps } from '../ResourcesList/ResourceSource';
import HotReloadPreviewButton, {
  type HotReloadPreviewButtonProps,
} from '../HotReload/HotReloadPreviewButton';
import HelpButton from '../UI/HelpButton';
import { Tabs } from '../UI/Tabs';
import EffectsList from '../EffectsList';
import { Column, Line, Spacer } from '../UI/Grid';
import SelectField from '../UI/SelectField';
import SelectOption from '../UI/SelectOption';
import Paper from '../UI/Paper';
import { ProjectScopedContainersAccessor } from '../InstructionOrExpression/EventsScope';

const gd: libGDevelop = global.gd;

type Props = {
  project: gdProject;
  resourceManagementProps: ResourceManagementProps;
  projectScopedContainersAccessor: ProjectScopedContainersAccessor;
  layout: gdLayout | null;
  eventsFunctionsExtension: gdEventsFunctionsExtension | null;
  eventsBasedObject: gdEventsBasedObject | null;
  layer: gdLayer;
  initialInstances: gdInitialInstancesContainer;
  initialTab: 'properties' | 'effects';
  onCancel: () => void;
  onApply: (hasAnyEffectBeenAdded: boolean) => void;
  // Preview:
  hotReloadPreviewButtonProps: HotReloadPreviewButtonProps;
};

const LayerEditorDialog = ({
  initialTab,
  project,
  layout,
  eventsFunctionsExtension,
  eventsBasedObject,
  layer,
  initialInstances,
  onCancel,
  onApply,
  hotReloadPreviewButtonProps,
  resourceManagementProps,
  projectScopedContainersAccessor,
}: Props): React.ReactNode => {
  const forceUpdate = useForceUpdate();
  const { onCancelChanges, notifyOfChange } =
    useSerializableObjectCancelableEditor({
      serializableObject: layer,
      onCancel,
    });
  const [kind, setKind] = React.useState<SceneLayerKind>(layer.getRenderingType() === '3d' ? '3d' : '2d');
  const canChangeKind = React.useMemo(() =>
    !!layout && !eventsBasedObject && canChangeLayerKind(project, layout, layer),
    [layout, eventsBasedObject, project, layer]);
  const applyChanges = () => {
    if (layout && !eventsBasedObject && !changeSceneLayerKind(project, layout, layer, kind)) return;
    onApply(hasAnyEffectBeenAdded);
  };
  const [currentTab, setCurrentTab] = React.useState(kind === '3d' ? 'properties' : initialTab);
  const { instancesCount, highestZOrder } = React.useMemo(() => {
    const zOrderFinder = new gd.HighestZOrderFinder();
    zOrderFinder.restrictSearchToLayer(layer.getName());

    initialInstances.iterateOverInstances(zOrderFinder);
    const instancesCount = zOrderFinder.getInstancesCount();
    const highestZOrder = zOrderFinder.getHighestZOrder();
    zOrderFinder.delete();
    return { instancesCount, highestZOrder };
  }, [layer, initialInstances]);
  const [hasAnyEffectBeenAdded, setAnyEffectBeenAdded] = React.useState(false);

  return (
    <Dialog
      title={
        layer.getName() ? (
          <Trans>{layer.getName()} properties</Trans>
        ) : (
          <Trans>Base layer properties</Trans>
        )
      }
      open
      secondaryActions={[
        <HelpButton
          key="help"
          helpPagePath={'/interface/scene-editor/layer-effects' /* TODO */}
        />,
        <HotReloadPreviewButton
          key="hot-reload-preview-button"
          {...hotReloadPreviewButtonProps}
        />,
      ]}
      actions={[
        <FlatButton
          label={<Trans>Cancel</Trans>}
          onClick={onCancelChanges}
          key={'Cancel'}
        />,
        <DialogPrimaryButton
          label={<Trans>Apply</Trans>}
          primary
          onClick={applyChanges}
          key={'Apply'}
        />,
      ]}
      onRequestClose={onCancelChanges}
      onApply={applyChanges}
      fullHeight
      maxWidth="md"
      flexColumnBody
      fixedContent={
        kind === '2d' ? <Tabs
          value={currentTab}
          onChange={setCurrentTab}
          options={[
            {
              value: 'properties',
              label: <Trans>Properties</Trans>,
            },
            {
              value: 'effects',
              label: <Trans>Effects</Trans>,
            },
          ]}
        /> : null
      }
    >
      {currentTab === 'properties' && (
        <ColumnStackLayout noMargin>
          {layer.isLightingLayer() ? (
            <DismissableAlertMessage
              kind="info"
              identifier="lighting-layer-usage"
            >
              <Trans>
                The lighting layer renders an ambient light on the scene. All
                lights should be placed on this layer so that shadows are
                properly rendered. By default, the layer follows the base layer
                camera. Uncheck this if you want to manually move the camera
                using events.
              </Trans>
            </DismissableAlertMessage>
          ) : null}
          <Text size="block-title">
            <Trans>Camera positioning</Trans>
          </Text>
          <SelectField
            fullWidth
            floatingLabelText={<Trans>Default camera behavior</Trans>}
            value={layer.getDefaultCameraBehavior()}
            onChange={(e, i, value: string) => {
              layer.setDefaultCameraBehavior(value);
              forceUpdate();
            }}
          >
            <SelectOption
              value={'do-nothing'}
              label={t`Keep centered (best for game content)`}
            />
            <SelectOption
              value={'top-left-anchored-if-never-moved'}
              label={t`Keep top-left corner fixed (best for content that can extend)`}
            />
          </SelectField>
          <Text size="block-title">
            <Trans>Visibility and instances ordering</Trans>
          </Text>
          <Text>
            <Trans>
              There are {instancesCount} instances of objects on this layer.
            </Trans>
          </Text>
          {!project.getUseDeprecatedZeroAsDefaultZOrder() && (
            <Paper background="light" variant="outlined">
              <Line>
                <Column>
                  <Text noMargin>
                    <Trans>
                      Objects created using events on this layer will be given a
                      "Z order" of {highestZOrder + 1}, so that they appear in
                      front of all objects of this layer. You can change this
                      using the action to change an object Z order, after using
                      an action to create it.
                    </Trans>
                  </Text>
                </Column>
              </Line>
            </Paper>
          )}
          <InlineCheckbox
            label={<Trans>Hide the layer</Trans>}
            checked={!layer.getVisibility()}
            onCheck={(e, checked) => {
              layer.setVisibility(!checked);
              forceUpdate();
              notifyOfChange();
            }}
            tooltipOrHelperText={
              <Trans>
                This setting changes the visibility of the entire layer. Objects
                on the layer will not be treated as "hidden" for event
                conditions or actions.
              </Trans>
            }
          />
          {!layer.isLightingLayer() && (
            <ColumnStackLayout noMargin>
              <Text size="block-title">
                <Trans>Layer type</Trans>
              </Text>
              <SelectField
                fullWidth
                floatingLabelText={<Trans>Rendering type</Trans>}
                disabled={!canChangeKind || layer.getEffects().getEffectsCount() !== 0}
                value={kind}
                onChange={(e, i, newValue: string) => {
                  if (newValue === '2d' || newValue === '3d') setKind(newValue);
                }}
              >
                <SelectOption
                  value={'2d'}
                  label={t`2D objects`}
                />
                <SelectOption
                  value={'3d'}
                  label={t`3D objects`}
                  disabled={layer.isLightingLayer()}
                />
              </SelectField>
            </ColumnStackLayout>
          )}
          {layer.isLightingLayer() ? (
            <React.Fragment>
              <Text size="block-title">
                <Trans>Lighting settings</Trans>
              </Text>
              <InlineCheckbox
                label={<Trans>Automatically follow the base layer.</Trans>}
                checked={layer.isFollowingBaseLayerCamera()}
                onCheck={(e, checked) => {
                  layer.setFollowBaseLayerCamera(checked);
                  forceUpdate();
                  notifyOfChange();
                }}
              />
              <ColorField
                fullWidth
                floatingLabelText={<Trans>Ambient light color</Trans>}
                disableAlpha
                color={rgbColorToRGBString({
                  r: layer.getAmbientLightColorRed(),
                  g: layer.getAmbientLightColorGreen(),
                  b: layer.getAmbientLightColorBlue(),
                })}
                onChange={(newColor) => {
                  const currentRgbColor = {
                    r: layer.getAmbientLightColorRed(),
                    g: layer.getAmbientLightColorGreen(),
                    b: layer.getAmbientLightColorBlue(),
                  };
                  const newRgbColor = rgbStringAndAlphaToRGBColor(newColor);
                  if (
                    newRgbColor &&
                    (newRgbColor.r !== currentRgbColor.r ||
                      newRgbColor.g !== currentRgbColor.g ||
                      newRgbColor.b !== currentRgbColor.b)
                  ) {
                    layer.setAmbientLightColor(
                      newRgbColor.r,
                      newRgbColor.g,
                      newRgbColor.b
                    );
                    forceUpdate();
                    notifyOfChange();
                  }
                }}
              />
            </React.Fragment>
          ) : (
            // Add some space to avoid a dialog to short that would show scrollbars
            <React.Fragment>
              <Spacer />
              <Spacer />
            </React.Fragment>
          )}
        </ColumnStackLayout>
      )}
      {currentTab === 'effects' && (
        <EffectsList
          target="layer"
          layerRenderingType="2d"
          project={project}
          resourceManagementProps={resourceManagementProps}
          projectScopedContainersAccessor={projectScopedContainersAccessor}
          effectsContainer={layer.getEffects()}
          onEffectsRenamed={(oldName, newName) => {
            if (layout) {
              gd.WholeProjectRefactorer.renameLayerEffectInScene(
                project,
                layout,
                layer,
                oldName,
                newName
              );
            } else if (eventsFunctionsExtension && eventsBasedObject) {
              gd.WholeProjectRefactorer.renameLayerEffectInEventsBasedObject(
                project,
                eventsFunctionsExtension,
                eventsBasedObject,
                layer,
                oldName,
                newName
              );
            }
          }}
          onEffectsUpdated={() => {
            forceUpdate(); /*Force update to ensure dialog is properly positioned*/
            notifyOfChange();
          }}
          onEffectAdded={() => {
            setAnyEffectBeenAdded(true);
          }}
        />
      )}
    </Dialog>
  );
};

export default LayerEditorDialog;
