import * as React from 'react';
import BrowserPreviewErrorDialog from '../BrowserPreview/BrowserPreviewErrorDialog';
import BrowserS3FileSystem from '../BrowserS3FileSystem';
import { findGDJS } from '../../../GameEngineFinder/BrowserS3GDJSFinder';
import {
  serializeHotReloadData,
  withPreviewExporter,
} from '../../PreviewExporter';
import {
  type PreviewOptions,
  type PreviewLauncherProps,
  type PreviewDebuggerServer,
} from '../../PreviewLauncher';
import { getBaseUrl } from '../../../Utils/GDevelopServices/Preview';
import { makeTimestampedId } from '../../../Utils/TimestampedId';
import {
  browserPreviewDebuggerServer,
  getExistingPreviewWindowForDebuggerId,
  registerNewPreviewWindow,
} from '../BrowserPreview/BrowserPreviewDebuggerServer';
import Window from '../../../Utils/Window';
import { getGDevelopResourceJwtToken } from '../../../Utils/GDevelopServices/Project';
import { isNativeMobileApp } from '../../../Utils/Platform';
import { getIDEVersionWithHash } from '../../../Version';
import { setEmbeddedGameFramePreviewLocation } from '../../../EmbeddedGame/EmbeddedGameFrame';
import { immediatelyOpenNewPreviewWindow } from '../BrowserPreview/BrowserPreviewWindow';

type State = {
  error: Error | null | undefined;
};

export default class BrowserS3PreviewLauncher extends React.Component<
  PreviewLauncherProps,
  State
> {
  canDoNetworkPreview = (): boolean => false;

  state: State = {
    error: null,
  };

  _preparePreviewFiles = (
    prefix = makeTimestampedId()
  ): Promise<{
    outputDir: string;
    gdjsRoot: string;
    browserS3FileSystem: BrowserS3FileSystem;
  }> => {
    return findGDJS('preview').then(({ gdjsRoot, filesContent }) => {
      console.info('GDJS found in ', gdjsRoot);

      const outputDir = getBaseUrl() + prefix;
      const browserS3FileSystem = new BrowserS3FileSystem({
        filesContent,
        bucketBaseUrl: getBaseUrl(),
        prefix,
      });

      return {
        gdjsRoot,
        outputDir,
        browserS3FileSystem,
      };
    });
  };

  launchPreview = async (previewOptions: PreviewOptions): Promise<void> => {
    const {
      project,
      sceneName,
      externalLayoutName,
      eventsBasedObjectType,
      eventsBasedObjectVariantName,
      numberOfWindows,
    } = previewOptions;
    this.setState({
      error: null,
    });

    if (previewOptions.isForGameplayTest) {
      throw new Error(
        'Gameplay tests are not supported with this legacy preview launcher.'
      );
    }

    const debuggerIds = previewOptions.isForInGameEdition
      ? this.getPreviewDebuggerServer().getExistingEmbeddedGameFrameDebuggerIds()
      : this.getPreviewDebuggerServer().getExistingPreviewDebuggerIds();
    const lastDebuggerId = debuggerIds.length
      ? debuggerIds[debuggerIds.length - 1]
      : null;
    const shouldHotReload =
      !previewOptions.gameView &&
      previewOptions.hotReload &&
      lastDebuggerId !== null;

    // We abuse the "hot reload" to choose if we open a new window or replace
    // the content of an existing one. But hot reload is NOT implemented (yet -
    // it would need to generate the preview in the same place and trigger a reload
    // of the scripts).
    const existingPreviewWindow = shouldHotReload
      ? getExistingPreviewWindowForDebuggerId(lastDebuggerId)
      : null;

    const previewWindows = existingPreviewWindow
      ? [existingPreviewWindow]
      : Array.from({ length: numberOfWindows }, () => {
          try {
            return immediatelyOpenNewPreviewWindow(project);
          } catch (error) {
            console.error(
              'Unable to open a new preview window - this window will be ignored:',
              error
            );
            return null;
          }
        }).filter((previewWindow): previewWindow is WindowProxy =>
          Boolean(previewWindow)
        );

    try {
      await this.getPreviewDebuggerServer().startServer({
        origin: new URL(getBaseUrl()).origin,
      });
    } catch (err) {
      // Ignore any error when running the debugger server - the preview
      // can still work without it.
      console.error(
        'Unable to start the Debugger Server for the preview:',
        err
      );
    }

    try {
      const { gdjsRoot, outputDir, browserS3FileSystem } =
        await this._preparePreviewFiles(previewOptions.gameView?.sessionId);
      let update: ReturnType<typeof serializeHotReloadData> | undefined;

      await withPreviewExporter(
        { fileSystem: browserS3FileSystem, project, gdjsRoot, outputDir },
        async (exporter, previewExportOptions) => {
          exporter.setCodeOutputDirectory(outputDir);
          previewExportOptions.setLayoutName(sceneName);
          previewExportOptions.setIsDevelopmentEnvironment(Window.isDev());
          previewExportOptions.setIsInGameEdition(
            previewOptions.isForInGameEdition
          );
          previewExportOptions.setEditorId(previewOptions.editorId || '');
          if (externalLayoutName) {
            previewExportOptions.setExternalLayoutName(externalLayoutName);
          }
          if (eventsBasedObjectType) {
            previewExportOptions.setEventsBasedObjectType(
              eventsBasedObjectType
            );
            previewExportOptions.setEventsBasedObjectVariantName(
              eventsBasedObjectVariantName || ''
            );
          }

          if (isNativeMobileApp() && !previewOptions.gameView) {
            previewExportOptions.useMinimalDebuggerClient();
          } else {
            previewExportOptions.useWindowMessageDebuggerClient();
          }

          // Scripts generated from extensions keep the same URL even after being modified.
          // Use a cache bursting parameter to force the browser to reload them.
          previewExportOptions.setNonRuntimeScriptsCacheBurst(Date.now());

          previewExportOptions.setFullLoadingScreen(
            previewOptions.fullLoadingScreen
          );

          previewExportOptions.setNativeMobileApp(isNativeMobileApp());
          previewExportOptions.setGDevelopVersionWithHash(
            getIDEVersionWithHash()
          );
          previewExportOptions.setCrashReportUploadLevel(
            this.props.crashReportUploadLevel
          );
          previewExportOptions.setPreviewContext('preview');
          previewExportOptions.setProjectTemplateSlug(
            project.getTemplateSlug()
          );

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
          if (
            previewOptions.captureOptions &&
            previewOptions.captureOptions.screenshots
          ) {
            previewOptions.captureOptions.screenshots.forEach((screenshot) => {
              previewExportOptions.addScreenshotCapture(
                screenshot.delayTimeInSeconds,
                screenshot.signedUrl,
                screenshot.publicUrl
              );
            });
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

          // The token, if any, to be used to read resources on GDevelop Cloud buckets.
          const gdevelopResourceToken = getGDevelopResourceJwtToken();
          if (gdevelopResourceToken)
            previewExportOptions.setGDevelopResourceToken(
              gdevelopResourceToken
            );

          if (previewOptions.gameView?.onUpdate) {
            previewExportOptions.setShouldClearExportFolder(false);
            previewExportOptions.setShouldReloadProjectData(false);
            previewExportOptions.setShouldReloadLibraries(true);
            previewExportOptions.setShouldGenerateScenesEventsCode(true);
          }
          exporter.exportProjectForPixiPreview(previewExportOptions);
          if (previewOptions.gameView?.onUpdate)
            update = serializeHotReloadData(
              exporter,
              project,
              previewExportOptions
            );
        }
      );

      // Upload any file that must be exported for the preview.
      await browserS3FileSystem.uploadPendingObjects();

      if (previewOptions.gameView?.onUpdate && update) {
        previewOptions.gameView.onUpdate(update);
        return;
      }
      if (previewOptions.gameView) {
        previewOptions.gameView.onReady(outputDir + '/index.html');
      } else if (previewOptions.isForInGameEdition) {
        setEmbeddedGameFramePreviewLocation({
          previewIndexHtmlLocation: outputDir + '/index.html',
        });
      }

      // Change the HTML file displayed by the preview window so that it starts loading
      // the game.
      previewWindows.forEach((previewWindow: WindowProxy) => {
        previewWindow.location = outputDir + '/index.html';
        try {
          previewWindow.focus();
        } catch {}
      });

      // If the preview windows are new, register them so that they can be accessed
      // by the debugger and for the captures to be detected when they close.
      if (!existingPreviewWindow) {
        previewWindows.forEach((previewWindow: WindowProxy) => {
          const debuggerId = registerNewPreviewWindow(previewWindow);
          browserPreviewDebuggerServer.registerCallbacks({
            onErrorReceived: () => undefined,
            onServerStateChanged: () => undefined,
            onConnectionClosed: async ({ id }) => {
              if (id !== debuggerId) {
                return;
              }

              if (previewOptions.captureOptions) {
                await this.props.onCaptureFinished(
                  previewOptions.captureOptions
                );
              }
            },
            onConnectionOpened: () => undefined,
            onConnectionErrored: () => undefined,
            onHandleParsedMessage: () => undefined,
          });
        });
      }
    } catch (error) {
      this.setState({
        error: error as Error,
      });
    }
  };

  getPreviewDebuggerServer(): PreviewDebuggerServer {
    return browserPreviewDebuggerServer;
  }

  render(): React.ReactNode {
    const { error } = this.state;

    if (error) {
      return (
        <BrowserPreviewErrorDialog
          error={error}
          onClose={() =>
            this.setState({
              error: null,
            })
          }
        />
      );
    }

    return null;
  }
}
