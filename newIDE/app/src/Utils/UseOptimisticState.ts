import React from 'react';
import { useDebounce } from './UseDebounce';

/**
 * A hook to handle optimistic changes on a state, typically when making a debounced API
 * call based on said state. functionToDebounce must throw in case of error to ensure that
 * the states are well updated.
 */
export function useOptimisticState<T>(
  initialState: T,
  functionToDebounce: (newState: T) => Promise<void>
): [T, (newState: T) => void, (newState: T) => void];
export function useOptimisticState<T, Args>(
  initialState: T,
  functionToDebounce: (newState: T, args: Args) => Promise<void>
): [T, (newState: T, args: Args) => void, (newState: T) => void];
export function useOptimisticState<T, CallArgs extends Array<unknown>>(
  initialState: T,
  functionToDebounce: (newState: T, ...args: CallArgs) => Promise<void>
): [T, (newState: T, ...args: CallArgs) => void, (newState: T) => void] {
  const [state, setState] = React.useState<T>(initialState);
  const [pending, setPending] = React.useState<T | null>(null);
  const debouncedFunction = useDebounce(
    async (newState: T, ...args: CallArgs) => {
      try {
        await functionToDebounce(newState, ...args);
        setState(newState);
      } catch (error) {
        console.error(`Error while updating optimistic state: `, error);
      } finally {
        setPending(null);
      }
    },
    500
  );
  const setNewState = (newState: T, ...args: CallArgs) => {
    setPending(newState);
    debouncedFunction(newState, ...args);
  };
  return [pending !== null ? pending : state, setNewState, setState];
}
