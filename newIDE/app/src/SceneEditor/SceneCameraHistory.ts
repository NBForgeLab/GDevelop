import { serializeToJSObject } from '../Utils/Serializer';
import withTemporaryResource from '../Utils/WithTemporaryResource';

const gd: libGDevelop = global.gd;

// Keep native defaults absent. In particular, an omitted pose means fit to
// the game area, which is different from a camera placed at the origin.
export type SceneCameraSnapshot = {
  activeSceneCameraId: string;
  sceneCameras: Array<{
    persistentUuid: string;
    name: string;
    orthographic: boolean;
    fieldOfView: number;
    nearPlane: number;
    farPlane: number;
    zoom?: number;
    orthographicExtent?: number;
    x?: number;
    y?: number;
    z?: number;
    rotationX?: number;
    rotationY?: number;
    rotationZ?: number;
  }>;
};

export type SceneCameraChange = {
  kind: 'cameras';
  replacements?: { from: string; to: string; paths: string[] };
  before: SceneCameraSnapshot;
  after: SceneCameraSnapshot;
};

export const captureSceneCameras = (layout: gdLayout): SceneCameraSnapshot => {
  // Project files omit empty lists, but a hot reload must explicitly clear them.
  if (!layout.getSceneCamerasCount()) {
    return { activeSceneCameraId: '', sceneCameras: [] };
  }
  return serializeToJSObject<SceneCameraSnapshot>(
    layout,
    'serializeSceneCamerasTo'
  );
};

export const applySceneCameraEdit = (
  layout: gdLayout,
  apply: () => boolean,
  onChanged: (change: SceneCameraChange) => void
): boolean => {
  const before = captureSceneCameras(layout);
  if (!apply()) return false;
  const after = captureSceneCameras(layout);
  if (JSON.stringify(before) !== JSON.stringify(after)) {
    onChanged({ kind: 'cameras', before, after });
  }
  return true;
};

export const restoreSceneCameras = (
  layout: gdLayout,
  snapshot: SceneCameraSnapshot
) => {
  // The native reader validates the entire replacement before swapping lists.
  // Check its result before the caller advances the history cursor.
  withTemporaryResource(gd.Serializer.fromJSObject(snapshot), (element) => {
    if (!layout.unserializeSceneCamerasFrom(element)) {
      throw new Error('Cannot restore the scene cameras.');
    }
  });
};
