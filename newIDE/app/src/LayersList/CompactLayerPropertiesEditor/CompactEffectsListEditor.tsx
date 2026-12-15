import { SceneShadowProperties } from '../../SceneEditor/CompactScenePropertiesEditor/SceneShadowProperties';
import { visibleEnvironmentSchema } from '../../EffectsList/EnvironmentEffects';
import { type I18n as I18nType } from '@lingui/core';
import * as React from 'react';
import { type UnsavedChanges } from '../../MainFrame/UnsavedChangesContext';
import { type ProjectScopedContainersAccessor } from '../../InstructionOrExpression/EventsScope';
import { marginsSize } from '../../UI/Grid';
import Text from '../../UI/Text';
import { Trans, t } from '@lingui/macro';
import { type ResourceManagementProps } from '../../ResourcesList/ResourceSource';
import { ColumnStackLayout } from '../../UI/Layout';
import RemoveIcon from '../../UI/CustomSvgIcons/Remove';
import VisibilityIcon from '../../UI/CustomSvgIcons/Visibility';
import VisibilityOffIcon from '../../UI/CustomSvgIcons/VisibilityOff';
import useForceUpdate from '../../Utils/UseForceUpdate';
import { mapFor } from '../../Utils/MapFor';
import {
  getEnumeratedEffectMetadata,
  useManageEffects,
} from '../../EffectsList';
import NewEffectDialog from '../../EffectsList/NewEffectDialog';
import { getHelpLink } from '../../Utils/HelpLink';
import Window from '../../Utils/Window';
import Link from '../../UI/Link';
import { CompactPropertiesEditorByVisibility } from '../../CompactPropertiesEditor/CompactPropertiesEditorByVisibility';
import { CollapsibleSubPanel } from '../../ObjectEditor/CompactObjectPropertiesEditor';
import { TopLevelCollapsibleSection } from '../../CompactPropertiesEditor/TopLevelCollapsibleSection';
import { usePersistedCollapsedSection } from '../../Utils/UsePersistedCollapsedSection';

const environmentGroups = {
  lights: t`Lighting`,
  sky: t`Background and fog`,
  shadows: t`Shadows`,
  tone: t`Exposure and tone mapping`,
  post: t`Post-processing`,
};

const getEnvironmentGroup = (type: string): keyof typeof environmentGroups => {
  switch (type) {
    case 'Scene3D::DirectionalLight':
    case 'Scene3D::HemisphereLight':
    case 'Scene3D::AmbientLight':
      return 'lights';
    case 'Scene3D::Skybox':
    case 'Scene3D::LinearFog':
    case 'Scene3D::ExponentialFog':
      return 'sky';
    case 'Scene3D::ShadowSettings':
      return 'shadows';
    case 'Scene3D::Exposure':
    case 'Scene3D::ToneMapping':
      return 'tone';
    default:
      return 'post';
  }
};

export const styles: {
  icon: React.CSSProperties;
  scrollView: React.CSSProperties;
  hiddenContent: React.CSSProperties;
  subPanelContentContainer: React.CSSProperties;
} = {
  icon: {
    fontSize: 18,
  },
  scrollView: {
    paddingTop: marginsSize,
    // In theory, should not be needed (the children should be responsible for not
    // overflowing the parent). In practice, even when no horizontal scroll is shown
    // on Chrome, it might happen on Safari. Prevent any scroll to be 100% sure no
    // scrollbar will be shown.
    overflowX: 'hidden',
  },
  hiddenContent: { display: 'none' },
  subPanelContentContainer: {
    display: 'flex',
    flexDirection: 'column',
    flex: 1,
    paddingLeft: marginsSize * 3,
    paddingRight: marginsSize,
  },
};

const layerEffectsHelpLink = getHelpLink(
  '/interface/scene-editor/layer-effects'
);
const objectEffectsHelpLink = getHelpLink('/objects/effects');

type Props = {
  project: gdProject;
  resourceManagementProps: ResourceManagementProps;
  projectScopedContainersAccessor: ProjectScopedContainersAccessor;
  unsavedChanges?: UnsavedChanges | null;
  i18n: I18nType;
  effectsContainer: gdEffectsContainer;
  onEffectsUpdated: () => void;
  onOpenFullEditor?: () => void;
  onEffectAdded: () => void;
  layerRenderingType: '2d' | '3d';
  target: 'object' | 'layer';
  persistedPanelStateId: string;
};

export const CompactEffectsListEditor = ({
  project,
  resourceManagementProps,
  projectScopedContainersAccessor,
  unsavedChanges,
  i18n,
  effectsContainer,
  onEffectsUpdated,
  onOpenFullEditor,
  onEffectAdded,
  layerRenderingType,
  target,
  persistedPanelStateId,
}: Props): React.ReactNode => {
  const forceUpdate = useForceUpdate();

  const { isSectionFolded, toggleSectionFolded, setSectionFolded } =
    usePersistedCollapsedSection({
      project,
      persistedPanelStateId: persistedPanelStateId,
      persistedPanelStateType:
        target === 'layer' && layerRenderingType === '3d' ? 'scene' : 'layer',
    });

  const [isNewEffectDialogOpen, setIsNewEffectDialogOpen] =
    React.useState(false);

  // Effects:
  const { allEffectMetadata, addEffect, onEffectAddedFromStore, removeEffect } =
    useManageEffects({
      effectsContainer,
      project,
      onEffectsUpdated: () => {
        onEffectsUpdated();
        forceUpdate();
      },
      onEffectAdded,
      onUpdate: forceUpdate,
      target,
    });

  const effects = mapFor(
    0,
    effectsContainer.getEffectsCount(),
    (index: number) => {
      const effect: gdEffect = effectsContainer.getEffectAt(index);
      const effectType = effect.getEffectType();
      const effectMetadata = getEnumeratedEffectMetadata(
        allEffectMetadata,
        effectType
      );
      return { effect, effectMetadata };
    }
  ).filter(
    ({ effectMetadata }) =>
      !effectMetadata ||
      (layerRenderingType !== '3d' &&
        !effectMetadata.isMarkedAsOnlyWorkingFor3D) ||
      (layerRenderingType !== '2d' &&
        !effectMetadata.isMarkedAsOnlyWorkingFor2D)
  );

  const isEnvironment = target === 'layer' && layerRenderingType === '3d';
  const separateExposure = isEnvironment && effects.some(({ effect }) =>
    effect.getEffectType() === 'Scene3D::Exposure' && effect.isEnabled());
  const [focusedLight, setFocusedLight] = React.useState<number | null>(null);
  React.useLayoutEffect(() => {
    if (focusedLight === null) return;
    const button = document.getElementById('environment-effect-' + focusedLight);
    if (!button) return;
    button.focus({ preventScroll: true });
    button.scrollIntoView({ block: 'center' });
    setFocusedLight(null);
  }, [focusedLight, effects]);
  const refreshEffects = () => {
    onEffectsUpdated();
    forceUpdate();
  };
  const revealEffect = (type: string) => {
    setSectionFolded(layerRenderingType + '-effects', false);
    if (isEnvironment)
      setSectionFolded('environment-' + getEnvironmentGroup(type), false);
  };
  const renderEffect = ({
    effect,
    effectMetadata,
  }: (typeof effects)[number]) => (
    <CollapsibleSubPanel
      key={effect.ptr}
      toggleId={isEnvironment ? 'environment-effect-' + effect.ptr : undefined}
      renderContent={() => (
        <ColumnStackLayout noMargin expand noOverflowParent>
          <Text
            size="body2"
            color="secondary"
            noMargin
            allowBrowserAutoTranslate={false}
          >
            {effectMetadata ? effectMetadata.fullName : effect.getEffectType()}
          </Text>
          {effectMetadata && (
            <CompactPropertiesEditorByVisibility
              project={project}
              schema={isEnvironment
                ? visibleEnvironmentSchema(effectMetadata.parametersSchema, effect, separateExposure)
                : effectMetadata.parametersSchema}
              instances={[effect]}
              onInstancesModified={isEnvironment ? refreshEffects : onEffectsUpdated}
              resourceManagementProps={resourceManagementProps}
              placeholder={<Trans>Nothing to configure for this effect.</Trans>}
              onRefreshAllFields={forceUpdate}
            />
          )}
        </ColumnStackLayout>
      )}
      isFolded={isEnvironment ? isSectionFolded('environment-effect-' + effect.getName()) && focusedLight !== effect.ptr : effect.isFolded()}
      toggleFolded={() => {
        if (isEnvironment) {
          toggleSectionFolded('environment-effect-' + effect.getName());
          return;
        }
        effect.setFolded(!effect.isFolded());
        forceUpdate();
      }}
      title={effect.getName()}
      titleBarButtons={[
        {
          id: 'effect-visibility',
          icon: effect.isEnabled() ? VisibilityIcon : VisibilityOffIcon,
          label: effect.isEnabled() ? t`Hide effect` : t`Show effect`,
          onClick: () => {
            effect.setEnabled(!effect.isEnabled());
            onEffectsUpdated();
            forceUpdate();
          },
        },
        {
          id: 'remove-effect',
          icon: RemoveIcon,
          label: t`Remove effect`,
          onClick: () => {
            removeEffect(effect);
            onEffectsUpdated();
          },
        },
      ]}
    />
  );

  return (
    <>
      <TopLevelCollapsibleSection
        title={
          target === 'object' ? (
            <Trans>Effects</Trans>
          ) : layerRenderingType === '3d' ? (
            <Trans>3D environment and effects</Trans>
          ) : (
            <Trans>2D effects</Trans>
          )
        }
        isFolded={isSectionFolded(layerRenderingType + '-effects')}
        toggleFolded={() =>
          toggleSectionFolded(layerRenderingType + '-effects')
        }
        onOpenFullEditor={onOpenFullEditor}
        onAdd={() => setIsNewEffectDialogOpen(true)}
        renderContent={() => (
          <ColumnStackLayout noMargin>
            {effects.length === 0 && (
              <Text size="body2" align="center" color="secondary">
                {target === 'object' ? (
                  <Trans>
                    There are no{' '}
                    <Link
                      href={objectEffectsHelpLink}
                      onClick={() =>
                        Window.openExternalURL(objectEffectsHelpLink)
                      }
                    >
                      effects
                    </Link>{' '}
                    on this object.
                  </Trans>
                ) : layerRenderingType === '3d' ? (
                  <Trans>
                    Add lights, fog and post-processing for the entire 3D world.
                  </Trans>
                ) : (
                  <Trans>
                    There are no{' '}
                    <Link
                      href={layerEffectsHelpLink}
                      onClick={() =>
                        Window.openExternalURL(layerEffectsHelpLink)
                      }
                    >
                      2D effects
                    </Link>{' '}
                    on this layer.
                  </Trans>
                )}
              </Text>
            )}
            {isEnvironment
              ? (
                  Object.keys(environmentGroups) as Array<
                    keyof typeof environmentGroups
                  >
                ).map((group) => {
                  const entries = effects.filter(
                    (entry) =>
                      getEnvironmentGroup(entry.effect.getEffectType()) ===
                      group
                  );
                  if (!entries.length && group !== 'shadows') return null;
                  const id = 'environment-' + group;
                  return (
                    <CollapsibleSubPanel
                      key={id}
                      title={i18n._(environmentGroups[group])}
                      isFolded={isSectionFolded(id)}
                      toggleFolded={() => toggleSectionFolded(id)}
                      renderContent={() => group === 'shadows' ? (
                        <SceneShadowProperties
                          effects={effectsContainer}
                          onChanged={refreshEffects}
                          onSelectLight={light => {
                            setSectionFolded('environment-lights', false);
                            setSectionFolded('environment-effect-' + light.getName(), false);
                            setFocusedLight(light.ptr);
                          }}
                        />
                      ) : (
                        <ColumnStackLayout noMargin>
                          {entries.map(renderEffect)}
                        </ColumnStackLayout>
                      )}
                    />
                  );
                })
              : effects.map(renderEffect)}
          </ColumnStackLayout>
        )}
      />
      {isNewEffectDialogOpen && (
        <NewEffectDialog
          project={project}
          effectsContainer={effectsContainer}
          target={target}
          layerRenderingType={layerRenderingType}
          resourceManagementProps={resourceManagementProps}
          onClose={() => setIsNewEffectDialogOpen(false)}
          onChooseEffectType={(effectType) => {
            setIsNewEffectDialogOpen(false);
            addEffect(effectType);
            revealEffect(effectType);
          }}
          onEffectAddedFromStore={(effect) => {
            setIsNewEffectDialogOpen(false);
            onEffectAddedFromStore(effect);
            revealEffect(effect.getEffectType());
          }}
        />
      )}
    </>
  );
};
