import { sceneLens } from '../../InstancesEditor/Spatial/SceneLens';
import { observeLiveSceneCameras } from '../LiveSceneCameras';
import { SceneCameraSelection } from '../SceneCameraSelection';
import * as React from 'react';
import { Trans, t } from '@lingui/macro';
import type { I18n } from '@lingui/core';
import { ColumnStackLayout, LineStackLayout } from '../../UI/Layout';
import SelectField, { type SelectFieldInterface } from '../../UI/SelectField';
import SelectOption from '../../UI/SelectOption';
import SemiControlledTextField from '../../UI/SemiControlledTextField';
import Text from '../../UI/Text';
import FlatButton from '../../UI/FlatButton';
import Checkbox from '../../UI/Checkbox';
import PreferencesContext from '../../MainFrame/Preferences/PreferencesContext';
import type { PreviewDebuggerServer } from '../../ExportAndShare/PreviewLauncher';
import {
  applySceneCameraEdit,
  type SceneCameraChange,
} from '../SceneCameraHistory';
import {
  isSceneCameraLocked,
  updateSceneCameraLocks,
} from '../SceneCameraLocks';
import {
  addCamera,
  cameraList,
  deleteCamera,
  findCameraReferences,
  nextCameraName,
  type CameraPose,
} from '../SceneCameraCommands';

export const SceneCameraProperties = ({
  i18n,
  project,
  scene,
  server,
  onChanged,
}: {
  i18n: I18n;
  project: gdProject;
  scene: gdLayout;
  server: PreviewDebuggerServer | null | undefined;
  onChanged: (change: SceneCameraChange) => void;
}) => {
  const selectionField = React.useRef<SelectFieldInterface>(null);
  const selection = React.useContext(SceneCameraSelection);
  const [localId, setLocalId] = React.useState('');
  const selected = selection?.selected ?? localId;
  const setSelected = selection?.setSelected ?? setLocalId;
  const [aim, setAim] = React.useState({ x: 0, y: 0, z: 0 });
  const [replacement, setReplacement] = React.useState('');
  const [error, setError] = React.useState<React.ReactNode>(null);
  const preferences = React.useContext(PreferencesContext);
  const projectId = project.getProjectUuid();
  const locks =
    preferences.getEditorStateForProject(projectId)?.sceneCameraLocks;
  const start = scene.getActiveSceneCameraId();
  const entries = cameraList(scene);
  const sceneName = scene.getName();
  const [outputs, setOutputs] = React.useState<string[]>([]);
  React.useEffect(() => {
    setOutputs([]);
    return server
      ? observeLiveSceneCameras(server, sceneName, setOutputs)
      : undefined;
  }, [server, sceneName]);
  const id = entries.some((c) => c.getPersistentUuid() === selected)
    ? selected
    : start;
  const locked = isSceneCameraLocked(locks, scene.getName(), id);
  const currentRequest = React.useRef<symbol | null>(null);
  React.useEffect(() => {
    setReplacement('');
    setError(null);
    return () => {
      currentRequest.current = null;
    };
  }, [id, locked, scene.ptr]);
  if (!id)
    return (
      <Text>
        <Trans>This scene has no starting camera.</Trans>
      </Text>
    );
  const camera = scene.findSceneCamera(id);
  const orthographic = camera.isOrthographic();
  const fov = camera.getFieldOfView();
  const near = camera.getNearPlane();
  const far = camera.getFarPlane();
  const extent =
    camera.getOrthographicExtent() || project.getGameResolutionHeight();
  const zoom = camera.getZoom();
  const { pose } = sceneLens(camera, project);
  const commit = (change: () => boolean, message?: React.ReactNode) => {
    const ok = applySceneCameraEdit(scene, change, onChanged);
    setError(
      ok
        ? null
        : message || <Trans>Check the camera values and try again.</Trans>
    );
    return ok;
  };
  const setPose = (p: CameraPose) =>
    commit(() =>
      scene
        .findSceneCamera(id)
        .setPose(p.x, p.y, p.z, p.rotationX, p.rotationY, p.rotationZ)
    );
  const create = (from?: CameraPose) => {
    let created = '';
    if (
      commit(() => {
        created = addCamera(
          project,
          scene,
          nextCameraName(scene, i18n._(t`Camera`)),
          from
        );
        return !!created;
      })
    )
      setSelected(created);
  };
  const navigate = (mode: 'look' | 'pilot') => {
    const viewport = selection?.viewport.current;
    if (viewport) {
      setError(null);
      viewport.navigate(id, mode === 'pilot');
      return;
    }
    if (!server || !server.getExistingEmbeddedGameFrameDebuggerIds().length) {
      setError(
        <Trans>Open this scene in the 3D editor to use its view.</Trans>
      );
      return;
    }
    const labels = {
      look: i18n._(t`Look through`),
      pilot: i18n._(t`Pilot`),
      apply: i18n._(t`Apply`),
      cancel: i18n._(t`Cancel`),
      exit: i18n._(t`Exit`),
    };
    for (const debuggerId of server.getExistingEmbeddedGameFrameDebuggerIds()) {
      server.sendMessage(debuggerId, {
        command: 'navigateSceneCamera',
        payload: { scene: scene.getName(), id, mode, labels },
      });
    }
  };
  const view = async (action: 'align' | 'create' | 'focus') => {
    const request = Symbol();
    currentRequest.current = request;
    const viewport = selection?.viewport.current;
    if (viewport) {
      setError(null);
      if (action === 'align') setPose(viewport.viewPose());
      else if (action === 'create') create(viewport.viewPose());
      else viewport.focusCamera(pose);
      return;
    }
    if (!server || !server.getExistingEmbeddedGameFrameDebuggerIds().length) {
      setError(
        <Trans>Open this scene in the 3D editor to use its view.</Trans>
      );
      return;
    }
    try {
      const answer = await server.sendMessageWithResponse({
        command: 'sceneCameraView',
        payload: {
          scene: scene.getName(),
          focusId: action === 'focus' ? id : undefined,
        },
      });
      if (request !== currentRequest.current) return;
      const p = answer.payload as CameraPose;
      if (
        !p ||
        ![p.x, p.y, p.z, p.rotationX, p.rotationY, p.rotationZ].every(
          Number.isFinite
        )
      )
        throw Error();
      if (action === 'align') setPose(p);
      else if (action === 'create') create(p);
      else setError(null);
    } catch {
      if (request === currentRequest.current)
        setError(
          <Trans>Open this scene in the 3D editor to use its view.</Trans>
        );
    }
  };
  const lens = (ortho: boolean, angle: number, n: number, f: number) =>
    commit(
      () => scene.findSceneCamera(id).setProjection(ortho, angle, n, f),
      <Trans>
        Use a field of view between 0° and 180° and positive clipping distances
        with the far plane beyond the near plane.
      </Trans>
    );
  const number = (
    key: string,
    label: React.ReactNode,
    value: number,
    change: (v: number) => void
  ) => (
    <SemiControlledTextField
      id={'scene-camera-' + key}
      key={id + key}
      fullWidth
      commitOnBlur
      type="number"
      disabled={locked}
      floatingLabelText={label}
      value={String(value)}
      onChange={(input) => {
        if (input === String(value)) return;
        if (input.trim() && Number.isFinite(Number(input)))
          change(Number(input));
        else setError(<Trans>Enter a finite number.</Trans>);
      }}
    />
  );
  const options = (exclude?: string) =>
    entries
      .filter((c) => c.getPersistentUuid() !== exclude)
      .map((c) => (
        <SelectOption
          key={c.getPersistentUuid()}
          value={c.getPersistentUuid()}
          label={c.getName()}
        />
      ));
  const refs = replacement ? findCameraReferences(project, scene, id) : [];
  return (
    <div data-scene-camera-properties>
      <ColumnStackLayout noMargin>
        {selection && (
          <>
            <Checkbox
              checked={selection.visible}
              label={<Trans>Show camera icons</Trans>}
              onCheck={(_, value) => selection.setVisible(value)}
            />
            {selection.visible && (
              <Checkbox
                checked={selection.exact}
                label={
                  <Trans>Full range (dashes show a shortened frustum)</Trans>
                }
                onCheck={(_, value) => selection.setExact(value)}
              />
            )}
          </>
        )}
        <SelectField
          fullWidth
          ref={selectionField}
          id="scene-camera-selection"
          floatingLabelText={<Trans>Selected camera</Trans>}
          value={id}
          onChange={(_, __, value) => setSelected(value)}
        >
          {options()}
        </SelectField>
        <SelectField
          fullWidth
          id="scene-camera-start"
          floatingLabelText={<Trans>Starting camera</Trans>}
          value={start}
          onChange={(_, __, value) => {
            setSelected(id);
            commit(() => scene.setActiveSceneCameraId(value));
          }}
        >
          {options()}
        </SelectField>
        <Text size="body2" color="secondary" noMargin>
          <Trans>Editor view is independent of the starting camera.</Trans>
          {outputs.map((output, index) => {
            const active = entries.find(
              (c) => c.getPersistentUuid() === output
            );
            return (
              <React.Fragment key={index}>
                <br />
                <Trans>
                  Live preview {index + 1}: {active ? active.getName() : output}
                </Trans>
              </React.Fragment>
            );
          })}
        </Text>
        <LineStackLayout noMargin>
          <FlatButton
            label={<Trans>Add camera</Trans>}
            onClick={() => create()}
          />
          <FlatButton
            label={<Trans>From view</Trans>}
            onClick={() => void view('create')}
          />
        </LineStackLayout>
        <SemiControlledTextField
          id="scene-camera-name"
          key={id + 'name'}
          fullWidth
          commitOnBlur
          disabled={locked}
          floatingLabelText={<Trans>Camera name</Trans>}
          value={camera.getName()}
          onChange={(value) =>
            commit(
              () => scene.renameSceneCamera(id, value.trim()),
              <Trans>Choose a unique, non-empty camera name.</Trans>
            )
          }
        />
        <Checkbox
          checked={locked}
          label={<Trans>Lock camera in this editor</Trans>}
          onCheck={(_, value) => {
            preferences.setEditorStateForProject(projectId, {
              sceneCameraLocks: updateSceneCameraLocks(
                locks,
                scene.getName(),
                id,
                value
              ),
            });
          }}
        />
        <LineStackLayout noMargin>
          <FlatButton
            label={<Trans>Look through</Trans>}
            onClick={() => navigate('look')}
          />
          <FlatButton
            disabled={locked}
            label={<Trans>Pilot</Trans>}
            onClick={() => navigate('pilot')}
          />
        </LineStackLayout>
        <LineStackLayout noMargin>
          <FlatButton
            label={<Trans>Focus</Trans>}
            onClick={() => void view('focus')}
          />
          <FlatButton
            disabled={locked}
            label={<Trans>Align to view</Trans>}
            onClick={() => void view('align')}
          />
        </LineStackLayout>
        <LineStackLayout noMargin>
          <FlatButton
            label={<Trans>Duplicate</Trans>}
            onClick={() => {
              let created = '';
              if (
                commit(() => {
                  const copy = scene.duplicateSceneCamera(
                    id,
                    nextCameraName(scene, camera.getName())
                  );
                  if (!copy?.ptr) return false;
                  created = copy.getPersistentUuid();
                  return true;
                })
              )
                setSelected(created);
            }}
          />
          <FlatButton
            disabled={locked || entries.length < 2}
            label={<Trans>Delete camera</Trans>}
            onClick={() =>
              setReplacement(
                id === start
                  ? entries
                      .find((c) => c.getPersistentUuid() !== id)!
                      .getPersistentUuid()
                  : start
              )
            }
          />
        </LineStackLayout>
        {!!replacement && !locked && (
          <>
            <Text>
              <Trans>
                Replace references before deleting {camera.getName()}?
              </Trans>
            </Text>
            <Text size="body2">
              <Trans>Event references: {refs.length}</Trans>
            </Text>
            {refs.map((ref) => (
              <Text size="body2" key={ref.path}>
                {ref.source} · {ref.path}
              </Text>
            ))}
            <SelectField
              fullWidth
              id="scene-camera-replacement"
              floatingLabelText={<Trans>Replacement camera</Trans>}
              value={replacement}
              onChange={(_, __, value) => setReplacement(value)}
            >
              {options(id)}
            </SelectField>
            <FlatButton
              label={<Trans>Replace and delete</Trans>}
              onClick={() => {
                if (deleteCamera(project, scene, id, replacement, onChanged))
                  setSelected(replacement);
                else
                  setError(<Trans>Choose a different existing camera.</Trans>);
                selectionField.current?.focus();
                setReplacement('');
              }}
            />
            <FlatButton
              label={<Trans>Cancel deletion</Trans>}
              onClick={() => {
                selectionField.current?.focus();
                setReplacement('');
              }}
            />
          </>
        )}
        {error && (
          <div role="alert">
            <Text>{error}</Text>
          </div>
        )}
        {number('x', <Trans>Position X</Trans>, pose.x, (x) =>
          setPose({ ...pose, x })
        )}
        {number('y', <Trans>Position Y</Trans>, pose.y, (y) =>
          setPose({ ...pose, y })
        )}
        {number('z', <Trans>Position Z</Trans>, pose.z, (z) =>
          setPose({ ...pose, z })
        )}
        {number('aim-x', <Trans>Aim point X</Trans>, aim.x, (x) =>
          setAim({ ...aim, x })
        )}
        {number('aim-y', <Trans>Aim point Y</Trans>, aim.y, (y) =>
          setAim({ ...aim, y })
        )}
        {number('aim-z', <Trans>Aim point Z</Trans>, aim.z, (z) =>
          setAim({ ...aim, z })
        )}
        <FlatButton
          disabled={locked}
          label={<Trans>Aim at point</Trans>}
          onClick={() => {
            const dx = aim.x - pose.x,
              dy = aim.y - pose.y,
              dz = aim.z - pose.z;
            const horizontal = Math.hypot(dx, dy);
            if (!horizontal && !dz) {
              setError(<Trans>Choose a point away from the camera.</Trans>);
              return;
            }
            setPose({
              ...pose,
              rotationX: (Math.atan2(horizontal, -dz) * 180) / Math.PI,
              rotationY: 0,
              rotationZ: horizontal
                ? (Math.atan2(dx, -dy) * 180) / Math.PI
                : pose.rotationZ,
            });
          }}
        />
        {number('rx', <Trans>Rotation X°</Trans>, pose.rotationX, (rotationX) =>
          setPose({ ...pose, rotationX })
        )}
        {number('ry', <Trans>Rotation Y°</Trans>, pose.rotationY, (rotationY) =>
          setPose({ ...pose, rotationY })
        )}
        {number('rz', <Trans>Rotation Z°</Trans>, pose.rotationZ, (rotationZ) =>
          setPose({ ...pose, rotationZ })
        )}
        <SelectField
          fullWidth
          disabled={locked}
          id="scene-camera-projection"
          floatingLabelText={<Trans>Projection</Trans>}
          value={orthographic ? 'orthographic' : 'perspective'}
          onChange={(_, __, v) => lens(v === 'orthographic', fov, near, far)}
        >
          <SelectOption
            value="perspective"
            label={<Trans>Perspective</Trans>}
          />
          <SelectOption
            value="orthographic"
            label={<Trans>Orthographic</Trans>}
          />
        </SelectField>
        {orthographic
          ? number(
              'extent',
              <Trans>Vertical extent (pixels)</Trans>,
              extent,
              (v) => commit(() => camera.setOptics(zoom, v))
            )
          : number(
              'fov',
              <Trans>Vertical field of view (degrees)</Trans>,
              fov,
              (v) => lens(false, v, near, far)
            )}
        {number('zoom', <Trans>Optical zoom</Trans>, zoom, (v) =>
          commit(() => camera.setOptics(v, extent))
        )}
        {number('near', <Trans>Near plane distance</Trans>, near, (v) =>
          lens(orthographic, fov, v, far)
        )}
        {number('far', <Trans>Far plane distance</Trans>, far, (v) =>
          lens(orthographic, fov, near, v)
        )}
      </ColumnStackLayout>
    </div>
  );
};
