import type { PreviewDebuggerServer } from '../ExportAndShare/PreviewLauncher';
import { isPlainRecord } from '../Utils/SafeExtractor';

// The status channel reports changes, so a collapsed inspector needs no timer
// or persistent subscription. A preview may be running a different scene.
export const observeLiveSceneCameras = (
  server: Pick<
    PreviewDebuggerServer,
    'registerCallbacks' | 'sendMessage' | 'getExistingPreviewDebuggerIds'
  >,
  scene: string,
  onChange: (ids: string[]) => void
) => {
  const outputs = new Map<string, string>();
  const remove = (id: string) => {
    if (outputs.delete(id)) onChange(Array.from(outputs.values()));
  };
  const unsubscribe = server.registerCallbacks({
    onErrorReceived: () => {},
    onServerStateChanged: () => {},
    onConnectionOpened: () => {}, // The shared preview watcher requests status.
    onConnectionErrored: ({ id }) => remove(id),
    onConnectionClosed: ({ id }) => remove(id),
    onHandleParsedMessage: ({ id, parsedMessage }) => {
      if (parsedMessage.command !== 'status') return;
      const p = parsedMessage.payload;
      if (
        !isPlainRecord(p) ||
        p.isInGameEdition !== false ||
        p.sceneName !== scene ||
        typeof p.activeSceneCameraId !== 'string' ||
        !p.activeSceneCameraId
      ) {
        remove(id);
        return;
      }
      if (outputs.get(id) === p.activeSceneCameraId) return;
      outputs.set(id, p.activeSceneCameraId);
      onChange(Array.from(outputs.values()));
    },
  });
  for (const id of server.getExistingPreviewDebuggerIds())
    server.sendMessage(id, { command: 'getStatus' });
  return unsubscribe;
};
