import * as React from 'react';
import type { PreviewDebuggerServer } from '../ExportAndShare/PreviewLauncher';
import PreferencesContext from '../MainFrame/Preferences/PreferencesContext';
import { isPlainRecord } from '../Utils/SafeExtractor';
import { isSceneCameraLocked } from './SceneCameraLocks';
import {
  applySceneCameraEdit,
  type SceneCameraChange,
} from './SceneCameraHistory';
import { SceneCameraSelection } from './SceneCameraSelection';

export function CameraHelperBridge({
  project,
  scene,
  editorId,
  server,
  onPick,
  onChanged,
}: {
  project: gdProject;
  scene: gdLayout;
  editorId: string;
  server: PreviewDebuggerServer;
  onPick: (id: string) => void;
  onChanged: (change: SceneCameraChange) => void;
}) {
  const selection = React.useContext(SceneCameraSelection)!;
  const preferences = React.useContext(PreferencesContext);
  const locks = preferences.getEditorStateForProject(
    project.getProjectUuid()
  )?.sceneCameraLocks;
  const sceneName = scene.getName();
  const width = project.getGameResolutionWidth();
  const height = project.getGameResolutionHeight();
  const { selected, visible, exact } = selection;
  React.useEffect(() => {
    const sync = () => {
      for (const id of server.getExistingEmbeddedGameFrameDebuggerIds()) {
        server.sendMessage(id, {
          command: 'sceneCameraHelpers',
          payload: {
            scene: sceneName,
            selected,
            visible,
            exact,
            width,
            height,
            locked: locks?.[sceneName] || [],
          },
        });
      }
    };
    const unregister = server.registerCallbacks({
      onConnectionOpened: sync,
      onErrorReceived: () => {},
      onConnectionClosed: () => {},
      onConnectionErrored: () => {},
      onServerStateChanged: () => {},
      onHandleParsedMessage: ({ parsedMessage }) => {
        if (parsedMessage.command === 'status') {
          sync();
          return;
        }
        if (
          parsedMessage.editorId !== editorId ||
          parsedMessage.command !== 'sceneCameraEdit'
        )
          return;
        const p = parsedMessage.payload;
        if (
          !isPlainRecord(p) ||
          p.scene !== sceneName ||
          typeof p.id !== 'string'
        )
          return;
        const camera = scene.findSceneCamera(p.id);
        if (!camera?.ptr) return;
        if (!p.pose) {
          onPick(p.id);
          return;
        }
        if (
          (!visible && p.pilot !== true) ||
          (selected || scene.getActiveSceneCameraId()) !== p.id ||
          isSceneCameraLocked(locks, sceneName, p.id) ||
          !isPlainRecord(p.pose)
        )
          return;
        const {
          x,
          y,
          z,
          rotationX,
          rotationY,
          rotationZ,
          fieldOfView,
          orthographicExtent,
        } = p.pose;
        const values = [
          x,
          y,
          z,
          rotationX,
          rotationY,
          rotationZ,
          fieldOfView,
          orthographicExtent,
        ];
        if (!values.every(Number.isFinite)) return;
        const [px, py, pz, rx, ry, rz, fov, extent] = values as number[];
        if (fov <= 0 || fov >= 180 || extent < 0) return;
        applySceneCameraEdit(
          scene,
          () => {
            if (
              camera.isOrthographic() &&
              extent !== camera.getOrthographicExtent() &&
              extent > 0
            )
              return camera.setOptics(camera.getZoom(), extent);
            if (!camera.isOrthographic() && fov !== camera.getFieldOfView())
              return camera.setProjection(
                false,
                fov,
                camera.getNearPlane(),
                camera.getFarPlane()
              );
            return camera.setPose(px, py, pz, rx, ry, rz);
          },
          onChanged
        );
      },
    });
    sync();
    return unregister;
  }, [
    server,
    editorId,
    scene,
    sceneName,
    selected,
    visible,
    exact,
    locks,
    width,
    height,
    onPick,
    onChanged,
  ]);
  return null;
}
