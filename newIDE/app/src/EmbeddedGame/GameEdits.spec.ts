import { applyEdit, stageEdit, type LiveObject } from './GameEdits';
const measure = (): [number, number, number] => [110, 90, 70];
const live: LiveObject = {
  uuid: 'origin',
  name: 'Box',
  id: 19,
  values: { x: 345, y: 132, angle: 70, z: 12 },
};
const instance = () =>
  ({
    getPersistentUuid: () => live.uuid,
    getObjectName: () => live.name,
    isLocked: () => false,
    isSealed: () => false,
    setHasCustomSize: jest.fn(),
    setCustomWidth: jest.fn(),
    setCustomHeight: jest.fn(),
    setX: jest.fn(),
    setY: jest.fn(),
    setZ: jest.fn(),
    setAngle: jest.fn(),
  }) as unknown as gdInitialInstance;
it('applies deliberate edits without baking simulated movement into the scene', () => {
  const i = instance();
  const change = stageEdit(undefined, live, 'z', 34);
  expect(applyEdit(i, live, change, measure)).toBe(true);
  expect(i.setZ).toHaveBeenCalledWith(34);
  expect(i.setX).not.toHaveBeenCalled();
  expect(i.setY).not.toHaveBeenCalled();
  expect(i.setAngle).not.toHaveBeenCalled();
});
it('retains the pre-edit value and forgets reverted fields', () => {
  const change = stageEdit(undefined, live, 'x', 50);
  const again = stageEdit(
    change,
    { ...live, values: { ...live.values, x: 50 } },
    'x',
    150
  );
  expect(again.before.x).toBe(345);
  expect(stageEdit(again, live, 'x', 345)).toEqual({ before: {}, after: {} });
});
it('rejects spawned, mismatched, locked and invalid edits atomically', () => {
  const i = instance();
  const change = stageEdit(undefined, live, 'x', 50);
  for (const uuid of [null, '', 'other'])
    expect(applyEdit(i, { ...live, uuid }, change, measure)).toBe(false);
  expect(
    applyEdit(i, live, { ...change, after: { x: 10, z: NaN } }, measure)
  ).toBe(false);
  i.isLocked = () => true;
  expect(applyEdit(i, live, change, measure)).toBe(false);
  expect(i.setX).not.toHaveBeenCalled();
});

it('uses authored height when applying a width change to a simulated object', () => {
  const i = instance();
  expect(
    applyEdit(
      i,
      { ...live, values: { ...live.values, height: 300 } },
      { before: { width: 110 }, after: { width: 250 } },
      measure
    )
  ).toBe(true);
  expect(i.setCustomWidth).toHaveBeenCalledWith(250);
  expect(i.setCustomHeight).toHaveBeenCalledWith(90);
  expect(i.setHasCustomSize).toHaveBeenCalledWith(true);
});
