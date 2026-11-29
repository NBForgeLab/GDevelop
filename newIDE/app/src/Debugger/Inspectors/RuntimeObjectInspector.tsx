import { Trans } from '@lingui/macro';

import * as React from 'react';
import ReactJsonView, { type InteractionProps } from 'react-json-view';
import {
  type GameData,
  type EditFunction,
  type CallFunction,
} from '../GDJSInspectorDescriptions';
import { type DebuggerJsonValue, isDebuggerJsonObject } from '../DebuggerTypes';
import VariablesContainerInspector from './VariablesContainerInspector';
import { isDebuggerVariablesContainer } from './DebuggerVariable';
import Text from '../../UI/Text';
import TimersInspector, { isTimersHashtable } from './TimersInspector';

type Props = {
  runtimeObject: GameData;
  onCall: CallFunction;
  onEdit: EditFunction;
};

type RuntimeObjectData = {
  'X position': DebuggerJsonValue | undefined;
  'Y position': DebuggerJsonValue | undefined;
  'Z position'?: DebuggerJsonValue | undefined;
  Angle?: DebuggerJsonValue | undefined;
  'Rotation around X axis'?: DebuggerJsonValue | undefined;
  'Rotation around Y axis'?: DebuggerJsonValue | undefined;
  'Rotation around Z axis (Angle)'?: DebuggerJsonValue | undefined;
  Layer: DebuggerJsonValue | undefined;
  'Z order': DebuggerJsonValue | undefined;
  'Is hidden?': DebuggerJsonValue | undefined;
};

const transform = (runtimeObject: GameData): RuntimeObjectData | null => {
  if (!isDebuggerJsonObject(runtimeObject)) return null;
  const runtimeObjectData: RuntimeObjectData = {
    'X position': runtimeObject.x,
    'Y position': runtimeObject.y,
    Angle: runtimeObject.angle,
    Layer: runtimeObject.layer,
    'Z order': runtimeObject.zOrder,
    'Is hidden?': runtimeObject.hidden,
  };
  // TODO: Improve check to have more robust type checking
  if (typeof runtimeObject._z !== 'undefined') {
    // 3D object
    runtimeObjectData['Z position'] = runtimeObject._z;
    runtimeObjectData['Rotation around X axis'] = runtimeObject._rotationX;
    runtimeObjectData['Rotation around Y axis'] = runtimeObject._rotationY;
    runtimeObjectData['Rotation around Z axis (Angle)'] =
      runtimeObjectData['Angle'];
    delete runtimeObjectData['Angle'];
  }
  return runtimeObjectData;
};

const handleEdit = (edit: InteractionProps, { onCall }: Props): boolean => {
  if (edit.name === 'X position') {
    onCall(['setX'], [parseFloat(String(edit.new_value))]);
  } else if (edit.name === 'Y position') {
    onCall(['setY'], [parseFloat(String(edit.new_value))]);
  } else if (edit.name === 'Z position') {
    onCall(['setZ'], [parseFloat(String(edit.new_value))]);
  } else if (edit.name === 'Rotation around X axis') {
    onCall(['setRotationX'], [parseFloat(String(edit.new_value))]);
  } else if (edit.name === 'Rotation around Y axis') {
    onCall(['setRotationY'], [parseFloat(String(edit.new_value))]);
  } else if (
    edit.name === 'Angle' ||
    edit.name === 'Rotation around Z axis (Angle)'
  ) {
    onCall(['setAngle'], [parseFloat(String(edit.new_value))]);
  } else if (edit.name === 'Layer') {
    onCall(['setLayer'], [edit.new_value]);
  } else if (edit.name === 'Z order') {
    onCall(['setZOrder'], [parseFloat(String(edit.new_value))]);
  } else if (edit.name === 'Is hidden?') {
    onCall(['hide'], [!!edit.new_value]);
  } else return false;

  return true;
};

const RuntimeObjectInspector = (props: Props): React.ReactNode => {
  const runtimeObject = isDebuggerJsonObject(props.runtimeObject)
    ? props.runtimeObject
    : null;
  const variablesContainer =
    runtimeObject && isDebuggerVariablesContainer(runtimeObject._variables)
      ? runtimeObject._variables
      : null;
  const timers =
    runtimeObject && isTimersHashtable(runtimeObject._timers)
      ? runtimeObject._timers
      : null;

  return (
    <React.Fragment>
      <Text>
        <Trans>General:</Trans>
      </Text>
      <ReactJsonView
        collapsed={false}
        name={false}
        src={transform(props.runtimeObject) || {}}
        enableClipboard={false}
        displayDataTypes={false}
        displayObjectSize={false}
        onEdit={(edit: InteractionProps) => handleEdit(edit, props)}
        groupArraysAfterLength={50}
        theme="monokai"
      />
      <Text>
        <Trans>Instance variables:</Trans>
      </Text>
      <VariablesContainerInspector
        variablesContainer={variablesContainer}
        // TODO: onEdit and onCall could benefit from a "forward" utility function
        // (can also be applied in DebuggerContent.js)
        onEdit={(path, newValue) =>
          props.onEdit(['_variables'].concat(path), newValue)
        }
        onCall={(path, args) => props.onCall(['_variables'].concat(path), args)}
      />
      <Text>
        <Trans>Timers:</Trans>
      </Text>
      <TimersInspector timers={timers} />
    </React.Fragment>
  );
};

export default RuntimeObjectInspector;
