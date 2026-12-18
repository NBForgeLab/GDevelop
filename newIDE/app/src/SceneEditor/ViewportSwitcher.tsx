import * as React from 'react';
import { Trans } from '@lingui/macro';
import Controller from '../UI/CustomSvgIcons/Controller';
import CompactToggleButtons from '../UI/CompactToggleButtons';
import Grid2d from '../UI/CustomSvgIcons/Grid2d';
import Grid3d from '../UI/CustomSvgIcons/Grid3d';

export type ViewportSwitcherProps = {
  gameView: boolean;
  openGame?: () => void;
  editorMode: '2d-editor' | '3d-editor';
  setEditorMode: (mode: '2d-editor' | '3d-editor') => void;
};
export const ViewportSwitcher = (props: ViewportSwitcherProps) => (
  <CompactToggleButtons
    id="game-editor-toggle"
    noSeparator
    buttons={[
      {
        id: '2d-instances-editor',
        renderIcon: (className) => <Grid2d className={className} />,
        tooltip: <Trans>2D scene editor</Trans>,
        label: '2D',
        onClick: () => {
          props.setEditorMode('2d-editor');
        },
        isActive: !props.gameView && props.editorMode === '2d-editor',
      },
      {
        id: '3d-instances-editor',
        renderIcon: (className) => <Grid3d className={className} />,
        tooltip: <Trans>3D scene editor</Trans>,
        label: '3D',
        onClick: () => {
          props.setEditorMode('3d-editor');
        },
        isActive: !props.gameView && props.editorMode === '3d-editor',
      },
      ...(props.openGame
        ? [
            {
              id: 'game-preview',
              renderIcon: (className?: string) => (
                <Controller className={className} />
              ),
              tooltip: <Trans>Play and inspect this scene</Trans>,
              ariaLabel: 'Game',
              isActive: props.gameView,
              onClick: props.openGame,
            },
          ]
        : []),
    ]}
  />
);
