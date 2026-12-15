import {
  serializeToJSObject,
  unserializeFromJSObject,
} from '../Utils/Serializer';

export const captureEnvironment = (layout: gdLayout) => {
  return {
    environmentId: layout.getEnvironmentId(),
    effects: serializeToJSObject(layout.getEnvironmentEffects()),
  };
};

type EnvironmentSnapshot = ReturnType<typeof captureEnvironment>;
export type EnvironmentChange = {
  kind: 'environment';
  before: EnvironmentSnapshot;
  after: EnvironmentSnapshot;
};

export const restoreEnvironment = (
  layout: gdLayout,
  snapshot: EnvironmentSnapshot,
  project?: gdProject,
  previous?: EnvironmentSnapshot
) => {
  // Rejoining a profile must not overwrite changes made in another scene.
  const switching = layout.getEnvironmentId() !== snapshot.environmentId;
  if (switching) {
    if (!snapshot.environmentId) layout.makeEnvironmentLocal();
    else if (!project?.linkEnvironment(layout, snapshot.environmentId))
      throw new Error('Cannot restore a removed project environment.');
  }
  if (
    (!switching || !snapshot.environmentId) &&
    (!previous ||
      switching ||
      JSON.stringify(previous.effects) !== JSON.stringify(snapshot.effects))
  ) {
    unserializeFromJSObject(layout.getEnvironmentEffects(), snapshot.effects);
  }
};

// Project-scoped notifications keep independent scene tabs from undoing
// shared edits against a stale copy of the effects.
type Listener = (id: string) => void;
const listeners = new Map<number, Set<Listener>>();
export const observeEnvironment = (project: gdProject, listener: Listener) => {
  const key = project.ptr;
  const group = listeners.get(key) || new Set<Listener>();
  group.add(listener);
  listeners.set(key, group);
  return () => {
    group.delete(listener);
    if (!group.size) listeners.delete(key);
  };
};
export const notifyEnvironment = (
  project: gdProject,
  id: string,
  source: Listener
) => {
  listeners.get(project.ptr)?.forEach((listener) => {
    if (listener !== source) listener(id);
  });
};
