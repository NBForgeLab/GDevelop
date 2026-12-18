import type { SceneCameraChange } from './SceneCameraHistory';
import type { CameraPose } from './SceneCameraCommands';
import * as React from 'react';

export type CameraView = {
  focusCamera: (pose: CameraPose) => void;
  viewPose: () => CameraPose;
  navigate: (id: string, pilot: boolean) => void;
};

// Kept by the scene tab so collapsing the inspector or switching to object
// properties never changes the selection or the authored starting camera.
export const SceneCameraSelection = React.createContext<{
  viewport: { current: CameraView | null };
  pickCamera: (id: string) => void;
  onCameraChanged: (change: SceneCameraChange) => void;
  selected: string;
  picked: number;
  visible: boolean;
  exact: boolean;
  setVisible: (visible: boolean) => void;
  setExact: (exact: boolean) => void;
  setSelected: (id: string) => void;
} | null>(null);
