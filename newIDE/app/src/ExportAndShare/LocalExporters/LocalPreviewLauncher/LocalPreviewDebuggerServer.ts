import optionalRequire from '../../../Utils/OptionalRequire';
import {
  type PreviewDebuggerServerCallbacks,
  type PreviewDebuggerServer,
  type DebuggerId,
  type ServerAddress,
} from '../../PreviewLauncher';
const electron = optionalRequire('electron');
const ipcRenderer = electron ? electron.ipcRenderer : null;

let debuggerServerState: 'started' | 'starting' | 'stopped' = 'stopped';
let debuggerServerAddress: ServerAddress | null | undefined = null;
const callbacksList: Array<PreviewDebuggerServerCallbacks> = [];
const debuggerIds: Array<DebuggerId> = [];
const responseCallbacks = new Map<
  number,
  (value: Record<string, unknown>) => void
>();
let nextMessageWithResponseId = 1;

let embeddedGameFrameWindow: WindowProxy | null = null;
let isEmbeddedGameFrameReady = false;
let gameplayTestFrameWindow: WindowProxy | null = null;
let isWindowMessageListenerRegistered = false;

const setDebuggerServerState = (
  newState: 'started' | 'starting' | 'stopped'
) => {
  if (debuggerServerState === newState) return;

  debuggerServerState = newState;
  callbacksList.forEach(({ onServerStateChanged }) => onServerStateChanged());
};

const getExistingDebuggerIds = (): Array<DebuggerId> => [
  ...getExistingEmbeddedGameFrameDebuggerIds(),
  ...getExistingGameplayTestFrameDebuggerIds(),
  ...getExistingPreviewDebuggerIds(),
];

// A frame that has a location loaded but no game running in it yet (or a game that
// failed to start) can't be hot-reloaded: messages sent to it are silently lost.
const getExistingEmbeddedGameFrameDebuggerIds = (): Array<DebuggerId> =>
  embeddedGameFrameWindow && isEmbeddedGameFrameReady
    ? ['embedded-game-frame']
    : [];

const getExistingGameplayTestFrameDebuggerIds = (): Array<DebuggerId> =>
  gameplayTestFrameWindow ? ['gameplay-test-frame'] : [];

const getExistingPreviewDebuggerIds = (): Array<DebuggerId> => debuggerIds;

const handleParsedMessage = (
  id: DebuggerId,
  parsedMessage: Record<string, unknown> | null
): void => {
  if (!parsedMessage) return;

  if (typeof parsedMessage.messageId === 'number') {
    const answerCallback = responseCallbacks.get(parsedMessage.messageId);
    if (answerCallback) {
      answerCallback(parsedMessage);
      responseCallbacks.delete(parsedMessage.messageId);
    } else {
      console.warn(
        `Discarding response for messageId=${
          parsedMessage.messageId
        } - already handled or invalid id.`
      );
    }
  }

  callbacksList.forEach(({ onHandleParsedMessage }) =>
    onHandleParsedMessage({ id, parsedMessage })
  );
};

const notifyConnectionClosed = (id: DebuggerId) => {
  callbacksList.forEach(({ onConnectionClosed }) =>
    onConnectionClosed({
      id,
      debuggerIds: getExistingDebuggerIds(),
    })
  );
};

const removeServerListeners = () => {
  if (!ipcRenderer) return;

  ipcRenderer.removeAllListeners('debugger-send-message-done');
  ipcRenderer.removeAllListeners('debugger-error-received');
  ipcRenderer.removeAllListeners('debugger-connection-closed');
  ipcRenderer.removeAllListeners('debugger-connection-opened');
  ipcRenderer.removeAllListeners('debugger-connection-errored');
  ipcRenderer.removeAllListeners('debugger-start-server-done');
  ipcRenderer.removeAllListeners('debugger-message-received');
};

/**
 * A debugger server implemented using Electron (this one is just a bridge to it,
 * communicating through events with it).
 */
class LocalPreviewDebuggerServer {
  startServer(): Promise<void> {
    if (!ipcRenderer) return Promise.reject();
    if (debuggerServerState === 'started') return Promise.resolve();

    if (!isWindowMessageListenerRegistered) {
      window.addEventListener('message', (event) => {
        const id =
          embeddedGameFrameWindow && event.source === embeddedGameFrameWindow
            ? 'embedded-game-frame'
            : gameplayTestFrameWindow &&
                event.source === gameplayTestFrameWindow
              ? 'gameplay-test-frame'
              : null;
        if (!id) return;

        let parsedMessage = null;
        try {
          parsedMessage = JSON.parse(event.data);
        } catch (error) {
          console.warn(
            'Error while parsing a message received from an embedded frame:',
            error
          );
        }

        handleParsedMessage(id, parsedMessage);
      });
      isWindowMessageListenerRegistered = true;
    }

    const serverStartPromise = new Promise<void>((resolve, reject) => {
      let serverStartPromiseCompleted = false;
      debuggerServerAddress = null;
      removeServerListeners();
      setDebuggerServerState('starting');

      ipcRenderer.on(
        'debugger-error-received',
        (_event: unknown, err: Error) => {
          setDebuggerServerState('stopped');
          if (!serverStartPromiseCompleted) {
            reject(err);
            serverStartPromiseCompleted = true;
          }

          callbacksList.forEach(({ onErrorReceived }) => onErrorReceived(err));
        }
      );

      ipcRenderer.on(
        'debugger-connection-closed',
        (_event: unknown, { id }: { id: DebuggerId }) => {
          const debuggerIdIndex = debuggerIds.indexOf(id);
          if (debuggerIdIndex !== -1) debuggerIds.splice(debuggerIdIndex, 1);

          notifyConnectionClosed(id);
        }
      );

      ipcRenderer.on(
        'debugger-connection-opened',
        (_event: unknown, { id }: { id: DebuggerId }) => {
          debuggerIds.push(id);
          callbacksList.forEach(({ onConnectionOpened }) =>
            onConnectionOpened({
              id,
              debuggerIds: getExistingDebuggerIds(),
            })
          );
        }
      );

      ipcRenderer.on(
        'debugger-connection-errored',
        (
          _event: unknown,
          { id, errorMessage }: { id: DebuggerId; errorMessage: string }
        ) => {
          callbacksList.forEach(({ onConnectionErrored }) =>
            onConnectionErrored({
              id,
              errorMessage,
            })
          );
        }
      );

      ipcRenderer.on(
        'debugger-start-server-done',
        (_event: unknown, { address }: { address: ServerAddress }) => {
          console.info('Local preview debugger started');
          debuggerServerAddress = address;
          setDebuggerServerState('started');
          if (!serverStartPromiseCompleted) {
            resolve();
            serverStartPromiseCompleted = true;
          }
        }
      );

      ipcRenderer.on(
        'debugger-message-received',
        (
          _event: unknown,
          { id, message }: { id: DebuggerId; message: string }
        ) => {
          let parsedMessage = null;
          try {
            parsedMessage = JSON.parse(message);
          } catch (e) {
            console.warn(
              'Error while parsing message received from debugger client:',
              e
            );
          }

          handleParsedMessage(id, parsedMessage);
        }
      );
      ipcRenderer.send('debugger-start-server');
    });

    // Consider the start of the server as a failure if not completed/errored
    // after 5s.
    const serverStartTimeoutPromise = new Promise<void>((resolve, reject) => {
      setTimeout(() => {
        // The server can still be started later (the listeners are kept), but
        // don't leave the debugger waiting for it indefinitely.
        if (debuggerServerState === 'starting')
          setDebuggerServerState('stopped');
        reject(
          new Error(
            'Debugger server not started or errored after 5s - aborting.'
          )
        );
      }, 5000);
    });
    return Promise.race([serverStartPromise, serverStartTimeoutPromise]);
  }
  sendMessage(id: DebuggerId, message: Record<string, unknown>) {
    if (id === 'embedded-game-frame') {
      const theEmbeddedGameFrameWindow = embeddedGameFrameWindow;
      if (!theEmbeddedGameFrameWindow) {
        console.error(
          'Cannot send message to the embedded game frame as it is not registered.'
        );
        return;
      }

      if (message.command === 'hardReload') {
        // The game is about to navigate away: it can't be considered as running - and
        // so can't be hot-reloaded or have its files re-exported - until it announces
        // itself again.
        this.setEmbeddedGameFrameReady(false);
      }

      theEmbeddedGameFrameWindow.postMessage(message, '*');
      return;
    }
    if (id === 'gameplay-test-frame') {
      if (!gameplayTestFrameWindow) {
        console.error(
          'Cannot send message to the gameplay test frame as it is not registered.'
        );
        return;
      }

      gameplayTestFrameWindow.postMessage(message, '*');
      return;
    }

    if (!ipcRenderer) return;
    if (debuggerServerState !== 'started') {
      console.error('Cannot send message when debugger server is not started.');
      return;
    }

    ipcRenderer.send('debugger-send-message', {
      id,
      message: JSON.stringify(message),
    });
  }
  sendMessageWithResponse(
    message: Record<string, unknown>,
    options?: {
      timeoutMs?: number;
    }
  ): Promise<Record<string, unknown>> {
    const messageId = nextMessageWithResponseId;
    nextMessageWithResponseId++;
    for (const id of getExistingDebuggerIds()) {
      this.sendMessage(id, { ...message, messageId });
    }

    const timeout = (options && options.timeoutMs) || 1000;
    const promise = new Promise<Record<string, unknown>>((resolve, reject) => {
      responseCallbacks.set(messageId, resolve);
      setTimeout(() => {
        reject(
          new Error(
            `Timeout while waiting for response from the debugger(s) for message with id ${messageId}.`
          )
        );
        responseCallbacks.delete(messageId);
      }, timeout);
    });
    return promise;
  }
  getServerState(): 'started' | 'starting' | 'stopped' {
    return debuggerServerState;
  }
  getExistingDebuggerIds(): Array<DebuggerId> {
    return getExistingDebuggerIds();
  }
  getExistingEmbeddedGameFrameDebuggerIds(): Array<DebuggerId> {
    return getExistingEmbeddedGameFrameDebuggerIds();
  }
  getExistingPreviewDebuggerIds(): Array<DebuggerId> {
    return getExistingPreviewDebuggerIds();
  }
  registerCallbacks(callbacks: PreviewDebuggerServerCallbacks): () => void {
    callbacksList.push(callbacks);

    return () => {
      const callbacksIndex = callbacksList.indexOf(callbacks);
      if (callbacksIndex !== -1) callbacksList.splice(callbacksIndex, 1);
    };
  }
  registerEmbeddedGameFrame(embeddedWindow: WindowProxy) {
    if (embeddedWindow === embeddedGameFrameWindow) return;

    if (embeddedGameFrameWindow) {
      console.warn(
        'An embedded game frame window was already registered. It will be replaced by the new one.'
      );
    }

    embeddedGameFrameWindow = embeddedWindow;
  }
  setEmbeddedGameFrameReady(isReady: boolean) {
    if (isEmbeddedGameFrameReady === isReady) return;

    isEmbeddedGameFrameReady = isReady;
    if (isReady) {
      callbacksList.forEach(({ onConnectionOpened }) =>
        onConnectionOpened({
          id: 'embedded-game-frame',
          debuggerIds: getExistingDebuggerIds(),
        })
      );
    } else {
      notifyConnectionClosed('embedded-game-frame');
    }
  }
  unregisterEmbeddedGameFrame(embeddedWindow: WindowProxy) {
    if (embeddedGameFrameWindow !== embeddedWindow) {
      if (!!embeddedGameFrameWindow) {
        console.warn(
          'The embedded game frame window to unregister is not the same as the one registered. Ignoring the unregistration.'
        );
      }
      return;
    }

    embeddedGameFrameWindow = null;
    isEmbeddedGameFrameReady = false;
    notifyConnectionClosed('embedded-game-frame');
  }
  registerGameplayTestFrame(embeddedWindow: WindowProxy) {
    if (embeddedWindow === gameplayTestFrameWindow) return;

    if (gameplayTestFrameWindow) {
      console.warn(
        'A gameplay test frame window was already registered. It will be replaced by the new one.'
      );
    }

    gameplayTestFrameWindow = embeddedWindow;
    callbacksList.forEach(({ onConnectionOpened }) =>
      onConnectionOpened({
        id: 'gameplay-test-frame',
        debuggerIds: getExistingDebuggerIds(),
      })
    );
  }
  unregisterGameplayTestFrame(embeddedWindow: WindowProxy) {
    if (gameplayTestFrameWindow !== embeddedWindow) {
      if (!!gameplayTestFrameWindow) {
        console.warn(
          'The gameplay test frame window to unregister is not the same as the one registered. Ignoring the unregistration.'
        );
      }
      return;
    }

    gameplayTestFrameWindow = null;
    notifyConnectionClosed('gameplay-test-frame');
  }
  closeAllConnections() {
    const previousDebuggerIds = [...debuggerIds];
    debuggerIds.length = 0;

    previousDebuggerIds.forEach((id) => {
      notifyConnectionClosed(id);
    });

    responseCallbacks.clear();

    if (ipcRenderer && previousDebuggerIds.length) {
      ipcRenderer.send('debugger-close-all-connections');
    }

    if (embeddedGameFrameWindow) {
      embeddedGameFrameWindow = null;
      isEmbeddedGameFrameReady = false;
      notifyConnectionClosed('embedded-game-frame');
    }

    if (gameplayTestFrameWindow) {
      gameplayTestFrameWindow = null;
      notifyConnectionClosed('gameplay-test-frame');
    }
  }
}

export const localPreviewDebuggerServer: PreviewDebuggerServer =
  new LocalPreviewDebuggerServer();

export const getDebuggerServerAddress = (): ServerAddress | null | undefined =>
  debuggerServerAddress;
