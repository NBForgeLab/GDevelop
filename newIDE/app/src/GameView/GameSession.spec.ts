import { GameSession, GameUpdates, GameRun } from './GameSession';

describe('Game sync', () => {
  beforeEach(() => {
    jest.useFakeTimers();
  });
  afterEach(() => {
    jest.useRealTimers();
  });

  it('waits for exports before removing only the closed run', async () => {
    const run = new GameRun();
    const cleanup = jest.fn(async () => {});
    let resolve!: () => void;
    const writing = new Promise<void>((done) => {
      resolve = done;
    });
    const exportJob = run.export(async () => {
      await writing;
      run.onCleanup(cleanup);
    });
    const closed = run.close();
    expect(cleanup).not.toHaveBeenCalled();
    resolve();
    await Promise.all([exportJob, closed]);
    await run.close();
    expect(cleanup).toHaveBeenCalledTimes(1);
  });

  it('coalesces bursts and waits for the current update to finish', async () => {
    let finish!: () => void;
    const pending = new Promise<void>((resolve) => {
      finish = resolve;
    });
    const reload = jest.fn(() => pending);
    const queue = new GameUpdates(reload, jest.fn());
    queue.request();
    queue.request();
    jest.advanceTimersByTime(300);
    expect(reload).toHaveBeenCalledTimes(1);
    queue.request();
    queue.request();
    jest.advanceTimersByTime(1000);
    expect(reload).toHaveBeenCalledTimes(1);
    finish();
    await pending;
    jest.advanceTimersByTime(300);
    expect(reload).toHaveBeenCalledTimes(2);
    queue.dispose();
  });
  it('cancels queued exports on closing the tab', () => {
    const reload = jest.fn();
    const queue = new GameUpdates(reload, jest.fn());
    queue.request();
    queue.dispose();
    jest.runOnlyPendingTimers();
    expect(reload).not.toHaveBeenCalled();
  });
  it('allows a later edit to recover after a failed export', async () => {
    const error = new Error('Invalid event');
    const failed = jest.fn();
    const reload = jest
      .fn()
      .mockRejectedValueOnce(error)
      .mockResolvedValue(undefined);
    const queue = new GameUpdates(reload, failed);
    queue.request();
    jest.advanceTimersByTime(300);
    await Promise.resolve();
    expect(failed).toHaveBeenCalledWith(error);
    queue.request();
    jest.advanceTimersByTime(300);
    expect(reload).toHaveBeenCalledTimes(2);
    queue.dispose();
  });
  it('batches resource changes without dropping edits made during export', () => {
    const session = new GameSession();
    const request = jest.fn();
    const off = session.subscribeResources(request);
    session.resourcesChanged(['a', 'b', 'a']);
    const first = session.takeResourceChanges();
    session.resourcesChanged(['a']);
    expect(first).toEqual(['a', 'b']);
    expect(session.takeResourceChanges()).toEqual(['a']);
    expect(request).toHaveBeenCalledTimes(2);
    off();
  });

  it('keeps paused inspectors isolated across scene tabs', () => {
    const first = new GameSession(),
      second = new GameSession();
    const changed = jest.fn();
    const off = first.subscribe(changed);
    const panel = () => 'Scene A';
    first.publish(panel);
    expect(first.snapshot()).toBe(panel);
    expect(second.snapshot()).toBeNull();
    off();
    first.publish(null);
    expect(changed).toHaveBeenCalledTimes(1);
  });
});
