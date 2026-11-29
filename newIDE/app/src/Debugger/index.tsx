import { Trans } from '@lingui/macro';

import * as React from 'react';
import Toolbar from './Toolbar';
import DebuggerContent from './DebuggerContent';
import DebuggerSelector from './DebuggerSelector';
import { Column } from '../UI/Grid';
import Text from '../UI/Text';
import PlaceholderLoader from '../UI/PlaceholderLoader';
import PlaceholderMessage from '../UI/PlaceholderMessage';
import Background from '../UI/Background';
import EmptyMessage from '../UI/EmptyMessage';
import {
  type PreviewDebuggerServer,
  type DebuggerId,
  type DebuggerStatus,
} from '../ExportAndShare/PreviewLauncher';
import { type Log, LogsManager } from './DebuggerConsole';
import { type GameData, isDebuggerJsonObject, isRecord } from './DebuggerTypes';

// Mirrors `gdjs.FrameMeasureOutput`: a plain tree (no back-references),
// as sent by the game's profiler.
export type ProfilerMeasuresSection = {
  time: number;
  subsections: {
    [key: string]: ProfilerMeasuresSection;
  };
};

export type ProfilerOutput = {
  framesAverageMeasures: ProfilerMeasuresSection;
  stats: {
    framesCount: number;
    // Optional: only sent by game engines recent enough to measure them,
    // and only meaningful for a game that renders in 3D.
    shaderProgramsCount?: number;
    shaderProgramCompilationsCount?: number;
    framesWithShaderCompilationCount?: number;
    averageDrawCallsCount?: number;
    averageTrianglesCount?: number;
    geometriesCount?: number;
    texturesCount?: number;
  };
};

/**
 * Returns true if a log is a warning or debug log from a library out of our control that we do not want to bother users with.
 * This is used in Debugger#_handleMessage below to filter out those kinds of messages.
 */
const isUnavoidableLibraryWarning = ({ group, message }: Log): boolean =>
  group === 'JavaScript' &&
  (message.includes('Electron Security Warning') ||
    message.includes('Warning: This is a browser-targeted Firebase bundle'));

// The gameplay test frame is only driven by the gameplay test runner: it's not
// a preview to inspect, and pausing or resuming it would interfere with the tests.
const isGameplayTestFrame = (id: DebuggerId): boolean =>
  id === 'gameplay-test-frame';

const getInspectableDebuggerIds = (
  debuggerIds: Array<DebuggerId>
): Array<DebuggerId> => debuggerIds.filter((id) => !isGameplayTestFrame(id));

const isProfilerMeasuresSection = (
  value: unknown
): value is ProfilerMeasuresSection =>
  isRecord(value) &&
  typeof value.time === 'number' &&
  isRecord(value.subsections) &&
  Object.values(value.subsections).every(isProfilerMeasuresSection);

const isProfilerOutput = (value: unknown): value is ProfilerOutput =>
  isRecord(value) &&
  isProfilerMeasuresSection(value.framesAverageMeasures) &&
  isRecord(value.stats) &&
  typeof value.stats.framesCount === 'number';

const isLog = (value: unknown): value is Log =>
  isRecord(value) &&
  typeof value.message === 'string' &&
  (value.type === 'info' ||
    value.type === 'warning' ||
    value.type === 'error') &&
  typeof value.group === 'string' &&
  (value.internal === undefined || typeof value.internal === 'boolean') &&
  typeof value.timestamp === 'number';

type Props = {
  project: gdProject;
  setToolbar: (node: React.ReactNode) => void;
  previewDebuggerServer: PreviewDebuggerServer;
};

type State = {
  debuggerServerState: 'started' | 'starting' | 'stopped';
  debuggerServerError: Error | null | undefined;
  debuggerIds: Array<DebuggerId>;
  unregisterDebuggerServerCallbacks: (() => void) | null | undefined;
  debuggerGameData: {
    [key in DebuggerId]: GameData;
  };
  profilerOutputs: {
    [key in DebuggerId]: ProfilerOutput;
  };
  profilingInProgress: {
    [key in DebuggerId]: boolean;
  };
  debuggerStatus: {
    [key in DebuggerId]: DebuggerStatus;
  };
  selectedId: DebuggerId;
  logs: {
    [key in DebuggerId]: Array<Log>;
  };
};

/**
 * Start the debugger server, listen to commands received and issue commands to it.
 */
export default class Debugger extends React.Component<Props, State> {
  state: State = {
    debuggerServerState: this.props.previewDebuggerServer.getServerState(),
    debuggerServerError: null,
    debuggerIds: getInspectableDebuggerIds(
      this.props.previewDebuggerServer.getExistingDebuggerIds()
    ),
    unregisterDebuggerServerCallbacks: null,
    debuggerGameData: {},
    profilerOutputs: {},
    profilingInProgress: {},
    debuggerStatus: {},
    selectedId: '0',
    logs: {},
  };

  _debuggerContents: {
    [key in DebuggerId]: DebuggerContent | null | undefined;
  } = {};
  _debuggerLogs: Map<DebuggerId, LogsManager> = new Map();

  updateToolbar = () => {
    const { selectedId, debuggerStatus } = this.state;

    const selectedDebuggerContents =
      this._debuggerContents[this.state.selectedId];

    const isSelectedDebuggerPaused = debuggerStatus[selectedId]
      ? debuggerStatus[selectedId].isPaused
      : false;

    this.props.setToolbar(
      <Toolbar
        onPlay={() => this._play(this.state.selectedId)}
        onPause={() => this._pause(this.state.selectedId)}
        canPlay={this._hasSelectedDebugger() && isSelectedDebuggerPaused}
        canPause={this._hasSelectedDebugger() && !isSelectedDebuggerPaused}
        canOpenProfiler={this._hasSelectedDebugger()}
        isProfilerShown={
          !!selectedDebuggerContents &&
          selectedDebuggerContents.isProfilerShown()
        }
        onToggleProfiler={() => {
          const selectedDebuggerContent =
            this._debuggerContents[this.state.selectedId];
          if (selectedDebuggerContent) selectedDebuggerContent.toggleProfiler();
        }}
        canOpenConsole={this._hasSelectedDebugger()}
        isConsoleShown={
          !!selectedDebuggerContents &&
          selectedDebuggerContents.isConsoleShown()
        }
        onToggleConsole={() => {
          const selectedDebuggerContent =
            this._debuggerContents[this.state.selectedId];
          if (selectedDebuggerContent) selectedDebuggerContent.toggleConsole();
        }}
      />
    );
  };

  componentDidMount() {
    this._registerServerCallbacks();
  }

  componentWillUnmount() {
    if (this.state.unregisterDebuggerServerCallbacks) {
      this.state.unregisterDebuggerServerCallbacks();
    }
  }

  _getLogsManager(id: DebuggerId): LogsManager {
    let result = this._debuggerLogs.get(id);
    if (!result) {
      result = new LogsManager();
      this._debuggerLogs.set(id, result);
    }
    return result;
  }

  _registerServerCallbacks = () => {
    const { previewDebuggerServer } = this.props;
    const { unregisterDebuggerServerCallbacks } = this.state;
    if (
      unregisterDebuggerServerCallbacks &&
      previewDebuggerServer.getServerState() === 'started'
    )
      return; // Server already started and callbacks registered

    if (unregisterDebuggerServerCallbacks) unregisterDebuggerServerCallbacks(); // Unregister old callbacks, if any

    // Register new callbacks
    const unregisterCallbacks = previewDebuggerServer.registerCallbacks({
      onErrorReceived: (err) => {
        this.setState(
          {
            debuggerServerError: err,
          },
          () => this.updateToolbar()
        );
      },
      onConnectionClosed: ({ id, debuggerIds: allDebuggerIds }) => {
        if (isGameplayTestFrame(id)) return;

        const debuggerIds = getInspectableDebuggerIds(allDebuggerIds);
        this._debuggerLogs.delete(id);
        this.setState(
          ({
            selectedId,
            debuggerGameData,
            profilerOutputs,
            profilingInProgress,
            debuggerStatus,
          }) => {
            // Remove any data bound to the instance that might have been stored.
            // Otherwise this would be a memory leak.
            if (debuggerGameData[id]) delete debuggerGameData[id];
            if (profilerOutputs[id]) delete profilerOutputs[id];
            if (profilingInProgress[id]) delete profilingInProgress[id];
            if (debuggerStatus[id]) delete debuggerStatus[id];

            return {
              debuggerIds,
              selectedId:
                selectedId !== id
                  ? selectedId
                  : debuggerIds.length
                    ? debuggerIds[debuggerIds.length - 1]
                    : selectedId,
              debuggerGameData,
              profilerOutputs,
              profilingInProgress,
              debuggerStatus,
            };
          },
          () => this.updateToolbar()
        );
      },
      onConnectionOpened: ({ id, debuggerIds }) => {
        if (isGameplayTestFrame(id)) return;

        this.setState(
          {
            debuggerIds: getInspectableDebuggerIds(debuggerIds),
            selectedId: id,
          },
          () => this.updateToolbar()
        );
      },
      onConnectionErrored: ({ id, errorMessage }) => {
        this._getLogsManager(id).addLog({
          type: 'error',
          timestamp: performance.now(),
          group: 'Debugger connection',
          message: 'The debugger connection errored: ' + errorMessage,
        });
      },
      onServerStateChanged: () => {
        this.setState(
          {
            debuggerServerState: previewDebuggerServer.getServerState(),
          },
          () => this.updateToolbar()
        );
      },
      onHandleParsedMessage: ({ id, parsedMessage }) => {
        if (isGameplayTestFrame(id)) return;

        this._handleMessage(id, parsedMessage);
      },
    });
    this.setState({
      unregisterDebuggerServerCallbacks: unregisterCallbacks,
    });

    // Fetch the status of each debugger client.
    getInspectableDebuggerIds(
      previewDebuggerServer.getExistingDebuggerIds()
    ).forEach((debuggerId) => {
      previewDebuggerServer.sendMessage(debuggerId, { command: 'getStatus' });
    });
  };

  _handleMessage = (id: DebuggerId, data: Record<string, unknown>) => {
    if (data.command === 'dump') {
      if (isDebuggerJsonObject(data.payload) || data.payload === null) {
        const gameData = data.payload;
        this.setState((state) => ({
          debuggerGameData: {
            ...state.debuggerGameData,
            [id]: gameData,
          },
        }));
      }
    } else if (data.command === 'status') {
      if (isRecord(data.payload)) {
        const status: DebuggerStatus = {
          isPaused: !!data.payload.isPaused,
          isInGameEdition: !!data.payload.isInGameEdition,
          sceneName:
            typeof data.payload.sceneName === 'string'
              ? data.payload.sceneName
              : null,
        };
        this.setState(
          (state) => ({
            debuggerStatus: {
              ...state.debuggerStatus,
              [id]: status,
            },
          }),
          () => this.updateToolbar()
        );
      }
    } else if (data.command === 'profiler.output') {
      if (isProfilerOutput(data.payload)) {
        const profilerOutput = data.payload;
        this.setState((state) => ({
          profilerOutputs: {
            ...state.profilerOutputs,
            [id]: profilerOutput,
          },
        }));
      }
    } else if (data.command === 'profiler.started') {
      this.setState((state) => ({
        profilingInProgress: { ...state.profilingInProgress, [id]: true },
      }));
    } else if (data.command === 'profiler.stopped') {
      this.setState((state) => ({
        profilingInProgress: { ...state.profilingInProgress, [id]: false },
      }));
    } else if (data.command === 'hotReloader.logs') {
      // Nothing to do.
    } else if (data.command === 'updateInstances') {
      // Nothing to do.
    } else if (data.command === 'console.log') {
      if (isLog(data.payload)) {
        // Filter out unavoidable warnings that do not concern non-engine devs.
        if (isUnavoidableLibraryWarning(data.payload)) return;
        this._getLogsManager(id).addLog(data.payload);
      }
    } else {
      console.warn(
        'Unknown command received from debugger client:',
        data.command
      );
    }
  };

  _play = (id: DebuggerId) => {
    const { previewDebuggerServer } = this.props;
    previewDebuggerServer.sendMessage(id, { command: 'play' });

    // Pause status is transmitted by the game (using `status`).
  };

  _pause = (id: DebuggerId) => {
    const { previewDebuggerServer } = this.props;
    previewDebuggerServer.sendMessage(id, { command: 'pause' });

    // Pause status is transmitted by the game (using `status`).
  };

  _refresh = (id: DebuggerId) => {
    const { previewDebuggerServer } = this.props;
    previewDebuggerServer.sendMessage(id, { command: 'refresh' });
  };

  _edit = (id: DebuggerId, path: Array<string>, newValue: unknown): boolean => {
    const { previewDebuggerServer } = this.props;
    previewDebuggerServer.sendMessage(id, {
      command: 'set',
      path,
      newValue,
    });

    setTimeout(() => this._refresh(id), 100);
    return true;
  };

  _call = (
    id: DebuggerId,
    path: Array<string>,
    args: Array<unknown>
  ): boolean => {
    const { previewDebuggerServer } = this.props;
    previewDebuggerServer.sendMessage(id, {
      command: 'call',
      path,
      args,
    });

    setTimeout(() => this._refresh(id), 100);
    return true;
  };

  _startProfiler = (id: DebuggerId) => {
    const { previewDebuggerServer } = this.props;
    previewDebuggerServer.sendMessage(id, { command: 'profiler.start' });
  };

  _stopProfiler = (id: DebuggerId) => {
    const { previewDebuggerServer } = this.props;
    previewDebuggerServer.sendMessage(id, { command: 'profiler.stop' });
  };

  _hasSelectedDebugger = (): boolean => {
    const { selectedId, debuggerIds } = this.state;
    if (debuggerIds.indexOf(selectedId) === -1) return false;

    const debuggerStatus = this.state.debuggerStatus[selectedId];
    if (debuggerStatus && debuggerStatus.isInGameEdition) return false;

    return true;
  };

  render(): React.ReactNode {
    const {
      debuggerServerError,
      debuggerServerState,
      selectedId,
      debuggerStatus,
      debuggerGameData,
      profilerOutputs,
      profilingInProgress,
    } = this.state;

    if (debuggerServerState === 'stopped' && debuggerServerError) {
      return (
        <Background>
          <PlaceholderMessage>
            <Text>
              <Trans>
                Unable to start the debugger server! Make sure that you are
                authorized to run servers on this computer.
              </Trans>
            </Text>
          </PlaceholderMessage>
        </Background>
      );
    }

    if (debuggerServerState === 'starting') {
      return (
        <Background>
          <PlaceholderMessage>
            <PlaceholderLoader />
            <Text>
              <Trans>Debugger is starting...</Trans>
            </Text>
          </PlaceholderMessage>
        </Background>
      );
    }

    // The debugger server is only started when a preview is launched, so a
    // stopped server is displayed like a started one without any preview
    // running (it will be started as soon as a preview is launched).
    return (
      <Background>
        <Column expand noMargin>
          <DebuggerSelector
            selectedId={selectedId}
            debuggerStatus={debuggerStatus}
            onChooseDebugger={(id) =>
              this.setState(
                {
                  selectedId: id,
                },
                () => this.updateToolbar()
              )
            }
          />
          {this._hasSelectedDebugger() ? (
            <DebuggerContent
              ref={(debuggerContent) =>
                (this._debuggerContents[selectedId] = debuggerContent)
              }
              gameData={debuggerGameData[selectedId]}
              onPlay={() => this._play(selectedId)}
              onPause={() => this._pause(selectedId)}
              onRefresh={() => this._refresh(selectedId)}
              onEdit={(path, args) => this._edit(selectedId, path, args)}
              onCall={(path, args) => this._call(selectedId, path, args)}
              onStartProfiler={() => this._startProfiler(selectedId)}
              onStopProfiler={() => this._stopProfiler(selectedId)}
              profilerOutput={profilerOutputs[selectedId]}
              profilingInProgress={profilingInProgress[selectedId]}
              logsManager={this._getLogsManager(selectedId)}
              onOpenedEditorsChanged={this.updateToolbar}
            />
          ) : (
            <EmptyMessage>
              <Trans>
                Run a preview and you will be able to inspect it with the
                debugger.
              </Trans>
            </EmptyMessage>
          )}
        </Column>
      </Background>
    );
  }
}
