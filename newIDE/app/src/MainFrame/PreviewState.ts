import * as React from 'react';
import {
  type PreviewDebuggerServer,
  type DebuggerId,
  type HotReloaderLog,
  type DebuggerStatus,
} from '../ExportAndShare/PreviewLauncher';
import {
  type InGameEditorExtensionError,
  setLatestInGameEditorExtensionErrors,
} from '../InGameEditorExtensionErrors';
import { setInGameEditorRendererCreationFailed } from '../EmbeddedGame/InGameEditorAvailability';
import { SafeExtractor, isPlainRecord } from '../Utils/SafeExtractor';

const isHotReloaderLog = (value: unknown): value is HotReloaderLog =>
  isPlainRecord(value) &&
  (value.kind === 'fatal' ||
    value.kind === 'error' ||
    value.kind === 'warning' ||
    value.kind === 'info') &&
  typeof value.message === 'string';

const isHotReloaderLogsArray = (
  value: unknown
): value is Array<HotReloaderLog> =>
  Array.isArray(value) && value.every(isHotReloaderLog);

const toErrorObject = (value: unknown): Error | null => {
  if (value instanceof Error) return value;
  if (typeof value === 'string') return new Error(value);
  if (!isPlainRecord(value)) return null;
  const message = SafeExtractor.extractStringProperty(value, 'message');
  if (message === null) return null;
  const error = new Error(message);
  const name = SafeExtractor.extractStringProperty(value, 'name');
  if (name) error.name = name;
  const stack = SafeExtractor.extractStringProperty(value, 'stack');
  if (stack) error.stack = stack;
  return error;
};

const MAX_IN_GAME_EDITOR_EXTENSION_ERRORS = 20;
let nextInGameEditorExtensionErrorId = 1;

/** Represents what should be run when a preview is launched */
export type PreviewState = {
  /** The previewed layout name, set by the current editor. */
  previewLayoutName: string | null;
  /** The previewed external layout name, set by the current editor. */
  previewExternalLayoutName: string | null;
  /** If true, the previewed layout/external layout is overriden, */
  isPreviewOverriden: boolean;
  /** The layout name to be used instead of the one set by the current editor. */
  overridenPreviewLayoutName: string | null | undefined;
  /** The external layout name to be used instead of the one set by the current editor. */
  overridenPreviewExternalLayoutName: string | null | undefined;
};

type PreviewDebuggerServerWatcherResults = {
  hasNonEditionPreviewsRunning: boolean;
  nonEditionPreviewsCount: number;
  gameHotReloadLogs: Array<HotReloaderLog>;
  clearGameHotReloadLogs: () => void;
  editorHotReloadLogs: Array<HotReloaderLog>;
  clearEditorHotReloadLogs: () => void;
  editorUncaughtError: Error | null;
  clearEditorUncaughtError: () => void;
  // Errors of the code of extensions since the last hot reload of the
  // in-game editor, which went on working.
  inGameEditorExtensionErrors: Array<InGameEditorExtensionError>;
  clearInGameEditorExtensionErrors: () => void;
  hardReloadAllPreviews: () => void;
};

/**
 * Return the status of the debuggers being run, watching for changes (new
 * debugger launched or existing one closed).
 */
export const usePreviewDebuggerServerWatcher = (
  previewDebuggerServer: PreviewDebuggerServer | null | undefined
): PreviewDebuggerServerWatcherResults => {
  const [debuggerStatus, setDebuggerStatus] = React.useState<{
    [key in DebuggerId]: DebuggerStatus;
  }>({});
  const [gameHotReloadLogs, setGameHotReloadLogs] = React.useState<
    Array<HotReloaderLog>
  >([]);
  const [editorHotReloadLogs, setEditorHotReloadLogs] = React.useState<
    Array<HotReloaderLog>
  >([]);
  const [editorUncaughtError, setEditorUncaughtError] =
    React.useState<Error | null>(null);
  const [inGameEditorExtensionErrors, setInGameEditorExtensionErrors] =
    React.useState<Array<InGameEditorExtensionError>>([]);
  React.useEffect(() => {
    if (!previewDebuggerServer) {
      setDebuggerStatus({});
      return;
    }

    const unregisterCallbacks = previewDebuggerServer.registerCallbacks({
      onErrorReceived: (err) => {
        // Nothing to do.
      },
      onConnectionClosed: ({ id, debuggerIds }) => {
        // Remove the debugger status.
        setDebuggerStatus((debuggerStatus) => {
          const { [id]: closedDebuggerStatus, ...otherDebuggerStatus } =
            debuggerStatus;
          console.info(
            `Connection closed with preview with id "${id}". Last status was:`,
            closedDebuggerStatus
          );

          return otherDebuggerStatus;
        });
      },
      onConnectionOpened: ({ id, debuggerIds }) => {
        // Ask the new debugger client for its status (but don't assume anything
        // at this stage).
        previewDebuggerServer.sendMessage(id, { command: 'getStatus' });
      },
      onConnectionErrored: ({ id }) => {
        // Nothing to do (onConnectionClosed is called if necessary).
      },
      onServerStateChanged: () => {
        // Nothing to do.
      },
      onHandleParsedMessage: ({ id, parsedMessage }) => {
        const payload = SafeExtractor.extractObject(parsedMessage.payload);
        if (!payload) return;

        if (parsedMessage.command === 'hotReloader.logs') {
          const logs = isHotReloaderLogsArray(payload.logs)
            ? payload.logs
            : null;
          if (!logs) return;
          if (payload.isInGameEdition) {
            setEditorHotReloadLogs(logs);
            // The code may have changed: errors still there are sent again.
            setInGameEditorExtensionErrors([]);
          } else {
            setGameHotReloadLogs(logs);
          }
        } else if (parsedMessage.command === 'status') {
          if (
            payload.isInGameEdition &&
            typeof payload.is3DRenderingAvailable === 'boolean'
          ) {
            setInGameEditorRendererCreationFailed(
              !payload.is3DRenderingAvailable
            );
          }
          setDebuggerStatus((debuggerStatus) => ({
            ...debuggerStatus,
            [id]: {
              isPaused: !!payload.isPaused,
              isInGameEdition: !!payload.isInGameEdition,
              sceneName: SafeExtractor.extractStringProperty(
                payload,
                'sceneName'
              ),
            },
          }));
        } else if (parsedMessage.command === 'inGameEditor.extensionError') {
          const key = SafeExtractor.extractStringProperty(payload, 'key');
          const phase = SafeExtractor.extractStringProperty(payload, 'phase');
          const message = SafeExtractor.extractStringProperty(
            payload,
            'message'
          );
          const stack = SafeExtractor.extractStringProperty(payload, 'stack');
          const count = SafeExtractor.extractNumberProperty(payload, 'count');
          if (
            key === null ||
            phase === null ||
            message === null ||
            stack === null ||
            count === null
          ) {
            return;
          }
          const extensionName =
            SafeExtractor.extractStringProperty(payload, 'extensionName') ||
            null;
          const type =
            SafeExtractor.extractStringProperty(payload, 'type') || null;
          setInGameEditorExtensionErrors((errors) => {
            const existingError = errors.find((error) => error.key === key);
            if (existingError) {
              return errors.map((error) =>
                error === existingError ? { ...error, count } : error
              );
            }
            if (errors.length >= MAX_IN_GAME_EDITOR_EXTENSION_ERRORS) {
              return errors;
            }
            return [
              ...errors,
              {
                id: nextInGameEditorExtensionErrorId++,
                key,
                extensionName,
                phase,
                type,
                message,
                stack,
                count,
              },
            ];
          });
        } else if (parsedMessage.command === 'game.crashed') {
          // Only keep the first exception.
          if (payload.isInGameEdition) {
            const crashedError = toErrorObject(payload.exception);
            if (crashedError) {
              setEditorUncaughtError(
                (previousEditorUncaughtError) =>
                  previousEditorUncaughtError || crashedError
              );
            }
          }
        }
      },
    });
    return () => {
      unregisterCallbacks();
    };
  }, [previewDebuggerServer]);
  const clearGameHotReloadLogs = React.useCallback(
    () => setGameHotReloadLogs([]),
    [setGameHotReloadLogs]
  );
  const clearEditorHotReloadLogs = React.useCallback(
    () => setEditorHotReloadLogs([]),
    [setEditorHotReloadLogs]
  );
  const clearEditorUncaughtError = React.useCallback(
    () => setEditorUncaughtError(null),
    [setEditorUncaughtError]
  );
  React.useEffect(
    () => setLatestInGameEditorExtensionErrors(inGameEditorExtensionErrors),
    [inGameEditorExtensionErrors]
  );
  const clearInGameEditorExtensionErrors = React.useCallback(
    () => setInGameEditorExtensionErrors([]),
    [setInGameEditorExtensionErrors]
  );

  const hardReloadAllPreviews = React.useCallback(() => {
    if (!previewDebuggerServer) return;

    console.info('Hard reloading all previews...');
    previewDebuggerServer.getExistingDebuggerIds().forEach((debuggerId) => {
      // The gameplay test frame is only driven by the gameplay test runner.
      if (debuggerId === 'gameplay-test-frame') return;

      previewDebuggerServer.sendMessage(debuggerId, {
        command: 'hardReload',
      });
    });
  }, [previewDebuggerServer]);

  // The gameplay test frame is not counted as a running preview: it's
  // entirely driven by the gameplay test runner (no hot-reload/update).
  const hasNonEditionPreviewsRunning = Object.keys(debuggerStatus).some(
    (key) =>
      key !== 'gameplay-test-frame' && !debuggerStatus[key].isInGameEdition
  );
  const nonEditionPreviewsCount = Object.keys(debuggerStatus).filter(
    (key) =>
      key !== 'gameplay-test-frame' && !debuggerStatus[key].isInGameEdition
  ).length;

  return {
    hasNonEditionPreviewsRunning,
    nonEditionPreviewsCount,
    gameHotReloadLogs,
    clearGameHotReloadLogs,
    editorHotReloadLogs,
    clearEditorHotReloadLogs,
    editorUncaughtError,
    clearEditorUncaughtError,
    inGameEditorExtensionErrors,
    clearInGameEditorExtensionErrors,
    hardReloadAllPreviews,
  };
};
