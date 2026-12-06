import { Trans } from '@lingui/macro';

import * as React from 'react';
import ReactErrorBoundary, {
  type ErrorBoundaryProps,
  type FallbackProps,
} from 'react-error-boundary';
import BugReport from '@material-ui/icons/BugReport';
import PlaceholderMessage from './PlaceholderMessage';
import Divider from '@material-ui/core/Divider';
import { sendErrorMessage } from '../Utils/Analytics/EventSender';
import Text from './Text';
import { Line, Spacer } from './Grid';
import { getIDEVersion, getIDEVersionWithHash } from '../Version';
import {
  getArch,
  getPlatformName,
  getSystemVersion,
  getUserAgent,
} from '../Utils/Platform';
import { ColumnStackLayout } from './Layout';
import AlertMessage from './AlertMessage';
import BackgroundText from './BackgroundText';
import IconButton from './IconButton';
import Cross from './CustomSvgIcons/Cross';

const generateUUID = (): string => {
  if (
    typeof crypto !== 'undefined' &&
    typeof crypto.randomUUID === 'function'
  ) {
    return crypto.randomUUID();
  }
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    const v = c === 'x' ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
};

const TypedReactErrorBoundary =
  ReactErrorBoundary as unknown as React.ComponentType<
    React.PropsWithChildren<ErrorBoundaryProps>
  >;

type ErrorWithUseAfterFreeContext = Error & {
  useAfterFreeContext?: unknown;
};

const styles: {
  errorMessage: React.CSSProperties;
} = {
  errorMessage: {
    maxWidth: 600,
    textAlign: 'left',
    wordBreak: 'break-word',
  },
};

export type ErrorBoundaryScope =
  | 'app'
  | 'editor'
  | 'start-page'
  | 'start-page-shop'
  | 'start-page-learn'
  | 'start-page-play'
  | 'start-page-team'
  | 'start-page-create'
  | 'about'
  | 'preferences'
  | 'profile'
  | 'scene-editor'
  | 'scene-editor-scene-properties'
  | 'scene-editor-instance-properties'
  | 'scene-editor-object-properties'
  | 'scene-editor-object-group-properties'
  | 'scene-editor-layer-properties'
  | 'scene-editor-events-based-object-variant-properties'
  | 'scene-editor-objects-list'
  | 'scene-editor-object-groups-list'
  | 'scene-editor-canvas'
  | 'scene-editor-layers-list'
  | 'scene-editor-instances-list'
  | 'scene-events'
  | 'scene-events-search'
  | 'scene-events-instruction-editor'
  | 'debugger'
  | 'resources'
  | 'extension-editor'
  | 'property-list-editor'
  | 'extensions-search-dialog'
  | 'external-events-editor'
  | 'external-layout-editor'
  | 'gameplay-test-editor-properties'
  | 'variables-list'
  | 'new-object-dialog'
  | 'new-effect-dialog'
  | 'object-details'
  | 'export-and-share'
  | 'project-manager'
  | 'project-properties'
  | 'project-icons'
  | 'box-search-result'
  | 'list-search-result'
  | 'custom-object-editor-canvas'
  | 'project-file-list'
  | 'standalone';

export const getEditorErrorBoundaryProps = (
  editorKey: string
): {
  componentTitle: React.ReactNode;
  scope: ErrorBoundaryScope;
} => {
  if (editorKey.startsWith('debugger')) {
    return {
      componentTitle: <Trans>Debugger</Trans>,
      scope: 'debugger',
    };
  }
  if (editorKey.startsWith('start page')) {
    return {
      componentTitle: <Trans>Home page</Trans>,
      scope: 'start-page',
    };
  }
  if (editorKey.startsWith('resources')) {
    return {
      componentTitle: <Trans>Resources</Trans>,
      scope: 'resources',
    };
  }
  if (editorKey.startsWith('events functions extension')) {
    return {
      componentTitle: <Trans>Events functions extension</Trans>,
      scope: 'extension-editor',
    };
  }
  if (editorKey.startsWith('layout events')) {
    return {
      componentTitle: <Trans>Events</Trans>,
      scope: 'scene-events',
    };
  }
  if (editorKey.startsWith('layout')) {
    return {
      componentTitle: <Trans>Scene</Trans>,
      scope: 'scene-editor',
    };
  }
  if (editorKey.startsWith('external layout')) {
    return {
      componentTitle: <Trans>External layout</Trans>,
      scope: 'external-layout-editor',
    };
  }
  if (editorKey.startsWith('external events')) {
    return {
      componentTitle: <Trans>External events</Trans>,
      scope: 'external-events-editor',
    };
  }

  return {
    componentTitle: <Trans>Editor</Trans>,
    scope: 'editor',
  };
};

const errorHandler = (
  error: ErrorWithUseAfterFreeContext,
  uniqueErrorId: string,
  componentStack: string,
  scope: ErrorBoundaryScope
) => {
  console.error(
    `Error ${uniqueErrorId} caught by Boundary:`,
    error,
    componentStack
  );
  sendErrorMessage(
    'Error caught by error boundary',
    `error-boundary_${scope}`,
    {
      error,
      uniqueErrorId,
      errorMessage: error.message || '',
      errorStack: error.stack || '',
      errorName: error.name || '',
      useAfterFreeContext: error.useAfterFreeContext || undefined,
      IDEVersion: getIDEVersion(),
      IDEVersionWithHash: getIDEVersionWithHash(),
      arch: getArch(),
      platformName: getPlatformName(),
      systemVersion: getSystemVersion(),
      userAgent: getUserAgent(),
      componentStack,
    },
    'error-boundary-error'
  );
};

export const ErrorFallbackComponent = ({
  componentStack,
  error,
  componentTitle,
  uniqueErrorId,
  onClose,
  showOnTop,
}: FallbackProps & {
  componentTitle: React.ReactNode;
  uniqueErrorId: string;
  onClose?: () => void;
  showOnTop?: boolean;
}): React.ReactNode => {
  const errorWithContext = error as ErrorWithUseAfterFreeContext | undefined;
  const isCriticalError =
    errorWithContext &&
    errorWithContext.stack &&
    errorWithContext.stack.includes('.wasm');
  return (
    <PlaceholderMessage showOnTop={showOnTop} data={{ errorBoundary: 'true' }}>
      <ColumnStackLayout>
        <Line justifyContent="space-between" alignItems="center" noMargin>
          <Line>
            <BugReport fontSize="large" />
            <Spacer />
            <Text size="block-title">
              {isCriticalError ? (
                <Trans>
                  A critical error occurred in the {componentTitle}.
                </Trans>
              ) : (
                <Trans>An error occurred in the {componentTitle}.</Trans>
              )}
            </Text>
          </Line>
          {onClose && (
            <IconButton onClick={onClose} size="small">
              <Cross />
            </IconButton>
          )}
        </Line>
        <Divider />
        <Line>
          <ColumnStackLayout>
            <AlertMessage kind={isCriticalError ? 'error' : 'warning'}>
              <Trans>
                Please <b>backup your game file</b> and save your game to ensure
                that you don't lose anything. You can try to reload this panel
                or restart GDevelop.
              </Trans>
            </AlertMessage>
            <BackgroundText allowSelection>
              Unique Error ID for debugging: {uniqueErrorId}
            </BackgroundText>
            {errorWithContext && errorWithContext.stack && (
              <BackgroundText allowSelection style={styles.errorMessage}>
                {errorWithContext.stack.slice(0, 400)}...
              </BackgroundText>
            )}
            {errorWithContext && errorWithContext.useAfterFreeContext ? (
              <BackgroundText allowSelection style={styles.errorMessage}>
                {(
                  JSON.stringify(
                    errorWithContext.useAfterFreeContext,
                    null,
                    1
                  ) || 'unknown context'
                ).slice(0, 400)}
                ...
              </BackgroundText>
            ) : null}
            {componentStack && (
              <BackgroundText allowSelection style={styles.errorMessage}>
                {componentStack.slice(0, 300)}...
              </BackgroundText>
            )}
          </ColumnStackLayout>
        </Line>
      </ColumnStackLayout>
    </PlaceholderMessage>
  );
};

type Props = {
  children: React.ReactNode;
  componentTitle: React.ReactNode;
  scope: ErrorBoundaryScope;
  onClose?: () => void;
  showOnTop?: boolean;
};

const ErrorBoundary = (props: Props): React.ReactNode => {
  const uniqueErrorIdRef = React.useRef(generateUUID());
  return (
    <TypedReactErrorBoundary
      FallbackComponent={(fallbackComponentProps) => (
        <ErrorFallbackComponent
          {...fallbackComponentProps}
          componentTitle={props.componentTitle}
          uniqueErrorId={uniqueErrorIdRef.current}
          onClose={props.onClose}
          showOnTop={props.showOnTop}
        />
      )}
      onError={(error, componentStack) => {
        // Generate a new unique error id which will be displayed by the
        // fallback component.
        uniqueErrorIdRef.current = generateUUID();
        errorHandler(
          error,
          uniqueErrorIdRef.current,
          componentStack,
          props.scope
        );
      }}
    >
      {props.children}
    </TypedReactErrorBoundary>
  );
};

export default ErrorBoundary;
