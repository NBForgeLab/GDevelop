import { focusPosition } from './GameGizmo';
import GizmoOptions from '../InstancesEditor/Spatial/GizmoOptions';
import GameGizmo, { type Projection } from './GameGizmo';
import type { Tool } from '../InstancesEditor/Spatial/Transform';
import icons from '../InstancesEditor/Spatial/SpatialToolbar.module.css';
import CompactPropertiesEditor from '../CompactPropertiesEditor';
import { transformField } from '../InstancesEditor/CompactInstancePropertiesEditor/TransformField';
import type { Schema } from '../PropertiesEditor/PropertiesEditorSchema';
import UnsavedChangesContext from '../MainFrame/UnsavedChangesContext';
import { GameRun, GameSession, GameUpdates } from './GameSession';
import Cross from '../UI/CustomSvgIcons/Cross';
import Stop from '../UI/CustomSvgIcons/Stop';
import Play from '../UI/CustomSvgIcons/Play';
import Refresh from '../UI/CustomSvgIcons/Refresh';
import SkipForward from '../UI/CustomSvgIcons/SkipForward';
import Check from '../UI/CustomSvgIcons/Check';
import CenterFocusStrong from '@material-ui/icons/CenterFocusStrong';
import Undo from '../UI/CustomSvgIcons/Undo';
import NetworkSynchronized from '../UI/CustomSvgIcons/NetworkSynchronized';
import NetworkNotSynchronized from '../UI/CustomSvgIcons/NetworkNotSynchronized';
import { Trans } from '@lingui/macro';
import * as React from 'react';
import type { LaunchPreviewOptions } from '../ExportAndShare/PreviewLauncher';
import type { InstancesEditorPropsWithoutSizeAndScroll } from '../InstancesEditor';
import { getInstanceInLayoutWithPersistentUuid } from '../Utils/Layout';
import {
  applyEdit,
  type Transform,
  stageEdit,
  type Measure,
  type Field,
  type LiveObject,
  type Pending,
} from './GameEdits';
import css from './GameView.module.css';
export { GameSession } from './GameSession';

function Action({
  label,
  children,
  ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement> & { label: string }) {
  return (
    <button type="button" title={label} aria-label={label} {...props}>
      {children}
    </button>
  );
}
type View = {
  session: GameSession;
  visible: boolean;
  active: boolean;
  sceneName: string;
  externalLayoutName: string | null;
  stop: () => void;
};
export const GameViewContext = React.createContext<View | null>(null);
export const GameLaunchContext = React.createContext<
  ((options: LaunchPreviewOptions) => Promise<void>) | null
>(null);
type Status = {
  picked?: number;
  scene: string;
  paused: boolean;
  generation: number;
  objects: LiveObject[];
};

export function GameView({
  editor,
  measure,
  view,
}: {
  editor: InstancesEditorPropsWithoutSizeAndScroll;
  measure: Measure;
  view: View;
}) {
  const launch = React.useContext(GameLaunchContext);
  const { initialInstances } = editor;
  const launchRef = React.useRef(launch);
  launchRef.current = launch;
  const { session, sceneName, externalLayoutName, stop } = view;
  const visible = view.active && view.visible;
  const [url, setUrl] = React.useState('');
  const [error, setError] = React.useState('');
  const [connected, setConnected] = React.useState(false);
  const [status, setStatus] = React.useState<Status | null>(null);
  const [sceneRevision, refreshScene] = React.useReducer((n) => n + 1, 0);
  const [live, setLive] = React.useState(true);
  const [updating, setUpdating] = React.useState(false);
  const acknowledge = React.useRef<((failed?: string) => void) | null>(null);
  const { subscribe } = React.useContext(UnsavedChangesContext);
  const updates = React.useRef<GameUpdates | null>(null);
  const hasStatus = !!status;

  const [projection, setProjection] = React.useState<Projection | null>(null);
  const [tool, setTool] = React.useState<Tool>('Move');
  const [selected, select] = React.useState<number | null>(null);
  const [edits, setEdits] = React.useState<Map<number, Pending>>(new Map());
  const [attempt, restart] = React.useReducer((i: number) => i + 1, 0);
  const runRef = React.useRef<GameRun | null>(null);
  const frame = React.useRef<HTMLIFrameElement>(null);
  const press = React.useRef<{
    id: number;
    x: number;
    y: number;
    button: number;
  } | null>(null);
  const keys = React.useRef(new Set<string>());
  const startMoving = React.useRef<(() => void) | null>(null);
  const port = React.useRef<MessagePort | null>(null);
  const send = React.useCallback(
    (kind: string, options: Record<string, unknown> = {}) =>
      port.current?.postMessage({ kind, ...options }),
    []
  );
  React.useEffect(() => {
    const run = new GameRun();
    runRef.current = run;
    setUpdating(false);
    let current = true,
      delivered = false;
    setUrl('');
    setStatus(null);
    setConnected(false);
    setError('');
    setEdits(new Map());
    select(null);
    const start = async () => {
      try {
        await run.export(async () => {
          await launchRef.current?.({
            numberOfWindows: 0,
            shouldGenerateScenesEventsCode: true,
            gameView: {
              sessionId: run.id,
              onCleanup: run.onCleanup,
              sceneName,
              externalLayoutName,
              onReady: (location) => {
                if (!current) return;
                delivered = true;
                setUrl(location + '?gameView=' + run.id);
              },
            },
          });
        });
        if (current && !delivered)
          setError(
            'Could not start the game. Check the project diagnostics and try again.'
          );
      } catch (e) {
        if (current) setError(String(e));
      }
    };
    void start();
    return () => {
      current = false;
      runRef.current = null;
      void run
        .close()
        .catch((error) =>
          console.error('Failed to remove game preview', error)
        );
      port.current?.close();
      port.current = null;
      acknowledge.current?.();
      acknowledge.current = null;
    };
  }, [session, attempt, sceneName, externalLayoutName]);
  React.useLayoutEffect(() => {
    if (!url) return;
    const expected = new URL(url, window.location.href);
    const session = expected.searchParams.get('gameView');
    const connect = (event: MessageEvent) => {
      if (
        event.source !== frame.current?.contentWindow ||
        (expected.protocol !== 'file:' && event.origin !== expected.origin) ||
        event.data?.type !== 'gameViewReady' ||
        event.data.session !== session ||
        !event.ports[0]
      )
        return;
      port.current?.close();
      const channel = event.ports[0];
      port.current = channel;
      setConnected(true);
      setError('');
      let generation = 0;
      channel.onmessage = ({
        data,
      }: MessageEvent<
        Status & {
          projection?: Projection | null;
          edited?: LiveObject[];
          reloaded?: boolean;
          failed?: string;
        }
      >) => {
        if (port.current !== channel) return;
        if (data.edited && data.generation === generation) {
          const editsById = new Map(data.edited.map((item) => [item.id, item]));
          setStatus(
            (previous) =>
              previous && {
                ...previous,
                objects: previous.objects.map(
                  (item) => editsById.get(item.id) ?? item
                ),
              }
          );
        }
        if (data.projection !== undefined) {
          setProjection(data.projection);
          return;
        }
        if (data.reloaded) {
          acknowledge.current?.(data.failed);
          acknowledge.current = null;
          return;
        }
        if (data.failed) {
          setError(data.failed);
          return;
        }
        if (data.generation !== generation) {
          generation = data.generation;
          setEdits(new Map());
          select(null);
        }
        if (data.picked !== undefined) select(data.picked);
        setStatus(data);
        refreshScene();
      };
      frame.current?.focus();
    };
    window.addEventListener('message', connect);
    return () => window.removeEventListener('message', connect);
  }, [url]);
  React.useEffect(() => {
    if (!url || connected) return;
    const timeout = setTimeout(
      () => setError('The game did not connect to the inspector.'),
      60000
    );
    return () => clearTimeout(timeout);
  }, [url, connected]);
  React.useEffect(() => {
    if (!visible && status && !status.paused) send('pause');
  }, [visible, status, send]);
  const pendingUpdate = React.useRef(false);
  React.useEffect(() => {
    const request = () => {
      pendingUpdate.current = true;
      updates.current?.request();
    };
    const unsubscribe = subscribe?.(request);
    const off = session.subscribeResources(request);
    return () => {
      unsubscribe?.();
      off();
    };
  }, [subscribe, session]);
  React.useEffect(() => {
    const run = runRef.current;
    if (!run || !live || !hasStatus || !port.current) return;
    const channel = port.current;
    const queue = new GameUpdates(
      async () => {
        pendingUpdate.current = false;
        const changedResourceNames = session.takeResourceChanges();
        setUpdating(true);
        setError('');
        try {
          let delivered = false;
          let complete: Promise<string | undefined> | undefined;
          await run.export(async () => {
            await launchRef.current?.({
              numberOfWindows: 0,
              hotReload: true,
              shouldGenerateScenesEventsCode: true,
              gameView: {
                sceneName,
                externalLayoutName,
                sessionId: run.id,
                onReady: () => {
                  throw new Error('Expected an incremental Game update.');
                },
                onUpdate: (update) => {
                  if (port.current !== channel) return;
                  delivered = true;
                  complete = new Promise((resolve) => {
                    acknowledge.current = resolve;
                  });
                  channel.postMessage({
                    kind: 'reload',
                    update,
                    changedResourceNames,
                  });
                },
              },
            });
          });
          if (port.current !== channel) return;
          if (!delivered)
            throw new Error('Game sync failed. Check the project diagnostics.');
          const failed = await complete;
          if (failed) throw new Error(failed);
        } catch (error) {
          session.restoreResourceChanges(changedResourceNames);
          throw error;
        } finally {
          if (port.current === channel) setUpdating(false);
        }
      },
      (reason) => {
        pendingUpdate.current = true;
        setError(String(reason));
      }
    );
    updates.current = queue;
    if (pendingUpdate.current) queue.request();
    return () => {
      queue.dispose();
      updates.current = null;
    };
  }, [hasStatus, attempt, live, sceneName, externalLayoutName, session]);
  const object =
    status?.objects.find((o) => o.id === selected) || status?.objects[0];
  const spatialId =
    object?.values.z !== undefined && visible && status?.paused
      ? object.id
      : null;
  React.useEffect(() => {
    if (spatialId === null) {
      setProjection(null);
      return;
    }
    send('projectSelection', { id: spatialId });
  }, [sceneRevision, spatialId, send]);
  React.useEffect(() => {
    if (spatialId === null || !frame.current) return;
    const observer = new ResizeObserver(() =>
      send('projectSelection', { id: spatialId })
    );
    observer.observe(frame.current);
    return () => observer.disconnect();
  }, [spatialId, send]);
  const pending = object && edits.get(object.id);
  const original =
    object?.uuid && status?.scene === sceneName
      ? getInstanceInLayoutWithPersistentUuid(
          editor.initialInstances,
          object.uuid
        )
      : null;
  const editable =
    original &&
    !original.isLocked() &&
    !original.isSealed() &&
    !editor.layersContainer.getLayer(original.getLayer()).isLocked() &&
    original.getObjectName() === object?.name;
  function change(values: Partial<Transform>) {
    if (!object || !Object.values(values).every(Number.isFinite)) return;
    setEdits((current) => {
      let next = current.get(object.id);
      for (const field of Object.keys(values) as Field[])
        next = stageEdit(next, object, field, values[field]!);
      return next ? new Map(current).set(object.id, next) : current;
    });
    send('edit', {
      scene: status?.scene,
      id: object.id,
      edits: [{ id: object.id, name: object.name, values }],
    });
  }
  function finish(save: boolean) {
    if (!object || !pending) return;
    if (save) {
      if (!object.uuid || !editable) return;
      const instance = getInstanceInLayoutWithPersistentUuid(
        initialInstances,
        object.uuid
      );
      if (!instance || !applyEdit(instance, object, pending, measure)) return;
      editor.onInstancesMoved([instance]);
    } else
      send('edit', {
        scene: status?.scene,
        id: object.id,
        edits: [{ ...object, values: pending.before }],
      });
    const next = new Map(edits);
    next.delete(object.id);
    setEdits(next);
  }
  const motion = React.useCallback(
    (
      forward = 0,
      right = 0,
      up = 0,
      lookX = 0,
      lookY = 0,
      orbit = false,
      pan = false
    ) =>
      send('camera', {
        id: spatialId,
        motion: { forward, right, up, lookX, lookY, orbit, pan },
      }),
    [send, spatialId]
  );
  const paused = status?.paused;
  React.useEffect(() => {
    if (!paused || !visible) return;
    const held = keys.current;
    let last = performance.now();
    let frameId: number | null = null;
    const tick = (now: number) => {
      frameId = null;
      const dt = Math.max(0, Math.min(0.05, (now - last) / 1000));
      last = now;
      const axis = (a: string, b: string) =>
        Number(held.has(a)) - Number(held.has(b));
      const forward = axis('KeyW', 'KeyS');
      const right = axis('KeyD', 'KeyA');
      const up = axis('KeyE', 'KeyQ');
      if (forward || right || up) {
        const step =
          (dt *
            (held.has('ShiftLeft') || held.has('ShiftRight') ? 2400 : 750)) /
          Math.hypot(forward, right, up);
        motion(step * forward, step * right, step * up);
      }
      if (held.size) frameId = requestAnimationFrame(tick);
    };
    startMoving.current = () => {
      if (frameId !== null) return;
      last = performance.now();
      frameId = requestAnimationFrame(tick);
    };
    const clear = () => held.clear();
    window.addEventListener('blur', clear);
    return () => {
      startMoving.current = null;
      if (frameId !== null) cancelAnimationFrame(frameId);
      window.removeEventListener('blur', clear);
      held.clear();
      press.current = null;
    };
  }, [visible, paused, motion]);
  const focus = (angled = false) => {
    if (!projection || projection.id !== spatialId) return;
    const angle: [number, number, number] | undefined = angled
      ? [49, 0, -32]
      : undefined;
    const target = focusPosition(projection, angle);
    send('camera', {
      id: spatialId,
      focus: target,
      angle,
      motion: { forward: 0, right: 0, up: 0, lookX: 0, lookY: 0 },
    });
  };
  React.useLayoutEffect(() => () => session.publish(null), [session]);
  React.useLayoutEffect(() => {
    session.publish(
      !paused || !visible
        ? null
        : (i18n) => {
            if (!object)
              return (
                <div className={css.inspector}>
                  <Trans>No instances</Trans>
                </div>
              );
            const field = (key: Field) =>
              transformField<Transform>(
                i18n,
                key,
                (v) => v[key]!,
                (_, n) => {
                  if (['width', 'height', 'depth'].includes(key) && n <= 0)
                    return;
                  if (n !== object.values[key]) change({ [key]: n });
                }
              );
            const spatial = object.values.z !== undefined;
            const row = (
              name: string,
              keys: Field[]
            ): Schema<Transform>[number] => ({
              name,
              type: 'row',
              preventWrap: true,
              removeSpacers: true,
              children: keys.map(field),
            });
            const schema: Schema<Transform> = [
              row('Position', spatial ? ['x', 'y', 'z'] : ['x', 'y']),
              ...(object.values.width !== undefined ? [field('width')] : []),
              ...(object.values.height !== undefined ? [field('height')] : []),
              ...(spatial ? [field('depth')] : []),
              row(
                'Rotation',
                spatial ? ['rotationX', 'rotationY', 'angle'] : ['angle']
              ),
            ];
            const changed = !!pending && !!Object.keys(pending.after).length;
            return (
              <div className={css.inspector} data-game-inspector>
                <div className={css.actions}>
                  <select
                    aria-label="Runtime instance"
                    value={object.id}
                    onChange={(e) => select(Number(e.target.value))}
                  >
                    {status.objects.map((o) => (
                      <option key={o.id} value={o.id}>
                        {o.name} #{o.id}
                        {Object.keys(edits.get(o.id)?.after || {}).length
                          ? ' *'
                          : ''}
                      </option>
                    ))}
                  </select>
                  <Action
                    label="Apply changes"
                    disabled={!editable || !changed}
                    onClick={() => finish(true)}
                  >
                    <Check />
                  </Action>
                  <Action
                    label="Revert"
                    disabled={!changed}
                    onClick={() => finish(false)}
                  >
                    <Undo />
                  </Action>
                </div>
                {!editable && (
                  <span>
                    <Trans>Runtime only</Trans>
                  </span>
                )}
                <CompactPropertiesEditor
                  key={object.id}
                  schema={schema}
                  instances={[object.values]}
                  onRefreshAllFields={() => {}}
                />
              </div>
            );
          }
    );
  });
  return (
    <div className={css.root} style={{ display: visible ? 'flex' : 'none' }}>
      <div
        className={css.tools}
        role="toolbar"
        aria-label="Game controls"
        aria-busy={updating}
      >
        <Action
          label={paused ? 'Resume' : 'Pause'}
          disabled={!status}
          onClick={() => {
            send(paused ? 'resume' : 'pause');
            if (paused) frame.current?.focus();
          }}
        >
          {paused ? <Play /> : <Stop />}
        </Action>
        <Action label="Step" disabled={!paused} onClick={() => send('step')}>
          <SkipForward />
        </Action>
        <select
          key={attempt}
          aria-label="Scene time scale"
          disabled={!status}
          defaultValue={1}
          onChange={(e) => send('speed', { speed: Number(e.target.value) })}
        >
          {[0.25, 0.5, 1, 2].map((speed) => (
            <option key={speed} value={speed}>
              {speed}Ã—
            </option>
          ))}
        </select>
        <Action label="Restart" onClick={restart} disabled={updating}>
          <Refresh />
        </Action>
        <Action
          label="Live sync"
          aria-pressed={live}
          disabled={updating}
          onClick={() => setLive(!live)}
        >
          {live ? <NetworkSynchronized /> : <NetworkNotSynchronized />}
        </Action>
        {paused && (
          <Action label="Reset camera" onClick={() => send('resetCamera')}>
            <CenterFocusStrong />
          </Action>
        )}
        {spatialId !== null && (
          <>
            <span className={css.separator} />
            {(['Move', 'Rotate', 'Scale'] as const).map((mode) => (
              <Action
                key={mode}
                label={mode}
                aria-pressed={tool === mode}
                onClick={() => setTool(mode)}
              >
                <span
                  className={[
                    icons.icon,
                    icons[mode.toLowerCase() + 'Icon'],
                  ].join(' ')}
                />
              </Action>
            ))}
            <Action
              label="Focus"
              onClick={() => focus()}
              disabled={!projection}
            >
              <span className={[icons.icon, icons.focusIcon].join(' ')} />
            </Action>
            <GizmoOptions
              tool={tool}
              inspect={projection ? () => focus(true) : undefined}
            />
          </>
        )}
        {!status && !error && (
          <span>
            {connected ? (
              <Trans>Loading sceneâ€¦</Trans>
            ) : (
              <Trans>Starting gameâ€¦</Trans>
            )}
          </span>
        )}
        <Action label="Close game" onClick={stop}>
          <Cross />
        </Action>
      </div>
      {error && <div role="alert">{error}</div>}
      <div className={css.stage}>
        {url && (
          <iframe
            ref={frame}
            title="Play scene"
            src={url}
            allow="autoplay; fullscreen; gamepad"
          />
        )}
        {paused && (
          <div
            className={css.camera}
            tabIndex={0}
            onPointerDown={(e) => {
              if (press.current) return;
              press.current = {
                id: e.pointerId,
                x: e.clientX,
                y: e.clientY,
                button: e.button,
              };
              e.currentTarget.focus();
              e.currentTarget.setPointerCapture(e.pointerId);
            }}
            onPointerUp={(e) => {
              const start = press.current;
              if (!start || start.id !== e.pointerId) return;
              press.current = null;
              if (
                start.button !== 0 ||
                e.altKey ||
                e.shiftKey ||
                Math.hypot(e.clientX - start.x, e.clientY - start.y) > 3
              )
                return;
              const rect = e.currentTarget.getBoundingClientRect();
              send('pick', {
                point: { x: e.clientX - rect.left, y: e.clientY - rect.top },
              });
            }}
            onLostPointerCapture={(e) => {
              if (e.pointerId === press.current?.id) press.current = null;
            }}
            onPointerMove={(e) => {
              if (press.current?.id !== e.pointerId || !e.buttons) return;
              const pan = press.current.button === 1 || e.shiftKey;
              motion(
                0,
                0,
                0,
                e.movementX * 0.22,
                e.movementY * 0.22,
                e.altKey && !pan,
                pan
              );
            }}
            onContextMenu={(e) => e.preventDefault()}
            onWheel={(e) => motion(-e.deltaY * 0.5)}
            onBlur={() => keys.current.clear()}
            onKeyUp={(e) => keys.current.delete(e.code)}
            onKeyDown={(e) => {
              if (e.ctrlKey || e.metaKey || e.altKey) return;
              if (e.code === 'KeyF') {
                if (!e.repeat) focus();
                return;
              }
              if (
                [
                  'KeyW',
                  'KeyS',
                  'KeyD',
                  'KeyA',
                  'KeyE',
                  'KeyQ',
                  'ShiftLeft',
                  'ShiftRight',
                ].includes(e.code)
              ) {
                keys.current.add(e.code);
                startMoving.current?.();
                e.preventDefault();
              }
            }}
          >
            {object && projection && projection.id === spatialId && (
              <GameGizmo
                key={[status?.generation, object.id, tool].join('-')}
                object={object}
                projection={projection}
                tool={tool}
                change={change}
                send={send}
              />
            )}
          </div>
        )}
      </div>
    </div>
  );
}
