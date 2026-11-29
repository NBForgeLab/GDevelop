import { Trans } from '@lingui/macro';

import * as React from 'react';
import ReactJsonView, { type InteractionProps } from 'react-json-view';
import { type GameData, type EditFunction } from '../GDJSInspectorDescriptions';
import { isDebuggerJsonObject } from '../DebuggerTypes';
import EmptyMessage from '../../UI/EmptyMessage';

type Props = {
  gameData: GameData;
  onEdit: EditFunction;
};

/**
 * A very simple inspector that display the raw information given by the gameData
 * object.
 */
const RawContentInspector = ({ gameData, onEdit }: Props): React.ReactNode => (
  <React.Fragment>
    <EmptyMessage>
      <Trans>
        You are in raw mode. You can edit the fields, but be aware that this can
        lead to unexpected results or even crash the debugged game!
      </Trans>
    </EmptyMessage>
    <ReactJsonView
      collapsed={1}
      name={false}
      src={
        isDebuggerJsonObject(gameData) || Array.isArray(gameData)
          ? gameData
          : {}
      }
      onEdit={(edit: InteractionProps) => {
        if (edit.name === null) return false;
        const namespace = edit.namespace.filter(
          (key): key is string => key !== null
        );
        return onEdit(namespace.concat(edit.name), edit.new_value);
      }}
      groupArraysAfterLength={50}
      theme="monokai"
    />
  </React.Fragment>
);

export default RawContentInspector;
