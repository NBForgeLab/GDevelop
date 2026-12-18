import { directions } from '../InstancesEditor/Spatial/SceneLens';
import * as React from 'react';
import type { Field, LiveObject, Transform } from './GameEdits';
import type { Tool } from '../InstancesEditor/Spatial/Transform';
import {
  axes,
  add,
  dot,
  type Vec,
  type Point,
} from '../InstancesEditor/Spatial/Camera';
import {
  drawBounds,
  drawGhostBounds,
  drawGizmo,
  pickHandle,
  type Frame,
  type Handle,
} from '../InstancesEditor/Spatial/Gizmo';

import { useGizmoSettings } from '../InstancesEditor/Spatial/GizmoOptions';
import {
  applyGesture,
  beginGesture,
  orientedFrame,
  minus,
  fitDistance,
  type Pose,
  type Gesture,
} from '../InstancesEditor/Spatial/GizmoMath';
export type Projection = Frame &
  Pick<Pose, 'basis' | 'center' | 'pivot'> & {
    id: number;
    corners: (Point | null)[];
    cameraEye?: Vec;
    cameraZoom: number;
    pivotScreen: Point | null;
    worldCorners: Vec[];
    viewport: Point;
  };
export function focusPosition(p: Projection, angle?: Vec) {
  const { center, cameraEye, forward } = p;
  const depth = cameraEye ? dot(minus(center, cameraEye), forward) : 1;
  const orientation = angle
    ? directions({
        x: 0,
        y: 0,
        z: 0,
        rotationX: angle[0],
        rotationY: angle[1],
        rotationZ: angle[2],
      })
    : p;
  const distance = cameraEye
    ? fitDistance(
        p.worldCorners,
        center,
        orientation,
        p.pixelsPerUnit * depth,
        ...p.viewport
      )
    : 1000;
  const target = add(center, orientation.forward, -distance);
  if (cameraEye) return target;
  const extent = Math.max(
    ...p.worldCorners.map((c) => {
      const v = minus(c, center);
      return Math.max(
        Math.abs(dot(v, orientation.right)) / p.viewport[0],
        Math.abs(dot(v, orientation.up)) / p.viewport[1]
      );
    })
  );
  return [
    ...target,
    (p.cameraZoom * 0.35) / Math.max(0.00001, extent * p.pixelsPerUnit),
  ];
}
type Drag = {
  id: number;
  axis: number;
  corners: (Point | null)[];
  move: ReturnType<typeof beginGesture>;
  source: Pose;
  basis: Vec[];
  pivot: Vec;
  before: Partial<Transform>;
};
function fields(p: Pick<Pose, 'position' | 'rotation' | 'size'>): Transform {
  const [x, y, z] = p.position,
    [rotationX, rotationY, angle] = p.rotation,
    [width, height, depth] = p.size;
  return { x, y, z, rotationX, rotationY, angle, width, height, depth };
}
const point = (e: React.PointerEvent<HTMLCanvasElement>): Point => {
  const rect = e.currentTarget.getBoundingClientRect();
  return [e.clientX - rect.left, e.clientY - rect.top];
};

export default function GameGizmo({
  projection,
  object,
  tool,
  change,
  send,
}: {
  projection: Projection;
  object: LiveObject;
  tool: Tool;
  send: (kind: string, options?: Record<string, unknown>) => void;
  change: (values: Partial<Transform>) => void;
}) {
  const canvas = React.useRef<HTMLCanvasElement>(null);
  const handles = React.useRef<Handle[]>([]);
  const drag = React.useRef<Drag | null>(null);
  React.useLayoutEffect(
    () => () => {
      if (drag.current) send('ghost');
    },
    [send]
  );
  const options = useGizmoSettings();
  const [gesture, setGesture] = React.useState<Gesture>();
  const basis =
    drag.current?.basis ??
    (options.local || tool === 'Scale' ? projection.basis : axes);
  const pivot = options.center ? projection.center : projection.pivot;
  const eye = projection.cameraEye && minus(projection.cameraEye, pivot);
  const pixelsPerUnit =
    eye && projection.cameraEye
      ? (projection.pixelsPerUnit *
          dot(
            minus(projection.cameraEye, projection.center),
            projection.forward
          )) /
        dot(eye, projection.forward)
      : projection.pixelsPerUnit;
  const frame = orientedFrame(
    {
      ...projection,
      eye,
      pixelsPerUnit,
      origin: options.center
        ? projection.origin
        : (projection.pivotScreen ?? projection.origin),
    },
    basis
  );
  const [hover, setHover] = React.useState<number>();
  React.useLayoutEffect(() => {
    const el = canvas.current!;
    const ctx = el.getContext('2d');
    if (!ctx) return;
    const ratio = window.devicePixelRatio || 1;
    const w = Math.round(el.clientWidth * ratio),
      h = Math.round(el.clientHeight * ratio);
    if (el.width !== w || el.height !== h) {
      el.width = w;
      el.height = h;
    }
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    ctx.clearRect(0, 0, el.clientWidth, el.clientHeight);
    if (gesture && drag.current) drawGhostBounds(ctx, drag.current.corners);
    drawBounds(ctx, projection.corners);
    handles.current = drawGizmo(
      ctx,
      frame,
      tool,
      drag.current?.axis ?? hover,
      options.size,
      gesture
    );
  });
  const cancel = () => {
    const d = drag.current;
    drag.current = null;
    if (d) {
      send('ghost');
      setGesture(undefined);
      change(d.before);
    }
  };
  return (
    <canvas
      ref={canvas}
      aria-label="3D selection"
      tabIndex={-1}
      style={{
        position: 'absolute',
        inset: 0,
        width: '100%',
        height: '100%',
        outline: 'none',
        cursor: hover === undefined ? 'inherit' : 'grab',
      }}
      onPointerDown={(e) => {
        const start = point(e);
        const handle = pickHandle(handles.current, start);
        if (!handle || e.button !== 0 || drag.current) return;
        e.stopPropagation();
        const { axis } = handle;
        const v = object.values;
        const source: Pose = {
          position: [v.x, v.y, v.z!],
          rotation: [v.rotationX!, v.rotationY!, v.angle],
          size: [v.width!, v.height!, v.depth!],
          pivot: projection.pivot,
          center: projection.center,
          basis: projection.basis,
        };
        send('ghost', { id: object.id });
        drag.current = {
          corners: projection.corners,
          id: e.pointerId,
          axis,
          source,
          basis,
          pivot,
          move: beginGesture(handle, frame, start, tool),
          before: {},
        };
        e.currentTarget.focus();
        e.currentTarget.setPointerCapture(e.pointerId);
        setHover(axis);
      }}
      onPointerMove={(e) => {
        const d = drag.current;
        if (!d) {
          setHover(pickHandle(handles.current, point(e))?.axis);
          return;
        }
        e.stopPropagation();
        if (e.pointerId !== d.id) return;
        const next = d.move(point(e), e.shiftKey);
        setGesture(next);
        const result = fields(applyGesture(d.source, next, d.basis, d.pivot));
        const original = fields(d.source);
        const values: Partial<Transform> = {};
        for (const key of Object.keys(result) as Field[]) {
          const changed = Math.abs(result[key]! - original[key]!) > 1e-6;
          if (!changed && d.before[key] === undefined) continue;
          d.before[key] = original[key];
          values[key] = changed ? result[key] : original[key];
        }
        change(values);
      }}
      onPointerUp={(e) => {
        if (drag.current?.id !== e.pointerId) return;
        e.stopPropagation();
        drag.current = null;
        send('ghost');
        setGesture(undefined);
        setHover(pickHandle(handles.current, point(e))?.axis);
        e.currentTarget.parentElement?.focus();
      }}
      onPointerLeave={() => setHover(undefined)}
      onWheel={(e) => {
        if (drag.current) e.stopPropagation();
      }}
      onPointerCancel={(event) => {
        if (event.pointerId === drag.current?.id) cancel();
      }}
      onLostPointerCapture={(event) => {
        if (event.pointerId === drag.current?.id) cancel();
      }}
      onKeyDown={(e) => {
        if (drag.current) e.stopPropagation();
        if (e.key === 'Escape') {
          e.stopPropagation();
          cancel();
        }
      }}
    />
  );
}
