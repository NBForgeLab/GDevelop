import * as React from 'react';
import ReactJsonView from 'react-json-view';
import { isRecord } from '../DebuggerTypes';

// This mirrors the internals of gdjs.Timer.
type Timer = {
  _name: string;
  _time: number;
  _paused: boolean;
};

// This mirrors the internals of Hashtable<gdjs.Timer>.
export type TimersHashtable = {
  items: {
    [timerName: string]: Timer | string;
  };
};

const isTimer = (value: unknown): value is Timer =>
  isRecord(value) &&
  typeof value._name === 'string' &&
  typeof value._time === 'number' &&
  typeof value._paused === 'boolean';

export const isTimersHashtable = (value: unknown): value is TimersHashtable =>
  isRecord(value) &&
  isRecord(value.items) &&
  Object.values(value.items).every(
    (item) => typeof item === 'string' || isTimer(item)
  );

const transform = (timersHashtable: TimersHashtable) => {
  if (!timersHashtable) return null;
  return Object.entries(timersHashtable.items)
    .filter((entry): entry is [string, Timer] => isTimer(entry[1]))
    .map(([, timer]) => ({
      'Timer name': timer._name,
      'Time (in seconds)': timer._time / 1000,
      'Is paused': timer._paused,
    }));
};

type Props = {
  timers: TimersHashtable | null | undefined;
};

const TimersInspector = (props: Props): React.ReactNode => (
  <ReactJsonView
    collapsed={false}
    name={false}
    src={(props.timers && transform(props.timers)) || {}}
    enableClipboard={false}
    displayDataTypes={false}
    displayObjectSize={false}
    groupArraysAfterLength={50}
    theme="monokai"
    // TODO: Add possibility to edit a timer data
  />
);

export default TimersInspector;
