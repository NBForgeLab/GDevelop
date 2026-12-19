export type Transform = {
  x: number;
  y: number;
  angle: number;
  z?: number;
  rotationX?: number;
  rotationY?: number;
  width?: number;
  height?: number;
  depth?: number;
};
export type Field = keyof Transform;
export type LiveObject = {
  name: string;
  id: number;
  uuid: string | null;
  values: Transform;
};
export type Pending = { before: Partial<Transform>; after: Partial<Transform> };

export function stageEdit(
  pending: Pending | undefined,
  object: LiveObject,
  field: Field,
  value: number
): Pending {
  const before = { ...pending?.before },
    after = { ...pending?.after };
  if (before[field] === undefined) before[field] = object.values[field];
  if (value === before[field]) {
    delete before[field];
    delete after[field];
  } else after[field] = value;
  return { before, after };
}

export type Measure = (instance: gdInitialInstance) => [number, number, number];

// Only fields deliberately changed by the user can enter the project.
// Physics, animation and events can move every other coordinate between steps.
export function applyEdit(
  instance: gdInitialInstance,
  object: LiveObject,
  edit: Pending,
  measure: Measure
) {
  if (
    !object.uuid ||
    object.uuid !== instance.getPersistentUuid() ||
    object.name !== instance.getObjectName() ||
    instance.isLocked() ||
    instance.isSealed()
  )
    return false;
  const v = edit.after;
  if (!Object.keys(v).length || !Object.values(v).every(Number.isFinite))
    return false;
  if ([v.width, v.height, v.depth].some((n) => n !== undefined && n <= 0))
    return false;
  if (v.width !== undefined || v.height !== undefined) {
    const [width, height] = measure(instance);
    const w = v.width ?? width,
      h = v.height ?? height;
    if (!(w > 0 && h > 0)) return false;
    instance.setHasCustomSize(true);
    instance.setCustomWidth(w);
    instance.setCustomHeight(h);
  }
  if (v.depth !== undefined) {
    instance.setHasCustomDepth(true);
    instance.setCustomDepth(v.depth);
  }
  if (v.x !== undefined) instance.setX(v.x);
  if (v.y !== undefined) instance.setY(v.y);
  if (v.z !== undefined) instance.setZ(v.z);
  if (v.angle !== undefined) instance.setAngle(v.angle);
  if (v.rotationX !== undefined) instance.setRotationX(v.rotationX);
  if (v.rotationY !== undefined) instance.setRotationY(v.rotationY);
  return true;
}
