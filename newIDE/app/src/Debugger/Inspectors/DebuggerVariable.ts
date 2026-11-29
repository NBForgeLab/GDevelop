import mapValues from 'lodash/mapValues';
import { isRecord } from '../DebuggerTypes';

// This mirrors the internals of gdjs.Variable.
export type DebuggerVariable = {
  _type: 'string' | 'number' | 'boolean' | 'structure' | 'array';
  _str: string;
  _value: number;
  _bool: boolean;
  _children: {
    [key: string]: DebuggerVariable | string;
  };
  _childrenArray: Array<DebuggerVariable | string>;
};

// This mirrors the internals of gdjs.VariablesContainer.
export type DebuggerVariablesContainer = {
  _variables: {
    items: {
      [key: string]: DebuggerVariable | string;
    };
  };
};

type TransformedVariableObject = {
  type: DebuggerVariable['_type'];
  value:
    | null
    | string
    | number
    | boolean
    | { [key: string]: TransformedVariable }
    | Array<TransformedVariable>;
};

export type TransformedVariable = null | string | TransformedVariableObject;

// The runtime debugger client replaces anything nested too deeply by this string.
const maxDepthReachedPlaceholder = '[Max depth reached]';
export const tooDeeplyNestedMessage =
  '[Too deeply nested to be displayed in the debugger]';

const isTruncated = (value: unknown): value is string =>
  value === maxDepthReachedPlaceholder;

const isDebuggerVariable = (value: unknown): value is DebuggerVariable =>
  isRecord(value) && typeof value._type === 'string';

export const isDebuggerVariablesContainer = (
  value: unknown
): value is DebuggerVariablesContainer =>
  isRecord(value) &&
  isRecord(value._variables) &&
  isRecord(value._variables.items) &&
  Object.values(value._variables.items).every(
    (item) => typeof item === 'string' || isDebuggerVariable(item)
  );

export const transformVariable = (
  variable: DebuggerVariable | string
): TransformedVariable => {
  if (!variable) return null;
  if (typeof variable !== 'object' || isTruncated(variable._type))
    return tooDeeplyNestedMessage;

  const transformedVariable: TransformedVariableObject = {
    type: variable._type,
    value: null,
  };

  if (variable._type === 'string') transformedVariable.value = variable._str;
  else if (variable._type === 'number')
    transformedVariable.value = variable._value;
  else if (variable._type === 'boolean')
    transformedVariable.value = variable._bool;
  else if (variable._type === 'structure')
    transformedVariable.value = isTruncated(variable._children)
      ? tooDeeplyNestedMessage
      : mapValues(variable._children, transformVariable);
  else if (variable._type === 'array')
    transformedVariable.value = isTruncated(variable._childrenArray)
      ? tooDeeplyNestedMessage
      : variable._childrenArray.map(transformVariable);

  return transformedVariable;
};

export const transformVariablesContainer = (
  variablesContainer: DebuggerVariablesContainer
): null | {
  [key: string]: TransformedVariable;
} => {
  if (
    !variablesContainer ||
    !variablesContainer._variables ||
    !variablesContainer._variables.items
  )
    return null;

  return mapValues(variablesContainer._variables.items, transformVariable);
};
