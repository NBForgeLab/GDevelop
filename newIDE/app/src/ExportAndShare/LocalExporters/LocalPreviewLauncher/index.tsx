import { Trans } from '@lingui/macro';

import * as React from 'react';
import LocalFileSystem from '../LocalFileSystem';
import optionalRequire from '../../../Utils/OptionalRequire';
import { findGDJS } from '../../../GameEngineFinder/LocalGDJSFinder';
import LocalNetworkPreviewDialog from './LocalNetworkPreviewDialog';
import {
  withPreviewExporter,
  serializeHotReloadData,
} from '../../PreviewExporter';
import {
  getGameViewDirectoryName,
  type PreviewOptions,
  type PreviewLauncherProps,
  type CaptureOptions,
  type PreviewDebuggerServer,
} from '../../PreviewLauncher';
import SubscriptionChecker, {
  type SubscriptionCheckerInterface,
} from '../../../Profile/Subscription/SubscriptionChecker';
import {
  getDebuggerServerAddress,
  localPreviewDebuggerServer,
} from './LocalPreviewDebuggerServer';
import Window from '../../../Utils/Window';
import { getIDEVersionWithHash } from '../../../Version';
import { setEmbeddedGameFramePreviewLocation } from '../../../EmbeddedGame/EmbeddedGameFrame';
import { setGameplayTestFramePreviewLocation } from '../../../GameplayTests/GameplayTestFrame';
const electron = optionalRequire('electron');
const path = optionalRequire('path');
const fs = optionalRequire('fs');
const ipcRenderer = electron ? electron.ipcRenderer : null;

let nextPreviewId = 1;

type State = {
  networkPreviewDialogOpen: boolean;
  networkPreviewHost: string | null | undefined;
  networkPreviewPort: number | null | undefined;
  networkPreviewError: unknown | null | undefined;
  hotReloadsCount: number;
  previewGamePath: string | null | undefined;
  previewBrowserWindowOptions:
    | {
        width: number;
        height: number;
        useContentSize: boolean;
        title: string;
        backgroundColor: string;
        webPreferences?: {
          webSecurity: boolean;
          nodeIntegration: boolean;
          sandbox: boolean;
          contextIsolation: boolean;
          backgroundThrottling: boolean;
        };
      }
    | null
    | undefined;
  hideMenuBar: boolean;
  alwaysOnTop: boolean;
  numberOfWindows: number;
  captureOptions: CaptureOptions | null | undefined;
};

const preparePreviewFiles = async ({
  isForInGameEdition,
  isForGameplayTest,
  gameSessionId,
}: {
  gameSessionId?: string;
  isForInGameEdition: boolean;
  isForGameplayTest: boolean;
}): Promise<{
  outputDir: string;
  localFileSystem: LocalFileSystem;
  gdjsRoot: string;
}> => {
  const { gdjsRoot } = await findGDJS();
  console.info('GDJS found in ', gdjsRoot);

  const localFileSystem = new LocalFileSystem({
    downloadUrlsToLocalFiles: false,
  });
  const outputDir = path.join(
    localFileSystem.getTempDir(),
    gameSessionId
      ? getGameViewDirectoryName(gameSessionId)
      : isForGameplayTest
        ? 'gameplay-test-preview'
        : isForInGameEdition
          ? 'in-game-editor-preview'
          : 'preview'
  );

  return {
    outputDir,
    localFileSystem,
    gdjsRoot,
  };
};

export default class LocalPreviewLauncher extends React.Component<
  PreviewLauncherProps,
  State
> {
  canDoNetworkPreview = (): boolean => true;

  state: State = {
    networkPreviewDialogOpen: false,
    networkPreviewHost: null,
    networkPreviewPort: null,
    networkPreviewError: null,
    previewGamePath: null,
    previewBrowserWindowOptions: null,
    hotReloadsCount: 0,
    hideMenuBar: true,
    alwaysOnTop: true,
    numberOfWindows: 1,
    captureOptions: null,
  };
  _networkPreviewSubscriptionChecker:
    SubscriptionCheckerInterface | null | undefined = null;
  _hotReloadSubscriptionChecker:
    SubscriptionCheckerInterface | null | undefined = null;

  _openPreviewBrowserWindow = () => {
    const {
      previewGamePath,
      previewBrowserWindowOptions,
      captureOptions,
      alwaysOnTop,
      hideMenuBar,
      numberOfWindows,
    } = this.state;
    if (!previewBrowserWindowOptions || !previewGamePath) return;

    if (!ipcRenderer) return;

    ipcRenderer.invoke('preview-open', {
      previewBrowserWindowOptions,
      previewGameIndexHtmlPath: `file://${previewGamePath}/index.html`,
      alwaysOnTop,
      hideMenuBar,
      numberOfWindows,
      captureOptions,
    });

    ipcRenderer.removeAllListeners('preview-window-closed');
    ipcRenderer.on('preview-window-closed', async (_event: unknown) => {
      if (captureOptions) {
        await this.props.onCaptureFinished(captureOptions);
      }
    });
  };

  closePreview = (windowId: number) => {
    if (!ipcRenderer) return;
    ipcRenderer.invoke('preview-close', { windowId });
  };

  closeAllPreviews = () => {
    if (ipcRenderer) {
      ipcRenderer.invoke('preview-close-all').catch((error: unknown) => {
        console.info('Unable to close all preview windows - ignoring.', error);
      });
    }

    // This should be unnecessary since the preview windows are closed above.
    const previewDebuggerServer = this.getPreviewDebuggerServer();
    if (previewDebuggerServer) {
      previewDebuggerServer.closeAllConnections();
    }
  };

  _openPreviewWindow = (
    project: gdProject,
    gamePath: string,
    options: PreviewOptions
  ): void => {
    this.setState(
      {
        previewBrowserWindowOptions: {
          width: project.getGameResolutionWidth(),
          height: project.getGameResolutionHeight(),
          useContentSize: true,
          title: `Preview of ${project.getName()}`,
          backgroundColor: '#000000',
          webPreferences: {
            webSecurity: false, // Allow to access to local files,
            // Allow Node.js API access in renderer process, as long
            // as we've not removed dependency on it and on "@electron/remote".
            nodeIntegration: true,
            sandbox: false,
            contextIsolation: false,
            backgroundThrottling: false,
          },
        },
        previewGamePath: gamePath,
        hideMenuBar: !options.getIsMenuBarHiddenInPreview(),
        alwaysOnTop: options.getIsAlwaysOnTopInPreview(),
        numberOfWindows: options.numberOfWindows,
        captureOptions: options.captureOptions,
      },
      () => {
        if (!options.networkPreview) {
          this._openPreviewBrowserWindow();
        } else {
          if (!ipcRenderer) return;

          ipcRenderer.removeAllListeners('serve-folder-done');
          ipcRenderer.removeAllListeners('local-network-ips');
          ipcRenderer.on(
            'serve-folder-done',
            (_event: unknown, err: unknown, serverParams: { port: number }) => {
              if (err) {
                this.setState({
                  networkPreviewDialogOpen: true,
                  networkPreviewPort: null,
                  networkPreviewHost: null,
                  networkPreviewError: err,
                });
              } else {
                this.setState({
                  networkPreviewDialogOpen: true,
                  networkPreviewPort: serverParams.port,
                });
              }

              setTimeout(() => this._checkSubscriptionForNetworkPreview());
            }
          );
          ipcRenderer.on(
            'local-network-ip',
            (_event: unknown, ipAddress: string) => {
              this.setState({
                networkPreviewHost: ipAddress,
              });
            }
          );
          ipcRenderer.send('serve-folder', {
            root: gamePath,
          });
          ipcRenderer.send('get-local-network-ip');
        }
      }
    );
  };

  launchPreview = async (previewOptions: PreviewOptions): Promise<void> => {
    const {
      project,
      sceneName,
      externalLayoutName,
      eventsBasedObjectType,
      eventsBasedObjectVariantName,
    } = previewOptions;

    const previewId = nextPreviewId++;
    console.log(
      `[LocalPreviewLauncher] Launching preview #${previewId} with options:`,
      previewOptions
    );

    // Start the debugger server for previews. Even if not used,
    // useful if the user opens the Debugger editor later, or want to
    // hot reload.
    try {
      await this.getPreviewDebuggerServer().startServer({});
    } catch (err) {
      console.error(
        'Unable to start the Debugger Server for the preview:',
        err
      );
    }

    const { outputDir, localFileSystem, gdjsRoot } = await preparePreviewFiles({
      isForInGameEdition: previewOptions.isForInGameEdition,
      isForGameplayTest: !!previewOptions.isForGameplayTest,
      gameSessionId: previewOptions.gameView?.sessionId,
    });
    if (previewOptions.gameView?.onCleanup) {
      const name = getGameViewDirectoryName(previewOptions.gameView.sessionId);
      const directory = path.resolve(localFileSystem.getTempDir(), name);
      if (path.resolve(outputDir) !== directory)
        throw new Error('Unexpected game preview directory.');
      previewOptions.gameView.onCleanup(() =>
        fs.promises.rm(directory, { recursive: true, force: true })
      );
    }

    var previewStartTime = performance.now();

    await withPreviewExporter(
      { fileSystem: localFileSystem, project, gdjsRoot, outputDir },
      async (exporter, previewExportOptions) => {
        previewExportOptions.setIsDevelopmentEnvironment(Window.isDev());
        previewExportOptions.setLayoutName(sceneName);
        previewExportOptions.setIsInGameEdition(
          previewOptions.isForInGameEdition
        );
        previewExportOptions.setEditorId(previewOptions.editorId || '');
        if (externalLayoutName) {
          previewExportOptions.setExternalLayoutName(externalLayoutName);
        }
        if (eventsBasedObjectType) {
          previewExportOptions.setEventsBasedObjectType(eventsBasedObjectType);
          previewExportOptions.setEventsBasedObjectVariantName(
            eventsBasedObjectVariantName || ''
          );
        }

        if (
          previewOptions.isForInGameEdition ||
          previewOptions.gameView ||
          previewOptions.isForGameplayTest
        ) {
          previewExportOptions.useWindowMessageDebuggerClient();
        } else {
          const previewDebuggerServerAddress = getDebuggerServerAddress();
          if (previewDebuggerServerAddress) {
            previewExportOptions.useWebsocketDebuggerClientWithServerAddress(
              previewDebuggerServerAddress.address,
              '' + previewDebuggerServerAddress.port
            );
          }
        }

        const includeFileHashs = this.props.getIncludeFileHashs();
        for (const includeFile in includeFileHashs) {
          const hash = includeFileHashs[includeFile];
          previewExportOptions.setIncludeFileHash(includeFile, hash);
        }

        // Give the preview the path to the "@electron/remote" module of the editor,
        // as this is required by some features and we've not removed dependency
        // on "@electron/remote" yet.
        previewExportOptions.setElectronRemoteRequirePath(
          path.join(
            gdjsRoot,
            '../preview_node_modules',
            '@electron/remote',
            'renderer/index.js'
          )
        );

        // TODO Filter according to isForInGameEdition because the first game preview
        // won't necessarily be the first debugger.
        // It doesn't have any side effect because when it wont actually do an hot-reload
        // since the game preview doesn't exist yet.
        const debuggerIds = previewOptions.isForInGameEdition
          ? this.getPreviewDebuggerServer().getExistingEmbeddedGameFrameDebuggerIds()
          : this.getPreviewDebuggerServer().getExistingPreviewDebuggerIds();
        const shouldHotReload =
          previewOptions.hotReload &&
          !previewOptions.isForGameplayTest &&
          (!!previewOptions.gameView?.onUpdate || !!debuggerIds.length);
        if (shouldHotReload) {
          previewExportOptions.setShouldClearExportFolder(
            previewOptions.shouldHardReload
          );
          // At hot-reload, the ProjectData are passed into the message.
          // It means that we don't need to write them in a file.
          previewExportOptions.setShouldReloadProjectData(false);
          previewExportOptions.setShouldReloadLibraries(
            previewOptions.shouldReloadLibraries ||
              previewOptions.shouldGenerateScenesEventsCode
          );
          previewExportOptions.setShouldGenerateScenesEventsCode(
            previewOptions.shouldGenerateScenesEventsCode
          );
        }

        previewExportOptions.setFullLoadingScreen(
          previewOptions.fullLoadingScreen
        );
        previewExportOptions.setGDevelopVersionWithHash(
          getIDEVersionWithHash()
        );
        previewExportOptions.setCrashReportUploadLevel(
          this.props.crashReportUploadLevel
        );
        previewExportOptions.setPreviewContext('preview');
        previewExportOptions.setProjectTemplateSlug(project.getTemplateSlug());

        if (previewOptions.inAppTutorialMessageInPreview) {
          previewExportOptions.setInAppTutorialMessageInPreview(
            previewOptions.inAppTutorialMessageInPreview,
            previewOptions.inAppTutorialMessagePositionInPreview
          );
        }

        if (previewOptions.fallbackAuthor) {
          previewExportOptions.setFallbackAuthor(
            previewOptions.fallbackAuthor.id,
            previewOptions.fallbackAuthor.username
          );
        }
        if (previewOptions.authenticatedPlayer) {
          previewExportOptions.setAuthenticatedPlayer(
            previewOptions.authenticatedPlayer.playerId,
            previewOptions.authenticatedPlayer.playerUsername,
            previewOptions.authenticatedPlayer.playerToken
          );
        }
        if (previewOptions.captureOptions) {
          if (previewOptions.captureOptions.screenshots) {
            previewOptions.captureOptions.screenshots.forEach((screenshot) => {
              previewExportOptions.addScreenshotCapture(
                screenshot.delayTimeInSeconds,
                screenshot.signedUrl,
                screenshot.publicUrl
              );
            });
          }
        }
        if (
          previewOptions.captureOptions &&
          previewOptions.captureOptions.previewVideo
        ) {
          previewExportOptions.setPreviewVideoCapture(
            previewOptions.captureOptions.previewVideo.signedUrl,
            previewOptions.captureOptions.previewVideo.publicUrl,
            previewOptions.captureOptions.previewVideo.isRecordedByUser
          );
        }
        const editorCameraState = previewOptions.editorCameraState;
        if (editorCameraState) {
          previewExportOptions.setEditorCameraState3D(
            editorCameraState.camera3D.cameraMode,
            editorCameraState.camera3D.positionX,
            editorCameraState.camera3D.positionY,
            editorCameraState.camera3D.positionZ,
            editorCameraState.camera3D.rotationAngle,
            editorCameraState.camera3D.elevationAngle,
            editorCameraState.camera3D.distance
          );
          previewExportOptions.setEditorCameraState2D(
            editorCameraState.camera2D.centerX,
            editorCameraState.camera2D.centerY,
            editorCameraState.camera2D.zoom
          );
        }
        if (previewOptions.inGameEditorSettings) {
          previewExportOptions.setInGameEditorSettingsJson(
            JSON.stringify(previewOptions.inGameEditorSettings)
          );
        }

        exporter.exportProjectForPixiPreview(previewExportOptions);

        if (previewOptions.gameView?.onUpdate) {
          previewOptions.gameView.onUpdate(
            serializeHotReloadData(exporter, project, previewExportOptions)
          );
          return;
        }
        if (shouldHotReload) {
          const { projectData, runtimeGameOptions } = serializeHotReloadData(
            exporter,
            project,
            previewExportOptions
          );

          if (previewOptions.shouldHardReload) {
            console.log(
              `[LocalPreviewLauncher] Triggering hard reload for preview #${previewId}...`
            );
            debuggerIds.forEach((debuggerId) => {
              this.getPreviewDebuggerServer().sendMessage(debuggerId, {
                command: 'hardReload',
              });
            });
          } else {
            debuggerIds.forEach((debuggerId) => {
              console.log(
                `[LocalPreviewLauncher] Triggering hot reload for preview #${previewId}...`
              );
              this.getPreviewDebuggerServer().sendMessage(debuggerId, {
                command: 'hotReload',
                payload: {
                  shouldReloadResources: previewOptions.shouldReloadResources,
                  projectData,
                  runtimeGameOptions,
                },
              });
            });
          }
          if (!previewOptions.isForInGameEdition) {
            if (
              this.state.hotReloadsCount % 16 === 0 &&
              this._hotReloadSubscriptionChecker
            ) {
              this._hotReloadSubscriptionChecker.checkUserHasSubscription();
            }
            this.setState((state) => ({
              hotReloadsCount: state.hotReloadsCount + 1,
            }));
          }
        } else {
          if (previewOptions.gameView) {
            previewOptions.gameView.onReady(
              'file://' + outputDir + '/index.html'
            );
          } else if (previewOptions.isForInGameEdition) {
            setEmbeddedGameFramePreviewLocation({
              previewIndexHtmlLocation: `file://${outputDir}/index.html`,
            });
          }

          if (previewOptions.isForGameplayTest) {
            // The preview is shown in (and run by) the gameplay test frame:
            // no window to open. The previewId in the URL forces the frame to
            // reload the game when the same preview is re-exported.
            setGameplayTestFramePreviewLocation({
              previewIndexHtmlLocation: `file://${outputDir}/index.html?previewId=${previewId}`,
              // The game window of the frame is fixed at the project
              // resolution: the frame only zooms its display.
              gameResolution: {
                width: project.getGameResolutionWidth(),
                height: project.getGameResolutionHeight(),
              },
            });
          } else if (previewOptions.numberOfWindows >= 1) {
            this._openPreviewWindow(project, outputDir, previewOptions);
          }
        }
      }
    );

    const previewStopTime = performance.now();
    console.info(
      `[LocalPreviewLauncher] Preview #${previewId} took ${
        previewStopTime - previewStartTime
      }ms`
    );
  };

  getPreviewDebuggerServer(): PreviewDebuggerServer {
    return localPreviewDebuggerServer;
  }

  _checkSubscriptionForNetworkPreview = (): boolean => {
    if (!this._networkPreviewSubscriptionChecker) return true;

    return this._networkPreviewSubscriptionChecker.checkUserHasSubscription();
  };

  render(): React.ReactNode {
    const {
      networkPreviewDialogOpen,
      networkPreviewHost,
      networkPreviewPort,
      networkPreviewError,
    } = this.state;

    return (
      <React.Fragment>
        <SubscriptionChecker
          ref={(subscriptionChecker) =>
            (this._networkPreviewSubscriptionChecker = subscriptionChecker)
          }
          onChangeSubscription={() =>
            this.setState({ networkPreviewDialogOpen: false })
          }
          id="Preview over wifi"
          title={<Trans>Preview over wifi</Trans>}
          placementId="preview-wifi"
          mode="try"
          isNotShownDuringInAppTutorial
        />
        <SubscriptionChecker
          ref={(subscriptionChecker) =>
            (this._hotReloadSubscriptionChecker = subscriptionChecker)
          }
          id="Hot reloading"
          title={
            <Trans>Live preview (apply changes to the running preview)</Trans>
          }
          placementId="hot-reloading"
          mode="try"
          isNotShownDuringInAppTutorial
        />
        <LocalNetworkPreviewDialog
          open={networkPreviewDialogOpen}
          url={
            networkPreviewHost && networkPreviewPort
              ? `${networkPreviewHost}:${networkPreviewPort}`
              : null
          }
          error={networkPreviewError}
          onClose={() => this.setState({ networkPreviewDialogOpen: false })}
          onExport={this.props.onExport}
          onRunPreviewLocally={this._openPreviewBrowserWindow}
        />
      </React.Fragment>
    );
  }
}
