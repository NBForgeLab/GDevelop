import {
  type PreviewDebuggerServerCallbacks,
  type PreviewDebuggerServer,
  type DebuggerId,
} from '../../PreviewLauncher';

let debuggerServerState: 'started' | 'stopped' = 'stopped';
const callbacksList: Array<PreviewDebuggerServerCallbacks> = [];

let nextDebuggerId = 0;

const responseCallbacks = new Map<
  number,
  (value: Record<string, unknown>) => void
>();
let nextMessageWithResponseId = 1;

const existingPreviewWindows: {
  [key in DebuggerId]: WindowProxy;
} = {};

let gameplayTestFrameWindow: WindowProxy | null = null;

const getExistingDebuggerIds = (): Array<DebuggerId> => [
  ...getExistingGameplayTestFrameDebuggerIds(),
  ...getExistingPreviewDebuggerIds(),
];

// A frame that has a location loaded but no game running in it yet (or a game that
// failed to start) can't be hot-reloaded: messages sent to it are silently lost.

const getExistingGameplayTestFrameDebuggerIds = (): Array<DebuggerId> =>
  gameplayTestFrameWindow ? ['gameplay-test-frame'] : [];

const getExistingPreviewDebuggerIds = (): Array<DebuggerId> =>
  Object.keys(existingPreviewWindows).map((key) => key);

const getDebuggerIdForPreviewWindow = (
  previewWindow: MessageEventSource | null
): DebuggerId | null => {
  if (gameplayTestFrameWindow && gameplayTestFrameWindow === previewWindow) {
    return 'gameplay-test-frame';
  }

  for (const id in existingPreviewWindows) {
    if (existingPreviewWindows[id] === previewWindow) {
      return id;
    }
  }
  return null;
};

let windowClosedPollingIntervalId: ReturnType<typeof setInterval> | null = null;

const stopWindowClosedPolling = () => {
  if (windowClosedPollingIntervalId === null) return;

  clearInterval(windowClosedPollingIntervalId);
  windowClosedPollingIntervalId = null;
};

const notifyConnectionClosed = (id: DebuggerId) => {
  callbacksList.forEach(({ onConnectionClosed }) =>
    onConnectionClosed({
      id,
      debuggerIds: getExistingDebuggerIds(),
    })
  );
};

/**
 * Listen to window closing so that we can notify the debuggers
 * when a preview window is closed.
 * Polling seems the only option to do so.
 */
const setupWindowClosedPolling = () => {
  if (windowClosedPollingIntervalId !== null) return;

  windowClosedPollingIntervalId = setInterval(() => {
    for (const id in existingPreviewWindows) {
      const previewWindow = existingPreviewWindows[id];
      if (previewWindow.closed) {
        console.info('A preview window was closed, with debugger id:', id);
        delete existingPreviewWindows[id];
        notifyConnectionClosed(id);
        if (!Object.keys(existingPreviewWindows).length) {
          stopWindowClosedPolling();
        }
      }
    }
  }, 1000);
};

let previewOrigin: string | null = null;

/**
 * A debugger server implemented using the ability to send/receive messages
 * from popup windows in the browser.
 */
class BrowserPreviewDebuggerServer {
  async startServer({ origin }: { origin?: string }) {
    if (debuggerServerState === 'started') return;
    debuggerServerState = 'started';

    previewOrigin = origin || null;

    window.addEventListener('message', (event) => {
      if (event.origin !== previewOrigin) return;

      const id = getDebuggerIdForPreviewWindow(event.source);
      if (id === null) {
        return; // Could not find the id of this preview window.
      }

      try {
        const parsedMessage = JSON.parse(event.data);
        const answerCallback = responseCallbacks.get(parsedMessage.messageId);
        if (answerCallback) {
          answerCallback(parsedMessage);
          responseCallbacks.delete(parsedMessage.messageId);
        }
        callbacksList.forEach(({ onHandleParsedMessage }) =>
          onHandleParsedMessage({ id, parsedMessage })
        );
      } catch (error) {
        console.error(
          'Error while parsing messages coming from a preview:',
          error
        );
      }
    });

    setupWindowClosedPolling();

    callbacksList.forEach(({ onServerStateChanged }) => onServerStateChanged());
  }
  sendMessage(id: DebuggerId, message: Record<string, unknown>) {
    const theWindow =
      id === 'gameplay-test-frame'
        ? gameplayTestFrameWindow
        : existingPreviewWindows[id];
    if (!theWindow) return;

    try {
      if (!previewOrigin) {
        throw new Error('Preview origin is not set.');
      }
      theWindow.postMessage(message, previewOrigin);
    } catch (error) {
      console.error(
        `Unable to send a message to the preview window with id "${id}":`,
        error
      );
    }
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
  getServerState(): 'started' | 'stopped' {
    return debuggerServerState;
  }
  getExistingDebuggerIds(): Array<DebuggerId> {
    return getExistingDebuggerIds();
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

  registerGameplayTestFrame(window: WindowProxy) {
    if (window === gameplayTestFrameWindow) return;

    console.info(
      'Registered the gameplay test frame window in the debugger server.'
    );
    gameplayTestFrameWindow = window;
    callbacksList.forEach(({ onConnectionOpened }) =>
      onConnectionOpened({
        id: 'gameplay-test-frame',
        debuggerIds: getExistingDebuggerIds(),
      })
    );
  }
  unregisterGameplayTestFrame(window: WindowProxy) {
    if (gameplayTestFrameWindow !== window) {
      if (!!gameplayTestFrameWindow) {
        console.warn(
          'The gameplay test frame window to unregister is not the same as the one registered. Ignoring the unregistration.'
        );
      }
      return;
    }

    console.info(
      'Unregistered the gameplay test frame window in the debugger server.'
    );
    gameplayTestFrameWindow = null;
    notifyConnectionClosed('gameplay-test-frame');
  }

  closeAllConnections() {
    console.info('Closing all connections to the debugger server.');
    Object.keys(existingPreviewWindows).forEach((id) => {
      const previewWindow = existingPreviewWindows[id];
      delete existingPreviewWindows[id];

      try {
        if (previewWindow && !previewWindow.closed) previewWindow.close();
      } catch (error) {
        console.info(
          'Unable to close a preview window - ignoring the error as the project is closing:',
          error
        );
      }

      notifyConnectionClosed(id);
    });

    stopWindowClosedPolling();

    if (gameplayTestFrameWindow) {
      gameplayTestFrameWindow = null;
      notifyConnectionClosed('gameplay-test-frame');
    }

    responseCallbacks.clear();
  }
}
export const browserPreviewDebuggerServer: PreviewDebuggerServer =
  new BrowserPreviewDebuggerServer();

export const registerNewPreviewWindow = (
  previewWindow: WindowProxy
): DebuggerId => {
  const existingId = getDebuggerIdForPreviewWindow(previewWindow);
  if (existingId) {
    console.warn(
      'A preview window was already registered. It has this id:',
      existingId
    );
    return existingId;
  }

  // Associate this window with a new debugger id.
  const id = 'preview-window-' + nextDebuggerId++;
  existingPreviewWindows[id] = previewWindow;

  setupWindowClosedPolling();

  // Notify the debuggers that a new preview was opened.
  callbacksList.forEach(({ onConnectionOpened }) =>
    onConnectionOpened({
      id,
      debuggerIds: getExistingDebuggerIds(),
    })
  );

  return id;
};

export const getExistingPreviewWindowForDebuggerId = (
  id: DebuggerId | null | undefined
): WindowProxy | null | undefined => {
  if (id == null) return null;

  return existingPreviewWindows[id] || null;
};
