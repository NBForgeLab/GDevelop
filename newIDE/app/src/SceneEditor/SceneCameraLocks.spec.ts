import {
  remapSceneCameraLocks,
  isSceneCameraLocked,
  updateSceneCameraLocks,
} from './SceneCameraLocks';

describe('SceneCamera local locks', () => {
  it('moves locks on rename and forgets deleted scenes in a batch', () => {
    const initial = { Day: ['a'], Night: ['a', 'b'], Third: ['c'] };
    const renamed = remapSceneCameraLocks(initial, new Map([['Day', 'Dawn']]));
    expect(renamed).toEqual({ Dawn: ['a'], Night: ['a', 'b'], Third: ['c'] });
    expect(
      remapSceneCameraLocks(
        renamed,
        new Map([
          ['Night', null],
          ['Dawn', null],
        ])
      )
    ).toEqual({ Third: ['c'] });
    expect(initial.Day).toEqual(['a']);
    expect(remapSceneCameraLocks(initial, new Map([['Other', null]]))).toBe(
      initial
    );
  });

  it('isolates copies with the same camera ID and keeps earlier preferences intact', () => {
    const day = updateSceneCameraLocks(undefined, 'Day', 'main', true);
    const both = updateSceneCameraLocks(day, 'Night', 'main', true);
    expect(isSceneCameraLocked(day, 'Night', 'main')).toBe(false);
    expect(isSceneCameraLocked(both, 'Night', 'main')).toBe(true);
    const unlocked = updateSceneCameraLocks(both, 'Day', 'main', false);
    expect(isSceneCameraLocked(unlocked, 'Day', 'main')).toBe(false);
    expect(isSceneCameraLocked(unlocked, 'Night', 'main')).toBe(true);
    expect(updateSceneCameraLocks(day, 'Day', 'main', true)).toBe(day);
    expect(updateSceneCameraLocks(unlocked, 'Night', 'main', false)).toEqual(
      {}
    );
  });
});
