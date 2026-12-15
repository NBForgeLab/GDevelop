import * as React from 'react';
import { t, Trans } from '@lingui/macro';
import { ColumnStackLayout } from '../../UI/Layout';
import useAlertDialog from '../../UI/Alert/useAlertDialog';
import FlatButton from '../../UI/FlatButton';
import SelectField from '../../UI/SelectField';
import SelectOption from '../../UI/SelectOption';
import TextField from '../../UI/TextField';
import Text from '../../UI/Text';

const getEnvironmentUsers = (project: gdProject): Map<string, string[]> => {
  const names = new Map<string, string[]>();
  for (let index = 0; index < project.getLayoutsCount(); index++) {
    const scene = project.getLayoutAt(index);
    const id = scene.getEnvironmentId();
    if (!id) continue;
    const group = names.get(id);
    if (group) group.push(scene.getName());
    else names.set(id, [scene.getName()]);
  }
  return names;
};

export const EnvironmentSource = ({
  project,
  scene,
  onChanged,
}: {
  project: gdProject;
  scene: gdLayout;
  onChanged: () => void;
}) => {
  const { showYesNoCancel, showAlert, showConfirmation } = useAlertDialog();
  const [draft, setDraft] = React.useState<string | null>(null);
  const current = scene.getEnvironmentId();
  const profiles = Array.from(
    { length: project.getEnvironmentCount() },
    (_, index) => {
      const id = project.getEnvironmentIdAt(index);
      return { id, name: project.getEnvironmentName(id) };
    }
  );
  const name = (draft || '').trim();
  const duplicate = profiles.some((entry) => entry.name === name);
  const byId = profiles.length
    ? getEnvironmentUsers(project)
    : new Map<string, string[]>();
  const users = byId.get(current)?.join(', ') || '';
  const select = async (id: string) => {
    if (id === current) return;
    if (!id) {
      scene.makeEnvironmentLocal();
    } else {
      const target = project.getEnvironmentName(id);
      const affected = byId.get(id)?.join(', ') || '';
      const choice = await showYesNoCancel({
        title: t`Use “${target}” in this scene?`,
        message: affected
          ? t`This replaces the current environment. Linked edits also affect these scenes: ${affected}. An independent copy can be edited separately.`
          : t`This replaces the current environment. You can link future scenes to it or work on an independent copy.`,
        yesButtonLabel: t`Link`,
        noButtonLabel: t`Use independent copy`,
        cancelButtonLabel: t`Cancel`,
      });
      if (choice !== 0 && choice !== 1) return;
      if (!project.linkEnvironment(scene, id)) {
        await showAlert({
          title: t`Environment unavailable`,
          message: t`The environment or scene no longer exists.`,
        });
        return;
      }
      if (choice === 1) scene.makeEnvironmentLocal();
    }
    setDraft(null);
    onChanged();
  };
  return (
    <ColumnStackLayout noMargin>
      <SelectField
        id={'environment-source-' + scene.ptr}
        fullWidth
        floatingLabelText={<Trans>Environment source</Trans>}
        value={current}
        onChange={(_, __, value: string) => void select(value)}
      >
        <SelectOption value="" label={<Trans>Local to this scene</Trans>} />
        {profiles.map(({ id, name }) => (
          <SelectOption key={id} value={id} label={name} shouldNotTranslate />
        ))}
      </SelectField>
      {current ? (
        <>
          <Text size="body2">
            <Trans>
              Editing the environment changes these scenes: {users}. Cameras
              remain independent.
            </Trans>
          </Text>
          <FlatButton
            label={<Trans>Make independent copy</Trans>}
            onClick={() => void select('')}
          />
        </>
      ) : draft === null ? (
        <FlatButton
          label={<Trans>Share this environment</Trans>}
          onClick={() => setDraft(scene.getName())}
        />
      ) : (
        <>
          <TextField
            id={'environment-name-' + scene.ptr}
            fullWidth
            value={draft}
            floatingLabelText={<Trans>Environment name</Trans>}
            errorText={
              duplicate ? (
                <Trans>This name is already in use.</Trans>
              ) : undefined
            }
            onChange={(_, value) => setDraft(value)}
          />
          <FlatButton
            label={<Trans>Create shared environment</Trans>}
            disabled={!name || duplicate}
            onClick={() => {
              if (project.shareEnvironment(scene, name)) {
                setDraft(null);
                onChanged();
              } else {
                void showAlert({
                  title: t`Could not share this environment`,
                  message: t`Check the scene and environment name.`,
                });
              }
            }}
          />
          <FlatButton
            label={<Trans>Cancel</Trans>}
            onClick={() => setDraft(null)}
          />
        </>
      )}
      {profiles
        .filter((entry) => !byId.has(entry.id))
        .map(({ id, name }) => (
          <FlatButton
            key={id}
            label={<Trans>Remove unused environment “{name}”</Trans>}
            onClick={async () => {
              if (
                !(await showConfirmation({
                  title: t`Remove “${name}”?`,
                  message: t`This unused project environment will be permanently removed.`,
                  level: 'warning',
                  confirmButtonLabel: t`Remove`,
                }))
              )
                return;
              if (project.removeUnusedEnvironment(id)) onChanged();
              else
                await showAlert({
                  title: t`Cannot remove environment`,
                  message: t`Check whether a scene now uses this environment.`,
                });
            }}
          />
        ))}
    </ColumnStackLayout>
  );
};
