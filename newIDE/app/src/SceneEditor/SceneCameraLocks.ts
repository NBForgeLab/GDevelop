/** Kept in local project preferences. Scene copies can share camera UUIDs. */
export type SceneCameraLocks = Readonly<Record<string, readonly string[]>>;

export const isSceneCameraLocked = (
  locks: SceneCameraLocks | undefined,
  sceneName: string,
  cameraId: string
): boolean => {
  const ids = locks?.[sceneName];
  return Array.isArray(ids) && ids.includes(cameraId);
};

export const updateSceneCameraLocks = (
  locks: SceneCameraLocks = {},
  sceneName: string,
  cameraId: string,
  locked: boolean
): SceneCameraLocks => {
  if (isSceneCameraLocked(locks, sceneName, cameraId) === locked) return locks;
  const existing = locks[sceneName];
  const ids = Array.isArray(existing) ? existing : [];
  const next = locked
    ? [...ids, cameraId]
    : ids.filter((id) => id !== cameraId);
  const updated = { ...locks, [sceneName]: next };
  if (!next.length) delete updated[sceneName];
  return updated;
};

/** Apply a rename or a batch of deletions to project-local lock preferences. */
export const remapSceneCameraLocks = (
  locks: SceneCameraLocks,
  changes: ReadonlyMap<string, string | null>
): SceneCameraLocks => {
  const entries = Object.entries(locks);
  if (!entries.some(([name]) => changes.has(name))) return locks;
  return Object.fromEntries(
    entries.flatMap(([name, ids]) => {
      const next = changes.get(name);
      return next === null ? [] : [[next ?? name, ids] as const];
    })
  );
};
