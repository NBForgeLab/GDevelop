import React from 'react';
import { type I18n as I18nType } from '@lingui/core';
import { useDebounce } from './UseDebounce';

/**
 * A hook to handle optimistic changes on a state, typically when making a debounced API
 * call based on said state. functionToDebounce must throw in case of error to ensure that
 * the states are well updated.
 */
export const useOptimisticState = <T, Args = I18nType>(
  initialState: T,
  functionToDebounce: (newState: T, args: Args) => Promise<void>
): [T, (t: T, arg1?: Args) => void, (t: T) => void] => {
  const [state, setState] = React.useState<T>(initialState);
  const [pending, setPending] = React.useState<T | null>(null);
  const debouncedFunction = useDebounce(async (newState: T, args: Args) => {
    try {
      await functionToDebounce(newState, args);
      setState(newState);
    } catch (error) {
      console.error(`Error while updating optimistic state: `, error);
    } finally {
      setPending(null);
    }
  }, 500);
  const setNewState = (newState: T, args?: Args) => {
    setPending(newState);
    debouncedFunction(newState, args as Args);
  };
  return [pending !== null ? pending : state, setNewState, setState];
};
