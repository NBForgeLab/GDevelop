import * as React from 'react';

export type UnsavedChanges = {
  subscribe?: (listener: () => void) => () => void;
  hasUnsavedChanges: boolean;
  sealUnsavedChanges: () => void;
  triggerUnsavedChanges: () => void;
  getChangesCount: () => number;
  getTimeOfFirstChangeSinceLastSave: () => number | null;
};

const initialState: UnsavedChanges = {
  hasUnsavedChanges: false,
  sealUnsavedChanges: () => {},
  triggerUnsavedChanges: () => {},
  getChangesCount: () => 0,
  getTimeOfFirstChangeSinceLastSave: () => null,
};

const UnsavedChangesContext: React.Context<UnsavedChanges> =
  React.createContext<UnsavedChanges>(initialState);

export default UnsavedChangesContext;

type Props = {
  children?: React.ReactNode;
};

export const UnsavedChangesContextProvider = (
  props: Props
): React.ReactElement => {
  const [hasUnsavedChanges, setHasUnsavedChanges] =
    React.useState<boolean>(false);
  const changesCount = React.useRef<number>(0); // Cannot be stored in a state variable, otherwise it re-renders children at each change.
  const timeOfFirstChangeSinceLastSave = React.useRef<number | null>(null); // Cannot be stored in a state variable, otherwise it re-renders children at each change.

  const listeners = React.useRef(new Set<() => void>());
  const subscribe = React.useCallback((listener: () => void) => {
    listeners.current.add(listener);
    return () => {
      listeners.current.delete(listener);
    };
  }, []);

  const triggerUnsavedChanges = React.useCallback((): void => {
    if (changesCount.current === 0) {
      timeOfFirstChangeSinceLastSave.current = Date.now();
    }
    changesCount.current = changesCount.current + 1;
    setHasUnsavedChanges(true);
    listeners.current.forEach((listener) => listener());
  }, []);

  const sealUnsavedChanges = React.useCallback((): void => {
    changesCount.current = 0;
    timeOfFirstChangeSinceLastSave.current = null;
    setHasUnsavedChanges(false);
  }, []);

  const getChangesCount = React.useCallback(() => changesCount.current, []);
  const getTimeOfFirstChangeSinceLastSave = React.useCallback(
    () => timeOfFirstChangeSinceLastSave.current,
    []
  );

  const value = React.useMemo(
    () => ({
      hasUnsavedChanges,
      subscribe,
      triggerUnsavedChanges,
      sealUnsavedChanges,
      getChangesCount,
      getTimeOfFirstChangeSinceLastSave,
    }),
    [
      hasUnsavedChanges,
      subscribe,
      triggerUnsavedChanges,
      sealUnsavedChanges,
      getChangesCount,
      getTimeOfFirstChangeSinceLastSave,
    ]
  );

  return (
    <UnsavedChangesContext.Provider value={value}>
      {props.children}
    </UnsavedChangesContext.Provider>
  );
};
