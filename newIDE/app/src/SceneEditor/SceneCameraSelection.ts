import * as React from 'react';

// Kept by the scene tab so collapsing the inspector or switching to object
// properties never changes the selection or the authored starting camera.
export const SceneCameraSelection = React.createContext<{
  selected: string;
  picked: number;
  visible: boolean;
  exact: boolean;
  setVisible: (visible: boolean) => void;
  setExact: (exact: boolean) => void;
  setSelected: (id: string) => void;
} | null>(null);
