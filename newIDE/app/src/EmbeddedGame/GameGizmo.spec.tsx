import { beginGesture } from '../InstancesEditor/Spatial/GizmoMath';
import {
  drawGizmo,
  pickHandle,
  drawBounds,
  type Frame,
} from '../InstancesEditor/Spatial/Gizmo';

const frame: Frame = {
  origin: [100, 100],
  right: [1, 0, 0],
  up: [0, -1, 0],
  forward: [0, 0, -1],
  pixelsPerUnit: 2,
};
function context() {
  return {
    canvas: { clientWidth: 800, clientHeight: 600 },
    save: jest.fn(),
    restore: jest.fn(),
    beginPath: jest.fn(),
    closePath: jest.fn(),
    moveTo: jest.fn(),
    lineTo: jest.fn(),
    stroke: jest.fn(),
    fill: jest.fn(),
    setLineDash: jest.fn(),
    measureText: jest.fn(() => ({ width: 58 })),
    roundRect: jest.fn(),
    fillText: jest.fn(),
  } as unknown as CanvasRenderingContext2D;
}

it('hides foreshortened shafts and scales motion by the camera zoom', () => {
  const handles = drawGizmo(context(), frame, 'Move');
  expect(handles.map((h) => h.axis)).toEqual([6, 0, 1]);
  const x = pickHandle(handles, [165, 100])!;
  expect(x.axis).toBe(0);
  expect(x.begin([165, 100])([185, 100])).toBeCloseTo(10);
  expect(pickHandle(handles, [130, 130])?.axis).toBe(6);
});
it('keeps the plane centered while leaving more room along the shafts', () => {
  const handles = drawGizmo(context(), frame, 'Move');
  const plane = handles.find((h) => h.axis === 6)!;
  expect(plane.a).toEqual([132, 132]);
  expect(plane.polygon).toEqual([
    [115, 115],
    [149, 115],
    [149, 149],
    [115, 149],
  ]);
  expect(handles.find((h) => h.axis === 0)!.arrowLength).toBeCloseTo(22);
});
it('picks the outer corners of enlarged grips', () => {
  const scale = drawGizmo(context(), frame, 'Scale');
  expect(pickHandle(scale, [221, 91])?.axis).toBe(0);
  expect(pickHandle(scale, [221, 79])).toBeUndefined();
  const move = drawGizmo(context(), frame, 'Move');
  expect(pickHandle(move, [190, 89])?.axis).toBe(0);
});
it('rotates around the pivot, including across the branch cut', () => {
  const handles = drawGizmo(context(), frame, 'Rotate');
  const ring = pickHandle(handles, [164, 164])!;
  expect(ring.axis).toBe(2);
  const delta = ring.begin([164, 164]);
  expect(delta([36, 164])).toBeCloseTo(90);
  expect(delta([36, 36])).toBeCloseTo(180);
  expect(delta([164, 36])).toBeCloseTo(270);
});
it('keeps the central uniform scale handle independent of axis handles', () => {
  const handles = drawGizmo(context(), frame, 'Scale');
  const center = pickHandle(handles, frame.origin)!;
  expect(center.axis).toBe(3);
  expect(center.begin(frame.origin)([130, 70])).toBeCloseTo(0.5);
  expect(pickHandle(handles, [100, 170])!.axis).toBe(1);
});
it('draws twelve box edges with separate rear and front styles', () => {
  const ctx = context();
  drawBounds(ctx, [
    [0, 0],
    [20, 0],
    [0, 20],
    [20, 20],
    [2, 3],
    [22, 3],
    [2, 23],
    [22, 23],
  ]);
  expect(ctx.stroke).toHaveBeenCalledTimes(12);
  expect(ctx.setLineDash).toHaveBeenCalledWith([3, 4]);
  expect(ctx.setLineDash).toHaveBeenCalledWith([]);
});

it('shows only the dragged rotation ring and renders signed degrees', () => {
  const ctx = context();
  const handles = drawGizmo(ctx, frame, 'Rotate', 2, 100, {
    point: [90, 80],
    tool: 'Rotate',
    axis: 2,
    amount: [0, 0, -34.59],
  });
  expect(handles.length).toBeGreaterThan(0);
  expect(new Set(handles.map((h) => h.axis))).toEqual(new Set([2]));
  const released = drawGizmo(context(), frame, 'Rotate', 2);
  expect(new Set(released.map((h) => h.axis))).toEqual(new Set([0, 1, 2]));
  expect(ctx.fill).toHaveBeenCalled();
  expect(ctx.fillText).toHaveBeenCalledWith(
    'Z  -34.59\u00b0',
    expect.any(Number),
    expect.any(Number)
  );
});
it('adjusts the visual size without changing scale sensitivity', () => {
  const xSmall = drawGizmo(context(), frame, 'Scale', undefined, 60).find(
    (h) => h.axis === 0
  )!;
  const xLarge = drawGizmo(context(), frame, 'Scale', undefined, 160).find(
    (h) => h.axis === 0
  )!;
  expect(xLarge.b[0] - xSmall.b[0]).toBeCloseTo(112);
  const small = beginGesture(xSmall, frame, xSmall.b, 'Scale');
  const large = beginGesture(xLarge, frame, xLarge.b, 'Scale');
  expect(small([xSmall.b[0] + 12, 100], false).amount).toEqual(
    large([xLarge.b[0] + 12, 100], false).amount
  );
});

it('keeps the other grips translucent during drag', () => {
  const centered: Frame = { ...frame, origin: [400, 300] };
  for (const tool of ['Move', 'Scale'] as const) {
    const ctx = context();
    const opacity = new Map<string, number>();
    const recordFill = () =>
      opacity.set(String(ctx.fillStyle), ctx.globalAlpha);
    (ctx.fill as jest.Mock).mockImplementation(recordFill);
    const handles = drawGizmo(ctx, centered, tool, 0, 100, {
      axis: 0,
      tool,
      amount: [0.15, 0, 0],
      point: [500, 300],
    });
    expect(opacity.get('#ffce32')).toBe(1);
    expect(opacity.get('#a4d91b')).toBe(0.22);
    expect(handles.find((h) => h.axis === 0)!.b[0]).toBeCloseTo(512);
    expect(handles.find((h) => h.axis === 1)!.b[1]).toBeCloseTo(412);
    expect(handles.some((h) => h.axis === (tool === 'Move' ? 6 : 3))).toBe(
      true
    );
  }
});
it('keeps projected grips and rings stable as the camera zooms', () => {
  for (const tool of ['Move', 'Scale', 'Rotate'] as const) {
    const points = (pixelsPerUnit: number) =>
      drawGizmo(context(), { ...frame, pixelsPerUnit }, tool).map((h) => h.b);
    expect(points(0.5)).toEqual(points(8));
  }
});
it('draws the rotation sector only while dragging and starts at the selected point', () => {
  const ctx = context();
  const handles = drawGizmo(ctx, frame, 'Rotate');
  expect(ctx.fill).not.toHaveBeenCalled();
  const ring = pickHandle(handles, [164, 164])!;
  const change = beginGesture(
    ring,
    frame,
    [164, 164],
    'Rotate'
  )([36, 164], false);
  expect(change.angle).toBeCloseTo(Math.PI / 4, 1);
  expect(change.amount[2]).toBeCloseTo(90);
  drawGizmo(ctx, frame, 'Rotate', ring.axis, 100, change);
  expect(ctx.fill).toHaveBeenCalledTimes(2);
});
