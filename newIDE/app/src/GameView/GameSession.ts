import type { I18n } from '@lingui/core';
import type { ReactNode } from 'react';
import { makeTimestampedId } from '../Utils/TimestampedId';

export type Inspector = ((i18n: I18n) => ReactNode) | null;

// The viewport and the Properties panel can be mounted in separate panes.
// Keep the inspector bound to this scene tab even when a pane is collapsed.
export class GameSession {
  private readonly changedResources = new Set<string>();
  private readonly resourceListeners = new Set<() => void>();

  subscribeResources(listener: () => void) {
    this.resourceListeners.add(listener);
    if (this.changedResources.size) listener();
    return () => {
      this.resourceListeners.delete(listener);
    };
  }
  restoreResourceChanges(names: string[]) {
    names.forEach((name) => this.changedResources.add(name));
  }
  resourcesChanged(names: string[]) {
    if (!names.length) return;
    this.restoreResourceChanges(names);
    this.resourceListeners.forEach((listener) => listener());
  }
  takeResourceChanges() {
    const names = Array.from(this.changedResources);
    this.changedResources.clear();
    return names;
  }

  private inspector: Inspector = null;
  private listeners = new Set<() => void>();
  snapshot = () => this.inspector;
  subscribe = (listener: () => void) => {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  };
  publish(inspector: Inspector) {
    if (this.inspector === inspector) return;
    this.inspector = inspector;
    this.listeners.forEach((listener) => listener());
  }
}

// A restart can unmount the frame while an export is still writing to disk.
// Each run owns a different directory until all of its writes finish.
export class GameRun {
  readonly id = makeTimestampedId();
  private pending = new Set<Promise<void>>();
  private closing: Promise<void> | null = null;
  private cleanup?: () => Promise<void>;

  onCleanup = (cleanup: () => Promise<void>) => {
    this.cleanup = cleanup;
  };

  async export(write: () => Promise<void>) {
    if (this.closing)
      throw new Error('Cannot export to a closed game preview.');
    const pending = write();
    this.pending.add(pending);
    try {
      await pending;
    } finally {
      this.pending.delete(pending);
    }
  }

  close(): Promise<void> {
    return (this.closing ??= this.dispose());
  }

  private async dispose() {
    // Export errors are reported by the caller. Failed exports also need cleanup.
    await Promise.allSettled(Array.from(this.pending));
    await this.cleanup?.();
  }
}

// A single writer owns the preview directory through both export and
// application of the update. Multiple edits during a reload need one more pass.
export class GameUpdates {
  private dirty = false;
  private busy = false;
  private timer: ReturnType<typeof setTimeout> | null = null;
  private disposed = false;
  constructor(
    private reload: () => Promise<void>,
    private failed: (reason: unknown) => void
  ) {}
  request = () => {
    if (this.disposed) return;
    this.dirty = true;
    if (this.busy) return;
    if (this.timer) clearTimeout(this.timer);
    this.timer = setTimeout(this.flush, 300);
  };
  private flush = async () => {
    this.timer = null;
    if (!this.dirty || this.disposed || this.busy) return;
    this.dirty = false;
    this.busy = true;
    try {
      await this.reload();
    } catch (error) {
      if (!this.disposed) this.failed(error);
    } finally {
      this.busy = false;
      if (this.dirty) this.request();
    }
  };
  dispose() {
    this.disposed = true;
    if (this.timer) clearTimeout(this.timer);
  }
}
