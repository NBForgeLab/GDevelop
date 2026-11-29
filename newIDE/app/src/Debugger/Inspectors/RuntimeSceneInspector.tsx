import { Trans } from '@lingui/macro';
import { t } from '@lingui/macro';

import * as React from 'react';
import ReactJsonView, { type InteractionProps } from 'react-json-view';
import {
  type GameData,
  type EditFunction,
  type CallFunction,
} from '../GDJSInspectorDescriptions';
import { type DebuggerJsonValue, isDebuggerJsonObject } from '../DebuggerTypes';
import { TextFieldWithButtonLayout } from '../../UI/Layout';
import mapValues from 'lodash/mapValues';
import RaisedButton from '../../UI/RaisedButton';
import SemiControlledAutoComplete from '../../UI/SemiControlledAutoComplete';
import Text from '../../UI/Text';
import TimersInspector, { isTimersHashtable } from './TimersInspector';

type Props = {
  runtimeScene: GameData;
  onCall: CallFunction;
  onEdit: EditFunction;
};

type State = {
  newObjectName: string;
};

const transformLayer = (layer: DebuggerJsonValue) => {
  if (!isDebuggerJsonObject(layer)) return null;
  return {
    'Camera rotation (in deg)': layer._cameraRotation,
    'Camera zoom': layer._zoomFactor,
    'Layer is hidden': !!layer._hidden,
    'Camera X position': layer._cameraX,
    'Camera Y position': layer._cameraY,
    'Time scale': layer._timeScale,
  };
};

const transform = (runtimeScene: GameData) => {
  if (!isDebuggerJsonObject(runtimeScene)) return null;

  const timeManager = isDebuggerJsonObject(runtimeScene._timeManager)
    ? runtimeScene._timeManager
    : null;
  const layersItems =
    isDebuggerJsonObject(runtimeScene._layers) &&
    isDebuggerJsonObject(runtimeScene._layers.items)
      ? runtimeScene._layers.items
      : null;
  const asyncTasksManager = isDebuggerJsonObject(
    runtimeScene._asyncTasksManager
  )
    ? runtimeScene._asyncTasksManager
    : null;
  const tasksWithCallback =
    asyncTasksManager && Array.isArray(asyncTasksManager.tasksWithCallback)
      ? asyncTasksManager.tasksWithCallback
      : null;

  return {
    'Time scale': timeManager ? timeManager._timeScale : null,
    Layers: layersItems ? mapValues(layersItems, transformLayer) : null,
    'Actions waiting to be finished': tasksWithCallback
      ? tasksWithCallback.length
      : 0,
  };
};

const handleEdit = (edit: InteractionProps, { onCall }: Props): boolean => {
  if (edit.namespace.length === 0 && edit.name === 'Time scale') {
    onCall(
      ['_timeManager', 'setTimeScale'],
      [parseFloat(String(edit.new_value))]
    );
  } else if (edit.namespace.length >= 2) {
    const layerName = edit.namespace[1];
    if (edit.namespace[0] === 'Layers' && layerName !== null) {
      if (edit.name === 'Camera rotation (in deg)') {
        onCall(
          ['_layers', 'items', layerName, 'setCameraRotation'],
          [parseFloat(String(edit.new_value))]
        );
      } else if (edit.name === 'Camera zoom') {
        onCall(
          ['_layers', 'items', layerName, 'setCameraZoom'],
          [parseFloat(String(edit.new_value))]
        );
      } else if (edit.name === 'Layer is hidden') {
        onCall(['_layers', 'items', layerName, 'show'], [!edit.new_value]);
      } else if (edit.name === 'Camera X position') {
        onCall(
          ['_layers', 'items', layerName, 'setCameraX'],
          [parseFloat(String(edit.new_value))]
        );
      } else if (edit.name === 'Camera Y position') {
        onCall(
          ['_layers', 'items', layerName, 'setCameraY'],
          [parseFloat(String(edit.new_value))]
        );
      } else if (edit.name === 'Time scale') {
        onCall(
          ['_layers', 'items', layerName, 'setTimeScale'],
          [parseFloat(String(edit.new_value))]
        );
      }
    }
  } else return false;

  return true;
};

export default class RuntimeSceneInspector extends React.Component<
  Props,
  State
> {
  state: State = {
    newObjectName: '',
  };

  render(): React.ReactNode {
    const { runtimeScene, onCall } = this.props;
    if (!isDebuggerJsonObject(runtimeScene)) return null;

    const timeManager = isDebuggerJsonObject(runtimeScene._timeManager)
      ? runtimeScene._timeManager
      : null;
    const timers =
      timeManager && isTimersHashtable(timeManager._timers)
        ? timeManager._timers
        : null;
    const objectsItems =
      isDebuggerJsonObject(runtimeScene._objects) &&
      isDebuggerJsonObject(runtimeScene._objects.items)
        ? runtimeScene._objects.items
        : null;

    return (
      <React.Fragment>
        <Text>
          <Trans>Layers:</Trans>
        </Text>
        <ReactJsonView
          collapsed={false}
          name={false}
          src={transform(runtimeScene) || {}}
          enableClipboard={false}
          displayDataTypes={false}
          displayObjectSize={false}
          onEdit={(edit: InteractionProps) => handleEdit(edit, this.props)}
          groupArraysAfterLength={50}
          theme="monokai"
        />
        <Text>
          <Trans>Timers:</Trans>
        </Text>
        <TimersInspector timers={timers} />
        <Text>
          <Trans>
            Create a new instance on the scene (will be at position 0;0):
          </Trans>
        </Text>
        {objectsItems && (
          <TextFieldWithButtonLayout
            noFloatingLabelText
            renderTextField={() => (
              <SemiControlledAutoComplete
                hintText={t`Enter the name of the object`}
                value={this.state.newObjectName}
                onChange={(value) => {
                  this.setState({
                    newObjectName: value,
                  });
                }}
                dataSource={Object.keys(objectsItems).map((objectName) => ({
                  text: objectName,
                  value: objectName,
                }))}
                openOnFocus
                fullWidth
              />
            )}
            renderButton={(style) => (
              <RaisedButton
                style={style}
                label={<Trans>Create</Trans>}
                primary
                onClick={() => {
                  onCall(['createObject'], [this.state.newObjectName]);
                }}
              />
            )}
          />
        )}
      </React.Fragment>
    );
  }
}
