import { observeLiveSceneCameras } from './LiveSceneCameras';
import type { PreviewDebuggerServerCallbacks } from '../ExportAndShare/PreviewLauncher';

it('keeps preview outputs separate and forgets other scenes, editors and closed games', () => {
  let callbacks!: PreviewDebuggerServerCallbacks;
  const stop = jest.fn();
  const sendMessage = jest.fn();
  const outputs = jest.fn();
  const unsubscribe = observeLiveSceneCameras(
    {
      registerCallbacks: (handler) => {
        callbacks = handler;
        return stop;
      },
      getExistingPreviewDebuggerIds: () => ['one'],
      sendMessage,
    },
    'A',
    outputs
  );
  expect(sendMessage).toHaveBeenCalledWith('one', { command: 'getStatus' });
  const status = (
    id: string,
    sceneName: string,
    activeSceneCameraId: string,
    isInGameEdition = false
  ) =>
    callbacks.onHandleParsedMessage({
      id,
      parsedMessage: {
        command: 'status',
        payload: { sceneName, activeSceneCameraId, isInGameEdition },
      },
    });
  status('one', 'A', 'start');
  status('two', 'A', 'side');
  status('editor', 'A', 'start', true);
  expect(outputs).toHaveBeenLastCalledWith(['start', 'side']);
  status('one', 'B', 'start');
  expect(outputs).toHaveBeenLastCalledWith(['side']);
  callbacks.onConnectionClosed({ id: 'two', debuggerIds: [] });
  expect(outputs).toHaveBeenLastCalledWith([]);
  unsubscribe();
  expect(stop).toHaveBeenCalledTimes(1);
});
