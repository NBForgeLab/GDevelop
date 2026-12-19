namespace gdjs {
  const logger = new gdjs.Logger('Debugger client');

  /** The only debugger commands processed while a gameplay test is running:
   * read-only inspection and the gameplay test commands themselves. Every
   * other command is ignored (fail closed: a command added later cannot
   * accidentally mutate the game state or stepping the harness owns). */
  const DEBUGGER_COMMANDS_ALLOWED_DURING_GAMEPLAY_TESTS = new Set([
    'refresh',
    'getStatus',
    'profiler.start',
    'profiler.stop',
    'gameplayTest.run',
    'gameplayTest.stop',
  ]);

  /**
   * The identifier of the frame "load" the game is running in, as put in the URL by
   * the editor. Sent along the status so that the editor can tell a status coming from
   * the load it is waiting for from a leftover one sent by a previous load.
   */
  const getGameFrameLoadId = (): string | null => {
    try {
      return new URLSearchParams(window.location.search).get('gameFrameLoadId');
    } catch (error) {
      return null;
    }
  };

  const originalConsole = {
    log: console.log,
    info: console.info,
    debug: console.debug,
    warn: console.warn,
    error: console.error,
  };

  // Debugger paths are supplied at runtime and may refer to properties on any
  // object reachable from the game, including extension-defined properties.
  type DebuggerPathTarget = Record<string, unknown>;
  type DebuggerPathMethod = {
    apply(receiver: DebuggerPathTarget, args: unknown[]): unknown;
  };

  /**
   * A function used to replace circular references with a new value.
   * @param key - The key corresponding to the value.
   * @param value - The value.
   * @returns The new value.
   */
  type DebuggerClientCycleReplacer = (
    this: unknown,
    key: string,
    value: unknown
  ) => unknown;

  /**
   * Generates a JSON serializer that prevent circular references and stop if maxDepth is reached.
   * @param [replacer] - A function called for each property on the object or array being stringified, with the property key and its value, and that returns the new value. If not specified, values are not altered.
   * @param [cycleReplacer] - Function used to replace circular references with a new value.
   * @param [maxDepth] - The maximum depth, after which values are replaced by a string ("[Max depth reached]"). If not specified, there is no maximum depth.
   */
  const depthLimitedSerializer = (
    replacer?: DebuggerClientCycleReplacer,
    cycleReplacer?: DebuggerClientCycleReplacer,
    maxDepth?: number
  ): DebuggerClientCycleReplacer => {
    // The chain of objects currently being serialized, from the root
    // to the object holding the current property, and the property keys
    // used to reach each of them.
    const stack: Array<unknown> = [],
      keys: Array<string> = [];
    const effectiveCycleReplacer: DebuggerClientCycleReplacer =
      cycleReplacer === undefined || cycleReplacer === null
        ? function (_key, value) {
            if (stack[0] === value) {
              return '[Circular ~]';
            }
            return (
              '[Circular ~.' +
              keys.slice(0, stack.indexOf(value)).join('.') +
              ']'
            );
          }
        : cycleReplacer;

    // `this` is the object holding the property being serialized.
    return function (this: unknown, key: string, value: unknown): unknown {
      if (stack.length === 0) {
        // First call: the root object itself.
        stack.push(value);
        return replacer == null ? value : replacer.call(this, key, value);
      }

      const holderPosition = stack.indexOf(this);
      const isHolderAlreadyInStack = holderPosition !== -1;
      if (isHolderAlreadyInStack) {
        // Back to an object already seen: drop everything deeper than it.
        stack.splice(holderPosition + 1);
        keys.splice(holderPosition, Infinity, key);
      } else {
        // Entered a new nested object.
        stack.push(this);
        keys.push(key);
      }

      const depth = isHolderAlreadyInStack ? holderPosition : stack.length - 1;
      if (maxDepth != null && depth > maxDepth) {
        return '[Max depth reached]';
      }

      const isCircularReference = stack.indexOf(value) !== -1;
      if (isCircularReference) {
        value = effectiveCycleReplacer.call(this, key, value);
      }
      return replacer == null ? value : replacer.call(this, key, value);
    };
  };

  /**
   * This is an alternative to JSON.stringify that ensure that circular references
   * are replaced by a placeholder.
   *
   * @param obj - The object to serialize.
   * @param [replacer] - A function called for each property on the object or array being stringified, with the property key and its value, and that returns the new value. If not specified, values are not altered.
   * @param [maxDepth] - The maximum depth, after which values are replaced by a string ("[Max depth reached]"). If not specified, there is no maximum depth.
   * @param [spaces] - The number of spaces for indentation.
   * @param [cycleReplacer] - Function used to replace circular references with a new value.
   */
  export const circularSafeStringify = (
    obj: unknown,
    replacer?: DebuggerClientCycleReplacer,
    maxDepth?: number,
    spaces?: number,
    cycleReplacer?: DebuggerClientCycleReplacer
  ): string => {
    return JSON.stringify(
      obj,
      depthLimitedSerializer(replacer, cycleReplacer, maxDepth),
      spaces
    );
  };

  type DebuggerCommand =
    | { command: 'play' }
    | { command: 'pause' }
    | { command: 'refresh' }
    | { command: 'getStatus' }
    | { command: 'set'; path: string[]; newValue: unknown }
    | { command: 'call'; path: string[]; args: unknown[] }
    | { command: 'profiler.start' }
    | { command: 'profiler.stop' }
    | {
        command: 'hotReload';
        payload: {
          projectData: ProjectData;
          runtimeGameOptions: RuntimeGameOptions;
        };
      }
    | {
        command: 'gameplayTest.run';
        messageId: number;
        payload: gdjs.gameplayTests.GameplayTestRunPayload;
      }
    | { command: 'gameplayTest.stop' }
    | { command: 'hardReload' };

  /** Replacer function for JSON.stringify to convert Error objects into plain objects that can be logged. */
  const errorReplacer = (_: string, value: unknown) => {
    if (value instanceof Error) {
      // See https://stackoverflow.com/questions/18391212/is-it-not-possible-to-stringify-an-error-using-json-stringify
      const error = value as Error & Record<string, unknown>;
      const errorObject: Record<string, unknown> = {};
      Object.getOwnPropertyNames(value).forEach((prop) => {
        errorObject[prop] = error[prop];
      });

      return errorObject;
    }
    // Return the value unchanged if it's not an Error object.
    return value;
  };

  const buildGameCrashReport = (
    exception: Error,
    runtimeGame: gdjs.RuntimeGame
  ) => {
    const currentScene = runtimeGame.getSceneStack().getCurrentScene();
    const sceneNames = runtimeGame.getSceneStack().getAllSceneNames();
    return {
      type: 'javascript-uncaught-exception',
      exception,
      platformInfo: runtimeGame.getPlatformInfo(),
      playerId: runtimeGame.getPlayerId(),
      sessionId: runtimeGame.getSessionId(),
      isPreview: runtimeGame.isPreview(),
      gdevelop: {
        previewContext: runtimeGame.getAdditionalOptions().previewContext,
        isNativeMobileApp: runtimeGame.getAdditionalOptions().nativeMobileApp,
        versionWithHash:
          runtimeGame.getAdditionalOptions().gdevelopVersionWithHash,
        environment: runtimeGame.getAdditionalOptions().environment,
      },
      game: {
        gameId: gdjs.projectData.properties.projectUuid,
        name: runtimeGame.getGameData().properties.name || '',
        packageName: runtimeGame.getGameData().properties.packageName || '',
        version: runtimeGame.getGameData().properties.version || '',
        location: window.location.href,
        projectTemplateSlug:
          runtimeGame.getAdditionalOptions().projectTemplateSlug,
      },
      gameState: {
        sceneNames,
        isWebGLSupported: runtimeGame.getRenderer().isWebGLSupported(),
        hasPixiRenderer: !!runtimeGame.getRenderer().getPIXIRenderer(),
        resourcesTotalCount:
          runtimeGame.getGameData().resources.resources.length,
        antialiasingMode: runtimeGame.getAntialiasingMode(),
        isAntialisingEnabledOnMobile:
          runtimeGame.isAntialisingEnabledOnMobile(),
        scriptFiles: runtimeGame.getAdditionalOptions().scriptFiles,
        currentSceneTimeFromStart: currentScene
          ? currentScene.getTimeManager().getTimeFromStart()
          : null,
        gdjsKeys: Object.keys(gdjs).slice(0, 1000),
      },
    };
  };

  /**
   * The base class describing a debugger client, that can be used to inspect
   * a runtime game (dump its state) or alter it.
   * @category Debugging > Debugger Client
   */
  export abstract class AbstractDebuggerClient {
    _runtimegame: gdjs.RuntimeGame;
    _hotReloader: gdjs.HotReloader;
    _originalConsole = originalConsole;
    _inGameDebugger: gdjs.InGameDebugger;

    _hasLoggedUncaughtException = false;
    constructor(runtimeGame: RuntimeGame) {
      this._runtimegame = runtimeGame;
      this._hotReloader = new gdjs.HotReloader(runtimeGame);
      this._inGameDebugger = new gdjs.InGameDebugger(runtimeGame);

      const redirectJsLog = (
        type: 'info' | 'warning' | 'error',
        ...messages: unknown[]
      ) => {
        this.log(
          'JavaScript',
          messages.reduce<string>(
            (accumulator, value) => accumulator + String(value),
            ''
          ),
          type,
          false
        );
      };

      // Hook the console logging functions to log to the Debugger as well
      console.log = (...messages: unknown[]) => {
        originalConsole.log(...messages);
        redirectJsLog('info', ...messages);
      };

      console.debug = (...messages: unknown[]) => {
        originalConsole.debug(...messages);
        redirectJsLog('info', ...messages);
      };

      console.info = (...messages: unknown[]) => {
        originalConsole.info(...messages);
        redirectJsLog('info', ...messages);
      };

      console.warn = (...messages: unknown[]) => {
        originalConsole.warn(...messages);
        redirectJsLog('warning', ...messages);
      };

      console.error = (...messages: unknown[]) => {
        originalConsole.error(...messages);
        redirectJsLog('error', ...messages);
      };

      // Overwrite the default GDJS log outputs so that they
      // both go to the console (or wherever they were configured to go)
      // and sent to the remote debugger.
      const existingLoggerOutput = gdjs.Logger.getLoggerOutput();
      gdjs.Logger.setLoggerOutput({
        log: (
          group: string,
          message: string,
          type: 'info' | 'warning' | 'error' = 'info',
          internal = true
        ) => {
          existingLoggerOutput.log(group, message, type, internal);
          this.log(group, message, type, internal);
        },
      });
    }

    /**
     * Should be called by derived class to handle a command
     * received from the debugger server.
     *
     * @param rawData An object containing the command to do.
     */
    protected handleCommand(rawData: unknown) {
      const that = this;
      const runtimeGame = this._runtimegame;
      if (
        !rawData ||
        typeof rawData !== 'object' ||
        !('command' in rawData) ||
        typeof (rawData as { command?: unknown }).command !== 'string' ||
        !(rawData as { command: string }).command
      ) {
        // Not a command that's meant to be handled by the debugger, return silently to
        // avoid polluting the console.
        return;
      }
      const commandName = (rawData as { command: string }).command;
      const data = rawData as DebuggerCommand;

      // While a gameplay test runs, the harness owns the game stepping and
      // state: only read-only and gameplay test commands are processed (an
      // unpause would make the main loop step in parallel, a hot-reload
      // would reset instances mid-test).
      if (
        gdjs.gameplayTests &&
        gdjs.gameplayTests.isGameplayTestRunning() &&
        !DEBUGGER_COMMANDS_ALLOWED_DURING_GAMEPLAY_TESTS.has(commandName)
      ) {
        logger.warn(
          `Ignored debugger command "${commandName}" while a gameplay test is running.`
        );
        this._sendMessage(
          circularSafeStringify({
            command: 'commandIgnored',
            payload: {
              ignoredCommand: commandName,
              reason: 'gameplay-test-running',
            },
          })
        );
        return;
      }

      try {
        if (data.command === 'play') {
          runtimeGame.pause(false);
        } else if (data.command === 'pause') {
          runtimeGame.pause(true);
          that.sendRuntimeGameDump();
        } else if (data.command === 'refresh') {
          that.sendRuntimeGameDump();
        } else if (data.command === 'getStatus') {
          that.sendRuntimeGameStatus();
        } else if (data.command === 'set') {
          that.set(data.path, data.newValue);
        } else if (data.command === 'call') {
          that.call(data.path, data.args);
        } else if (data.command === 'profiler.start') {
          runtimeGame.startCurrentSceneProfiler(function (stoppedProfiler) {
            that.sendProfilerOutput(
              stoppedProfiler.getFramesAverageMeasures(),
              stoppedProfiler.getStats()
            );
            that.sendProfilerStopped();
          });
          that.sendProfilerStarted();
        } else if (data.command === 'profiler.stop') {
          runtimeGame.stopCurrentSceneProfiler();
        } else if (data.command === 'hotReload') {
          const runtimeGameOptions: RuntimeGameOptions =
            data.payload.runtimeGameOptions;
          this._hasLoggedUncaughtException = false;
          that._hotReloader
            .hotReload({
              projectData: data.payload.projectData,
              runtimeGameOptions,
            })
            .then((logs) => {
              that.sendHotReloaderLogs(logs);
            });
        } else if (data.command === 'gameplayTest.run') {
          if (gdjs.gameplayTests) {
            gdjs.gameplayTests
              .runGameplayTest(runtimeGame, data.payload, (progress) => {
                that.sendGameplayTestProgress(data.messageId, progress);
              })
              .then((result) => {
                that.sendGameplayTestResult(data.messageId, result);
              })
              .catch((error) => {
                // `runGameplayTest` is not supposed to throw - this is a
                // safety net so the editor always gets an answer.
                that.sendGameplayTestResult(data.messageId, {
                  testName: (data.payload && data.payload.testName) || '',
                  status: 'error',
                  errors: ['Unexpected error while running the test: ' + error],
                });
              });
          } else {
            this.sendGameplayTestResult(data.messageId, {
              testName: (data.payload && data.payload.testName) || '',
              status: 'error',
              errors: [
                'Gameplay tests are not included in this preview - relaunch the preview from the editor.',
              ],
            });
          }
        } else if (data.command === 'gameplayTest.stop') {
          if (gdjs.gameplayTests) {
            gdjs.gameplayTests.stopCurrentGameplayTest();
          }
        } else if (data.command === 'hardReload') {
          // This usually means that the preview was modified so much that an entire reload
          // is needed, or that the runtime itself could have been modified.
          this.launchHardReload();
        } else {
          logger.info(
            'Unknown command "' + commandName + '" received by the debugger.'
          );
        }
      } catch (error) {
        this.onUncaughtException(error as Error);
      }
    }

    /**
     * Should be re-implemented by derived class to send a stringified message object
     * to the debugger server.
     * @param message
     */
    protected abstract _sendMessage(message: string): void;

    static isErrorComingFromJavaScriptCode(exception: Error | null): boolean {
      if (!exception || !exception.stack) return false;

      return exception.stack.includes('GDJSInlineCode');
    }

    async _reportCrash(exception: Error) {
      const gameCrashReport = buildGameCrashReport(
        exception,
        this._runtimegame
      );

      // Let a debugger server know about the crash.
      this._sendMessage(
        circularSafeStringify(
          {
            command: 'game.crashed',
            payload: gameCrashReport,
          },
          errorReplacer
        )
      );

      // Send the report to the APIs, if allowed.
      if (
        !this._runtimegame.getAdditionalOptions().crashReportUploadLevel ||
        this._runtimegame.getAdditionalOptions().crashReportUploadLevel ===
          'none' ||
        (this._runtimegame.getAdditionalOptions().crashReportUploadLevel ===
          'exclude-javascript-code-events' &&
          AbstractDebuggerClient.isErrorComingFromJavaScriptCode(exception))
      ) {
        return;
      }

      const rootApi = this._runtimegame.isUsingGDevelopDevelopmentEnvironment()
        ? 'https://api-dev.gdevelop.io'
        : 'https://api.gdevelop.io';
      const baseUrl = `${rootApi}/analytics`;

      try {
        await fetch(`${baseUrl}/game-crash-report`, {
          body: circularSafeStringify(gameCrashReport, errorReplacer),
          method: 'POST',
        });
      } catch (error) {
        logger.error('Error while sending the crash report:', error);
      }
    }

    onUncaughtException(exception: Error): void {
      logger.error('Uncaught exception: ', exception, exception.stack);

      this._inGameDebugger.setUncaughtException(exception);

      if (!this._hasLoggedUncaughtException) {
        // Only log an uncaught exception once, to avoid spamming the debugger server
        // in case of an exception at each frame.
        this._hasLoggedUncaughtException = true;

        this._reportCrash(exception);
      }
    }

    /**
     * Send a message (a log) to debugger server.
     */
    log(
      group: string,
      message: string,
      type: 'info' | 'warning' | 'error',
      internal: boolean
    ) {
      this._sendMessage(
        JSON.stringify({
          command: 'console.log',
          payload: {
            message,
            type,
            group,
            internal,
            timestamp: performance.now(),
          },
        })
      );
    }

    /**
     * Update a value, specified by a path starting from the {@link RuntimeGame} instance.
     * @param path - The path to the variable, starting from {@link RuntimeGame}.
     * @param newValue - The new value.
     * @return Was the operation successful?
     */
    set(path: string[], newValue: unknown): boolean {
      if (!path || !path.length) {
        logger.warn('No path specified, set operation from debugger aborted');
        return false;
      }
      let object = this._runtimegame as unknown as DebuggerPathTarget;
      let currentIndex = 0;
      while (currentIndex < path.length - 1) {
        const key = path[currentIndex];
        if (!object || !object[key]) {
          logger.error('Incorrect path specified. No ' + key + ' in ', object);
          return false;
        }
        object = object[key] as DebuggerPathTarget;
        currentIndex++;
      }

      // Ensure the newValue is properly typed to avoid breaking anything in
      // the game engine.
      const currentValue = object[path[currentIndex]];
      if (typeof currentValue === 'number') {
        newValue = parseFloat(String(newValue));
      } else {
        if (typeof currentValue === 'string') {
          newValue = '' + newValue;
        }
      }
      logger.log('Updating', path, 'to', newValue);
      object[path[currentIndex]] = newValue;
      return true;
    }

    /**
     * Call a method, specified by a path starting from the {@link RuntimeGame} instance.
     * @param path - The path to the method, starting from {@link RuntimeGame}.
     * @param args - The arguments to pass the method.
     * @return Was the operation successful?
     */
    call(path: string[], args: unknown[]): boolean {
      if (!path || !path.length) {
        logger.warn('No path specified, call operation from debugger aborted');
        return false;
      }
      let object = this._runtimegame as unknown as DebuggerPathTarget;
      let currentIndex = 0;
      while (currentIndex < path.length - 1) {
        const key = path[currentIndex];
        if (!object || !object[key]) {
          logger.error('Incorrect path specified. No ' + key + ' in ', object);
          return false;
        }
        object = object[key] as DebuggerPathTarget;
        currentIndex++;
      }
      if (!object[path[currentIndex]]) {
        logger.error('Unable to call', path);
        return false;
      }
      logger.log('Calling', path, 'with', args);
      (object[path[currentIndex]] as DebuggerPathMethod).apply(object, args);
      return true;
    }

    sendRuntimeGameStatus(): void {
      // The status is also sent as soon as the debugger client is connected, at which
      // point the game is still being constructed and has no scene stack yet.
      const sceneStack = this._runtimegame.getSceneStack();
      const currentScene = sceneStack ? sceneStack.getCurrentScene() : null;
      const gameRenderer = this._runtimegame.getRenderer();
      this._sendMessage(
        circularSafeStringify({
          command: 'status',
          payload: {
            isPaused: this._runtimegame.isPaused(),
            sceneName: currentScene ? currentScene.getName() : null,
            activeSceneCameraId: currentScene?.getActiveSceneCameraId() || null,
            gameFrameLoadId: getGameFrameLoadId(),
            // Unknown (null) until the renderer is initialized.
            is3DRenderingAvailable: gameRenderer.getPIXIRenderer()
              ? typeof PIXI3D !== 'undefined' &&
                gameRenderer.getPIXIRenderer()?.type === PIXI.RendererType.WEBGL
              : null,
          },
        })
      );
    }

    /**
     * Dump all the relevant data from the {@link RuntimeGame} instance and send it to the server.
     */
    sendRuntimeGameDump(): void {
      const that = this;
      const message = { command: 'dump', payload: this._runtimegame };
      const serializationStartTime = Date.now();

      // Stringify the message, excluding some known data that are big and/or not
      // useful for the debugger.
      const excludedValues: Array<unknown> = [that._runtimegame.getGameData()];
      const excludedKeys = [
        // Exclude reference to the debugger
        '_debuggerClient',
        // Exclude some RuntimeScene fields:
        '_allInstancesList',
        // Exclude circular references to parent runtimeGame or runtimeScene:
        '_runtimeGame',
        '_runtimeScene',
        // Exclude some runtimeObject duplicated data:
        '_behaviorsTable',
        // Exclude some objects data:
        '_animations',
        '_animationFrame',
        // Exclude linked objects to avoid too much repetitions:
        'linkedObjectsManager',
        // Could be improved by using private fields and excluding these (_)
        // Exclude some behaviors data:
        '_platformRBush',
        // PlatformBehavior
        'HSHG',
        // Pathfinding
        '_obstaclesHSHG',
        // Pathfinding
        'owner',
        // Avoid circular reference from behavior to parent runtimeObject
        // Exclude rendering related objects:
        '_renderer',
        '_gameRenderer',
        '_imageManager',
        '_rendererEffects',
        // Exclude PIXI textures:
        'baseTexture',
        '_baseTexture',
        '_invalidTexture',
      ];
      const stringifiedMessage = circularSafeStringify(
        message,
        function (key, value) {
          if (
            excludedValues.indexOf(value) !== -1 ||
            excludedKeys.indexOf(key) !== -1
          ) {
            return '[Removed from the debugger]';
          }
          // Typed arrays (heightmaps, geometry buffers...) can have millions of entries.
          if (ArrayBuffer.isView(value)) {
            return '[' + value.constructor.name + ' removed from the debugger]';
          }
          // @pixi/3d objects contain GPU handles, scene graphs, and large buffers.
          const originalValue =
            this && typeof this === 'object'
              ? (this as Record<string, unknown>)[key]
              : undefined;
          if (
            typeof PIXI3D !== 'undefined' &&
            originalValue &&
            typeof originalValue === 'object' &&
            (originalValue instanceof PIXI3D.Container3D ||
              originalValue instanceof PIXI3D.Geometry3D ||
              originalValue instanceof PIXI3D.View3D ||
              originalValue instanceof PIXI3D.BaseMaterial3D ||
              originalValue instanceof PIXI3D.Scene3DSource)
          ) {
            return '[Pixi3D object removed from the debugger]';
          }
          return value;
        },
        /* Limit maximum depth to prevent any crashes */
        22
      );
      const serializationDuration = Date.now() - serializationStartTime;
      logger.log(
        'RuntimeGame serialization took ' + serializationDuration + 'ms'
      );
      if (serializationDuration > 500) {
        logger.warn(
          'Serialization took a long time: please check if there is a need to remove some objects from serialization'
        );
      }
      this._sendMessage(stringifiedMessage);
    }

    /**
     * Send logs from the hot reloader to the server.
     * @param logs The hot reloader logs.
     */
    sendHotReloaderLogs(logs: HotReloaderLog[]): void {
      this._sendMessage(
        circularSafeStringify({
          command: 'hotReloader.logs',
          payload: {
            logs,
          },
        })
      );
    }

    /**
     * Callback called when profiling is starting.
     */
    sendProfilerStarted(): void {
      this._sendMessage(
        circularSafeStringify({
          command: 'profiler.started',
          payload: null,
        })
      );
    }

    /**
     * Callback called when profiling is ending.
     */
    sendProfilerStopped(): void {
      this._sendMessage(
        circularSafeStringify({
          command: 'profiler.stopped',
          payload: null,
        })
      );
    }

    sendGameplayTestProgress(
      messageId: number,
      progress: gdjs.gameplayTests.GameplayTestProgress
    ): void {
      this._sendMessage(
        circularSafeStringify({
          command: 'gameplayTest.progress',
          messageId,
          payload: progress,
        })
      );
    }

    /**
     * Send the result of a gameplay test run.
     */
    sendGameplayTestResult(messageId: number, result: Object): void {
      this._sendMessage(
        circularSafeStringify({
          command: 'gameplayTest.result',
          messageId,
          payload: result,
        })
      );
    }

    /**
     * Send profiling results.
     * @param framesAverageMeasures The measures made for each frames.
     * @param stats Other measures done during the profiler run.
     */
    sendProfilerOutput(
      framesAverageMeasures: FrameMeasureOutput,
      stats: ProfilerStats
    ): void {
      this._sendMessage(
        circularSafeStringify({
          command: 'profiler.output',
          payload: {
            framesAverageMeasures: framesAverageMeasures,
            stats: stats,
          },
        })
      );
    }

    launchHardReload(): void {
      try {
        const reloadUrl = new URL(location.href);

        // Construct the initial status to be restored.
        const initialRuntimeGameStatus =
          this._runtimegame.getAdditionalOptions().initialRuntimeGameStatus;
        // We use empty strings to avoid `null` to become `"null"`.
        const runtimeGameStatus: RuntimeGameStatus = {
          isPaused: this._runtimegame.isPaused(),
          sceneName: initialRuntimeGameStatus?.sceneName || '',
          injectedExternalLayoutName:
            initialRuntimeGameStatus?.injectedExternalLayoutName || '',
          skipCreatingInstancesFromScene:
            initialRuntimeGameStatus?.skipCreatingInstancesFromScene ?? false,
          eventsBasedObjectType:
            initialRuntimeGameStatus?.eventsBasedObjectType || '',
          eventsBasedObjectVariantName:
            initialRuntimeGameStatus?.eventsBasedObjectVariantName || '',
        };

        reloadUrl.searchParams.set(
          'runtimeGameStatus',
          JSON.stringify(runtimeGameStatus)
        );
        location.replace(reloadUrl);
      } catch (error) {
        logger.error(
          'Could not reload the game with the new initial status',
          error
        );
        location.reload();
      }
    }
  }

  /**
   * The active debugger client constructor registered by whichever concrete
   * debugger client script is loaded for the game (websocket, window message,
   * or minimal).
   * @category Debugging > Debugger Client
   */
  export let DebuggerClient:
    | (new (runtimeGame: gdjs.RuntimeGame) => gdjs.AbstractDebuggerClient)
    | null = null;
}
