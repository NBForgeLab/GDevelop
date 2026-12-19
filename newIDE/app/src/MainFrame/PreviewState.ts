import * as React from 'react';
import {
  type PreviewDebuggerServer,
  type DebuggerId,
  type HotReloaderLog,
  type DebuggerStatus,
} from '../ExportAndShare/PreviewLauncher';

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
          setGameHotReloadLogs(logs);
        } else if (parsedMessage.command === 'status') {
          setDebuggerStatus((debuggerStatus) => ({
            ...debuggerStatus,
            [id]: {
              isPaused: !!payload.isPaused,

              sceneName: SafeExtractor.extractStringProperty(
                payload,
                'sceneName'
              ),
            },
          }));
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
    (key) => key !== 'gameplay-test-frame'
  );
  const nonEditionPreviewsCount = Object.keys(debuggerStatus).filter(
    (key) => key !== 'gameplay-test-frame'
  ).length;

  return {
    hasNonEditionPreviewsRunning,
    nonEditionPreviewsCount,
    gameHotReloadLogs,
    clearGameHotReloadLogs,

    hardReloadAllPreviews,
  };
};
