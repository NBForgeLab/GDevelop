import { getShortcutStringFromEvent } from '../../KeyboardShortcuts';
import defaultShortcuts, {
  type ShortcutMap,
} from '../../KeyboardShortcuts/DefaultShortcuts';
import type { CommandName } from '../../CommandPalette/CommandsList';
import { getGizmoSettings, subscribeGizmo } from './GizmoOptions';
import {
  beginGesture,
  applyGesture,
  orientedFrame,
  minus,
  corners,
  boundsCenter,
  fitDistance,
  type Gesture,
} from './GizmoMath';
import type { Frame } from './Gizmo';
import {
  drawGhostBounds,
  drawBounds,
  drawGizmo,
  pickHandle,
  type Handle,
} from './Gizmo';
import CameraOverlay, { cameraTransform, adjustLens } from './CameraOverlay';
import type { SceneLens } from './SceneLens';
import SpatialToolbar from './SpatialToolbar';
import { SceneCameraSelection } from '../../SceneEditor/SceneCameraSelection';
import type { CameraPose } from '../../SceneEditor/SceneCameraCommands';
import { applySceneCameraEdit } from '../../SceneEditor/SceneCameraHistory';
import { isSceneCameraLocked } from '../../SceneEditor/SceneCameraLocks';
import PreferencesContext from '../../MainFrame/Preferences/PreferencesContext';
import { directions, sceneLens, frustum } from './SceneLens';
import { Trans } from '@lingui/macro';
import * as React from 'react';
import type { InstancesEditorPropsWithoutSizeAndScroll } from '..';
import type InstancesRenderer from '../InstancesRenderer';
import {
  SpatialCamera,
  add,
  dot,
  axes,
  gridStep,
  gridOrigin,
  hitDepth,
  normalAxis,
  type Vec,
  type Point,
} from './Camera';
import {
  boxFor,
  capture,
  restore,
  transform,
  quantized,
  type Snapshot,
  type Tool,
} from './Transform';

type Props = {
  editor: InstancesEditorPropsWithoutSizeAndScroll;
  renderer: () => InstancesRenderer | null;
  camera: SpatialCamera;
  wake: () => void;
  width: number;
  height: number;
};
const colors = ['#ff666d', '#53e2a0', '#559aff'];

type Drag = {
  id: number;
  start: Point;
  last: Point;
  mode: 'orbit' | 'pan' | 'look' | 'transform';
  handle?: Handle;
  delta?: ReturnType<typeof beginGesture>;
  gesture?: Gesture;
  placement?: { frame: Frame; basis: Vec[]; pivot: Vec };
  items: Snapshot[];
  changed: boolean;
  pendingMenu?: boolean;
  cameraEdit?: {
    id: string;
    initial: SceneLens;
    preview: SceneLens;
    lensY?: number;
  };
};

type State = {
  tool: Tool;
  freeCamera: boolean;
  navigation: { id: string; pilot: boolean } | null;
};
// Store the editor's free view separately from authored cameras and Pilot.
// Capture the key while the native objects are still alive.
function SpatialViewPreference({
  editor,
  camera,
}: Pick<Props, 'editor' | 'camera'>) {
  const { getEditorStateForProject, setEditorStateForProject } =
    React.useContext(PreferencesContext);
  const { project, layout, initialInstances } = editor;
  const projectId = project.getProjectUuid();
  const key = React.useMemo(() => {
    if (!layout) return null;
    if (layout.getInitialInstances().ptr === initialInstances.ptr)
      return 'scene/' + layout.getName();
    for (let i = 0; i < project.getExternalLayoutsCount(); ++i) {
      const external = project.getExternalLayoutAt(i);
      if (external.getInitialInstances().ptr === initialInstances.ptr)
        return 'external/' + external.getName();
    }
    return null;
  }, [project, layout, initialInstances]);
  React.useLayoutEffect(() => {
    if (!projectId || !key) return;
    const saved = getEditorStateForProject(projectId)?.spatialViews?.[key];
    if (saved) camera.restore(saved);
    return () => {
      setEditorStateForProject(projectId, {
        spatialViews: { [key]: camera.snapshot() },
      });
    };
  }, [
    camera,
    projectId,
    key,
    getEditorStateForProject,
    setEditorStateForProject,
  ]);
  return null;
}

const spatialCommands = (Object.keys(defaultShortcuts) as CommandName[]).filter(
  (name) => name.startsWith('SPATIAL_')
);

export default class SpatialViewport extends React.Component<Props, State> {
  static contextType = SceneCameraSelection;
  context!: React.ContextType<typeof SceneCameraSelection>;
  state: State = {
    tool: 'Move',
    freeCamera: false,
    navigation: null,
  };
  overlay = React.createRef<CameraOverlay>();
  get tool(): Tool {
    return this.editingCamera && this.state.tool === 'Scale'
      ? 'Move'
      : this.state.tool;
  }
  get editingCamera() {
    const overlay = this.overlay.current;
    return overlay?.props.editable && !this.selection.length
      ? overlay.props.selected
      : null;
  }
  cameraEdit = () => {
    const id = this.editingCamera;
    const { layout, project } = this.props.editor;
    const camera = id && layout?.findSceneCamera(id);
    if (!id || !camera || !camera.ptr) return;
    const initial = sceneLens(camera, project);
    return { id, initial, preview: initial };
  };
  commitCamera = (
    edit: NonNullable<Drag['cameraEdit']>,
    change: 'pose' | 'lens'
  ) => {
    const { layout } = this.props.editor;
    const camera = layout?.findSceneCamera(edit.id);
    if (
      !layout ||
      !camera?.ptr ||
      !this.context ||
      this.editingCamera !== edit.id
    )
      return;
    const {
      pose: p,
      orthographic,
      zoom,
      extent,
      fov,
      near,
      far,
    } = edit.preview;
    applySceneCameraEdit(
      layout,
      () =>
        change === 'pose'
          ? camera.setPose(p.x, p.y, p.z, p.rotationX, p.rotationY, p.rotationZ)
          : orthographic
            ? camera.setOptics(zoom, extent)
            : camera.setProjection(false, fov, near, far),
      this.context.onCameraChanged
    );
    this.props.wake();
  };
  lensDown = (e: React.PointerEvent<HTMLButtonElement>) => {
    const edit = this.cameraEdit(),
      canvas = this.canvas.current;
    if (
      !edit ||
      !canvas ||
      this.drag ||
      e.button !== 0 ||
      this.props.editor.pauseRendering
    )
      return;
    e.preventDefault();
    canvas.focus();
    canvas.setPointerCapture(e.pointerId);
    const start: Point = [e.clientX, e.clientY];
    this.drag = {
      id: e.pointerId,
      mode: 'transform',
      start,
      last: start,
      items: [],
      changed: false,
      cameraEdit: { ...edit, lensY: e.clientY },
    };
  };
  unsubscribe?: () => void;
  placement?: Drag['placement'];
  componentDidMount() {
    this.unsubscribe = subscribeGizmo(() => this.props.wake());
    if (this.context) this.context.viewport.current = this;
  }
  viewPose = () => ({ ...this.camera.pose() });
  focusCamera = (pose: CameraPose) => {
    this.exitCamera();
    this.camera.target = [pose.x, pose.y, pose.z];
    this.props.wake();
  };
  navigate = (id: string, pilot: boolean) => {
    const { layout, project } = this.props.editor;
    const camera = layout?.findSceneCamera(id);
    if (!camera?.ptr) return;
    this.finish(false);
    this.camera.lens = sceneLens(camera, project);
    this.setState({ navigation: { id, pilot } });
    this.canvas.current?.focus();
    this.props.wake();
  };
  exitCamera = () => {
    this.finish(false);
    this.camera.lens = null;
    this.keys.clear();
    this.setState({ navigation: null });
    this.props.wake();
  };
  applyPilot = () => {
    const { navigation } = this.state;
    const { layout } = this.props.editor;
    if (!navigation?.pilot || !layout || !this.context || !this.camera.lens)
      return;
    const camera = layout.findSceneCamera(navigation.id);
    if (!camera?.ptr) return this.exitCamera();
    const p = this.camera.lens.pose;
    if (
      applySceneCameraEdit(
        layout,
        () =>
          camera.setPose(p.x, p.y, p.z, p.rotationX, p.rotationY, p.rotationZ),
        this.context.onCameraChanged
      )
    )
      this.exitCamera();
  };
  canvas = React.createRef<HTMLCanvasElement>();
  handles: Handle[] = [];
  hover?: number;
  private pointer?: Point;
  drag: Drag | null = null;
  private keys = new Map<string, CommandName>();
  private fast = false;

  private handleShortcut(
    e: React.KeyboardEvent<HTMLCanvasElement>,
    shortcuts: ShortcutMap
  ) {
    this.fast = e.shiftKey;
    if (e.key === 'Escape' && (this.drag || this.camera.lens)) {
      this.finish(false);
      if (this.camera.lens) this.exitCamera();
      e.stopPropagation();
      return;
    }
    const shortcut = getShortcutStringFromEvent(e);
    const binding = (name: CommandName) =>
      shortcuts[name] ?? defaultShortcuts[name];
    const command =
      spatialCommands.find((name) => binding(name) === shortcut) ??
      (e.shiftKey && !e.ctrlKey && !e.altKey && !e.metaKey
        ? spatialCommands.find(
            (name) =>
              name.startsWith('SPATIAL_MOVE_CAMERA_') &&
              binding(name) === e.code
          )
        : undefined);
    if (!command || this.drag?.handle) return;
    if (command.startsWith('SPATIAL_MOVE_CAMERA_')) {
      this.keys.set(e.code, command);
      this.props.wake();
    } else if (!this.camera.lens && !e.repeat) {
      if (command === 'SPATIAL_FOCUS_ON_SELECTION') this.focus();
      else if (command === 'SPATIAL_ORBIT_CAMERA')
        this.setState({ freeCamera: false });
      else {
        const tool =
          command === 'SPATIAL_TRANSLATE_MODE'
            ? 'Move'
            : command === 'SPATIAL_ROTATE_MODE'
              ? 'Rotate'
              : 'Scale';
        if (tool === 'Scale' && this.editingCamera) return;
        this.hover = undefined;
        this.setState({ tool }, this.props.wake);
      }
    }
    e.preventDefault();
    e.stopPropagation();
  }
  lastTime = 0;
  get camera() {
    return this.props.camera;
  }
  get settings() {
    return this.props.editor.instancesEditorSettings;
  }
  get selection() {
    return this.props.editor.instancesSelection.getSelectedInstances();
  }
  componentWillUnmount() {
    this.unsubscribe?.();
    if (this.context?.viewport.current === this)
      this.context.viewport.current = null;
    this.camera.lens = null;
    this.finish(false);
  }
  focus = (instances = this.selection) => {
    const r = this.props.renderer();
    if (!r) return;
    const points: Vec[] = [];
    for (const instance of instances) {
      const box = boxFor(r, instance);
      if (box) points.push(...corners(box));
    }
    if (!points.length) return;
    const c = this.camera;
    c.target = boundsCenter(points);
    c.distance = fitDistance(
      points,
      c.target,
      c,
      c.focal,
      Math.max(1, c.width - 16),
      Math.max(1, c.height - 80)
    );
    this.props.wake();
  };
  update() {
    const now = performance.now(),
      dt = Math.min(0.05, (now - this.lastTime) / 1000);
    this.lastTime = now;
    if (this.keys.size && !this.drag?.handle) {
      const c = this.camera;
      const pressed = new Set(this.keys.values());
      const axis = (a: CommandName, b: CommandName) =>
        Number(pressed.has(a)) - Number(pressed.has(b));
      const span = c.lens
        ? this.props.editor.project.getGameResolutionHeight()
        : c.distance;
      const step = span * dt * (this.fast ? 2 : 0.65);
      if (c.lens) {
        if (!this.state.navigation?.pilot) return;
        const p = c.lens.pose,
          basis = directions(p);
        const pos: Vec = [p.x, p.y, p.z];
        [p.x, p.y, p.z] = add(
          add(
            add(
              pos,
              basis.forward,
              axis(
                'SPATIAL_MOVE_CAMERA_FORWARD',
                'SPATIAL_MOVE_CAMERA_BACKWARD'
              ) * step
            ),
            basis.right,
            axis('SPATIAL_MOVE_CAMERA_RIGHT', 'SPATIAL_MOVE_CAMERA_LEFT') * step
          ),
          basis.up,
          axis('SPATIAL_MOVE_CAMERA_UP', 'SPATIAL_MOVE_CAMERA_DOWN') * step
        );
        this.props.wake();
        return;
      }
      c.target = add(
        add(
          add(
            c.target,
            c.forward,
            axis(
              'SPATIAL_MOVE_CAMERA_FORWARD',
              'SPATIAL_MOVE_CAMERA_BACKWARD'
            ) * step
          ),
          c.right,
          axis('SPATIAL_MOVE_CAMERA_RIGHT', 'SPATIAL_MOVE_CAMERA_LEFT') * step
        ),
        axes[2],
        axis('SPATIAL_MOVE_CAMERA_UP', 'SPATIAL_MOVE_CAMERA_DOWN') * step
      );
      this.props.wake();
    }
  }
  draw() {
    this.drawOverlay();
    // Focus, orbit and tool changes can move a handle under a stationary
    // pointer. Hit-test the same projection that was just painted.
    this.updateHover();
  }
  private updateHover() {
    const canvas = this.canvas.current;
    if (!canvas) return;
    if (this.drag) {
      canvas.style.cursor = 'grabbing';
      return;
    }
    const next = this.pointer
      ? pickHandle(this.handles, this.pointer)?.axis
      : undefined;
    if (next !== this.hover) {
      this.hover = next;
      this.props.wake();
    }
    const cursor = next === undefined ? 'default' : 'grab';
    if (canvas.style.cursor !== cursor) canvas.style.cursor = cursor;
  }
  private drawOverlay() {
    const canvas = this.canvas.current,
      r = this.props.renderer();
    if (!canvas || !r) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const c = this.camera,
      s = this.settings;
    ctx.clearRect(0, 0, c.width, c.height);
    const line = (
      a: Point | null,
      b: Point | null,
      color: string,
      width = 1
    ) => {
      if (!a || !b) return;
      ctx.beginPath();
      ctx.moveTo(...a);
      ctx.lineTo(...b);
      ctx.strokeStyle = color;
      ctx.lineWidth = width;
      ctx.stroke();
    };
    this.placement = undefined;
    this.handles = [];
    if (c.lens) {
      const w = Math.min(c.width, c.height * c.lens.aspect),
        h = w / c.lens.aspect;
      ctx.fillStyle = '#101724ee';
      ctx.beginPath();
      ctx.rect(0, 0, c.width, c.height);
      ctx.rect((c.width - w) / 2, (c.height - h) / 2, w, h);
      ctx.fill('evenodd');
      return;
    }
    if (s.worldGridVisible !== false) {
      const eye = c.eye,
        forward = c.forward;
      const origin = gridOrigin(s),
        step = gridStep(s),
        n = normalAxis(s);
      const a = (n + 1) % 3,
        b = (n + 2) % 3;
      const major = s.worldGridMajor || 5;
      const tint = '#' + (s.gridColor >>> 0).toString(16).padStart(6, '0');
      for (const i of [a, b]) {
        const j = i === a ? b : a;
        let spacing = Math.max(1, step[i]);
        if (s.worldGridAdaptive !== false)
          while ((spacing * c.focal) / c.distance < 15) spacing *= major;
        const first = Math.round((c.target[i] - origin[i]) / spacing);
        const extent = Math.min(120, Math.ceil((c.distance * 2) / spacing));
        for (let k = first - extent; k <= first + extent; k++) {
          const p = add(origin, axes[i], k * spacing);
          p[j] = c.target[j];
          const axis = k === 0 && s.worldGridAxes !== false;
          ctx.globalAlpha =
            s.gridAlpha * (axis ? 0.9 : k % major === 0 ? 0.45 : 0.19);
          const limit = c.distance * 2;
          let lo = add(p, axes[j], -limit),
            hi = add(p, axes[j], limit);
          const depth = (v: Vec) =>
            v.reduce((t, x, l) => t + (x - eye[l]) * forward[l], 0);
          const dl = depth(lo),
            dh = depth(hi);
          if (dl < 0.1 && dh < 0.1) continue;
          if (dl < 0.1)
            lo = add(lo, axes[j], (2 * limit * (0.1 - dl)) / (dh - dl));
          if (dh < 0.1)
            hi = add(hi, axes[j], (-2 * limit * (0.1 - dh)) / (dl - dh));
          line(
            c.project(lo),
            c.project(hi),
            axis ? colors[j] : tint,
            axis ? 1.6 : 1
          );
        }
      }
      ctx.globalAlpha = 1;
    }
    const { layout, project, eventsBasedObject } = this.props.editor;
    let cameraTarget: SceneLens | undefined;
    if (this.context?.visible && layout && !eventsBasedObject) {
      const selected = this.context.selected || layout.getActiveSceneCameraId();
      ctx.save();
      for (let i = 0; i < layout.getSceneCamerasCount(); ++i) {
        const camera = layout.getSceneCameraAt(i),
          id = camera.getPersistentUuid();
        const edit = this.drag?.cameraEdit;
        const lens =
          edit?.id === id && id === this.editingCamera
            ? edit.preview
            : sceneLens(camera, project);
        if (id === this.editingCamera) cameraTarget = lens;
        const { x, y, z } = lens.pose;
        const point = c.project([x, y, z]);
        if (selected === id) {
          const far = this.context.exact
            ? lens.far
            : Math.min(
                lens.far,
                lens.near +
                  2 *
                    Math.max(
                      project.getGameResolutionWidth(),
                      project.getGameResolutionHeight()
                    )
              );
          const points = frustum(lens, far).map((v) => c.project(v));
          if (far < lens.far) ctx.setLineDash([5, 4]);
          points.forEach((p, j) => {
            for (const mask of [1, 2, 4])
              if (!(j & mask)) line(p, points[j | mask], '#58ceff', 1.2);
          });
          ctx.setLineDash([]);
        }
        this.overlay.current?.project(id, point, lens);
      }
      ctx.restore();
    }
    const settings = getGizmoSettings();
    const selected: Vec[] = [];
    if (this.drag?.changed)
      for (const item of this.drag.items) {
        const original = corners({
          center: item.center,
          basis: item.basis,
          half: item.size.map((n) => n / 2) as Vec,
        }).map((v) => c.project(v));
        drawGhostBounds(ctx, original);
      }
    let last: ReturnType<typeof boxFor> = null;
    for (const instance of this.selection) {
      const box = boxFor(r, instance);
      if (!box) continue;
      const points = corners(box);
      drawBounds(
        ctx,
        points.map((p) => c.project(p))
      );
      if (
        instance.isLocked() ||
        instance.isSealed() ||
        r.layersRenderers[instance.getLayer()].layer.isLocked()
      )
        continue;
      selected.push(...points);
      last = box;
    }
    const target = cameraTarget ? cameraTransform(cameraTarget) : last;
    if (!target) return;
    const pivot =
      settings.center && !cameraTarget && this.selection.length > 1
        ? boundsCenter(selected)
        : settings.center
          ? target.center
          : target.pivot;
    const origin = c.project(pivot);
    if (!origin) return;
    const eye = minus(c.eye, pivot);
    const basis =
      this.drag?.placement?.basis ??
      (settings.local || this.tool === 'Scale' ? target.basis : axes);
    const frame = orientedFrame(
      {
        origin,
        right: c.right,
        up: c.up,
        forward: c.forward,
        eye,
        pixelsPerUnit: c.focal / -dot(eye, c.forward),
      },
      basis
    );
    this.placement = { frame, basis, pivot };
    this.handles = drawGizmo(
      ctx,
      frame,
      this.tool,
      this.drag?.handle?.axis ?? this.hover,
      settings.size,
      this.drag?.gesture
    );
  }
  pick(point: Point) {
    const renderer = this.props.renderer();
    if (!renderer) return null;
    const eye = this.camera.eye,
      ray = this.camera.ray(point);
    let best: gdInitialInstance | null = null,
      depth = Infinity;
    for (const layer of Object.values(renderer.layersRenderers)) {
      if (
        !layer.getView3D() ||
        layer.layer.isLocked() ||
        !layer.layer.getVisibility()
      )
        continue;
      for (const rendered of Object.values(layer.renderedInstances)) {
        const instance = rendered.getInstance();
        if (instance.isSealed()) continue;
        const box = boxFor(renderer, instance);
        if (!box) continue;
        const d = hitDepth(eye, ray, box);
        if (d < depth) {
          best = instance;
          depth = d;
        }
      }
    }
    return best;
  }
  down = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const r = this.props.renderer();
    if (!r || this.drag || this.props.editor.pauseRendering) return;
    const p: Point = [e.nativeEvent.offsetX, e.nativeEvent.offsetY];
    e.currentTarget.focus();
    this.props.wake();
    const handle =
      e.button === 0 && !e.altKey ? pickHandle(this.handles, p) : undefined;
    const editor = this.props.editor;
    if (this.camera.lens) {
      if (!this.state.navigation?.pilot) return;
      e.currentTarget.setPointerCapture(e.pointerId);
      this.drag = {
        id: e.pointerId,
        start: p,
        last: p,
        mode: 'look',
        items: [],
        changed: false,
      };
      return;
    }
    if (!handle && e.button === 0 && !e.altKey) {
      const i = this.pick(p);
      if (i) {
        editor.instancesSelection.selectInstance({
          instance: i,
          multiSelect: e.shiftKey || e.ctrlKey || e.metaKey,
        });
        editor.onInstancesSelected(this.selection);
        return;
      }
      if (!e.shiftKey) {
        editor.instancesSelection.clearSelection();
        editor.onInstancesSelected([]);
      }
    }
    e.currentTarget.setPointerCapture(e.pointerId);
    const items = handle
      ? this.selection
          .filter(
            (i) =>
              !i.isLocked() &&
              !i.isSealed() &&
              boxFor(r, i) &&
              !r.layersRenderers[i.getLayer()].layer.isLocked()
          )
          .map((i) => capture(r, i))
      : [];
    this.drag = {
      id: e.pointerId,
      start: p,
      last: p,
      items,
      cameraEdit: handle ? this.cameraEdit() : undefined,
      pendingMenu: e.button === 2,
      handle,
      placement: handle ? this.placement : undefined,
      delta: handle
        ? beginGesture(handle, this.placement!.frame, p, this.tool)
        : undefined,
      changed: false,
      mode: handle
        ? 'transform'
        : e.button === 1 || e.shiftKey
          ? 'pan'
          : e.button === 2 || (this.state.freeCamera && !e.altKey)
            ? 'look'
            : 'orbit',
    };
  };
  move = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const d = this.drag;
    if (d && d.id !== e.pointerId) return;
    const p: Point = [e.nativeEvent.offsetX, e.nativeEvent.offsetY];
    this.pointer = p;
    if (!d) {
      this.updateHover();
      return;
    }
    if (this.props.editor.pauseRendering) return;
    this.props.wake();
    const edit = d.cameraEdit;
    if (edit && edit.lensY !== undefined) {
      if (!this.valid(d)) return this.finish(false);
      edit.preview = adjustLens(edit.initial, edit.lensY - e.clientY);
      d.changed = edit.lensY !== e.clientY;
      return;
    }
    if (d.pendingMenu) {
      if (Math.hypot(p[0] - d.start[0], p[1] - d.start[1]) <= 4) return;
      d.pendingMenu = false;
    }
    const dx = p[0] - d.last[0],
      dy = p[1] - d.last[1];
    d.last = p;
    if (this.camera.lens && this.state.navigation?.pilot) {
      const pose = this.camera.lens.pose;
      // In scene coordinates X=0 looks down and X=180 looks up.
      if (dy)
        pose.rotationX = Math.max(0, Math.min(180, pose.rotationX + dy * 0.2));
      this.camera.lens.pose.rotationZ += dx * 0.2;
      return;
    }
    if (d.handle) {
      if (!this.valid(d)) {
        this.finish(false);
        return;
      }
      if (!d.changed && Math.hypot(p[0] - d.start[0], p[1] - d.start[1]) < 2)
        return;
      if ((!d.items.length && !edit) || !d.placement || !d.delta) return;
      d.changed = true;
      const gesture = d.delta(p, e.shiftKey);
      const options = getGizmoSettings();
      const source = edit ? cameraTransform(edit.initial) : null;
      d.gesture =
        this.settings.snap !== e.ctrlKey
          ? quantized(
              gesture,
              source ?? d.items[0],
              this.settings,
              options.local
            )
          : gesture;
      if (edit && source) {
        const {
          position: [x, y, z],
          rotation: [rx, rotationY, rotationZ],
        } = applyGesture(source, d.gesture, d.placement.basis, source.pivot);
        edit.preview = {
          ...edit.initial,
          pose: { x, y, z, rotationX: -rx, rotationY, rotationZ },
        };
        return;
      }
      for (const item of d.items)
        transform(
          item,
          d.gesture,
          d.placement.basis,
          options.center ? d.placement.pivot : item.pivot
        );
    } else if (d.mode === 'pan') this.camera.pan(dx, dy);
    else this.camera.orbit(dx, dy, d.mode === 'look');
  };
  up = (event: React.PointerEvent<HTMLCanvasElement>) => {
    const drag = this.drag;
    if (!drag || event.pointerId !== drag.id) return;
    this.finish(true);
    const { editor } = this.props;
    if (!drag.pendingMenu || editor.pauseRendering) return;
    const hit = this.pick(drag.start);
    if (hit && !this.selection.includes(hit)) {
      editor.instancesSelection.selectInstance({
        instance: hit,
        multiSelect: false,
      });
      editor.onInstancesSelected(this.selection);
    }
    const position = this.camera.placement(drag.start, this.settings);
    editor.onContextMenu(
      event.clientX,
      event.clientY,
      !hit,
      position ?? this.camera.target
    );
  };
  cancelPointer = (event: React.PointerEvent<HTMLCanvasElement>) => {
    if (this.drag?.id === event.pointerId) this.finish(false);
  };
  valid(d: Drag) {
    if (d.cameraEdit) return d.cameraEdit.id === this.editingCamera;
    return d.items.every((item) => this.selection.includes(item.i));
  }
  finish = (commit: boolean) => {
    const d = this.drag;
    this.drag = null;
    d?.items.forEach((item) => item.clearGhost?.());
    this.hover = undefined;
    if (!d?.changed || !this.valid(d)) return;
    this.props.wake();
    if (!commit) {
      d.items.forEach(restore);
      return;
    }
    if (d.cameraEdit)
      return this.commitCamera(
        d.cameraEdit,
        d.cameraEdit.lensY === undefined ? 'pose' : 'lens'
      );
    const editor = this.props.editor;
    const notify =
      this.state.tool === 'Move'
        ? editor.onInstancesMoved
        : this.state.tool === 'Rotate'
          ? editor.onInstancesRotated
          : editor.onInstancesResized;
    notify(d.items.map((item) => item.i));
  };
  render() {
    const { width, height } = this.props;
    const { navigation } = this.state;
    const { project, layout, eventsBasedObject } = this.props.editor;
    const selected =
      this.context?.selected || layout?.getActiveSceneCameraId() || '';
    const showCameras =
      !!this.context?.visible && !navigation && !eventsBasedObject;
    const cameraSelected =
      showCameras &&
      !!this.context?.picked &&
      !!selected &&
      !this.selection.length;
    return (
      <>
        <SpatialViewPreference
          editor={this.props.editor}
          camera={this.camera}
        />
        <PreferencesContext.Consumer>
          {({ values }) => (
            <canvas
              ref={this.canvas}
              width={width}
              height={height}
              tabIndex={0}
              aria-label="3D scene"
              style={{
                position: 'absolute',
                inset: 0,
                zIndex: 1,
                touchAction: 'none',
                outline: 'none',
              }}
              onContextMenu={(e) => e.preventDefault()}
              onPointerDown={this.down}
              onPointerMove={this.move}
              onPointerLeave={() => {
                this.pointer = undefined;
                this.updateHover();
              }}
              onPointerUp={this.up}
              onPointerCancel={this.cancelPointer}
              onLostPointerCapture={this.cancelPointer}
              onDoubleClick={(e) => {
                if (this.camera.lens) return;
                const hit = this.pick([
                  e.nativeEvent.offsetX,
                  e.nativeEvent.offsetY,
                ]);
                if (hit) this.focus([hit]);
              }}
              onBlur={(event) => {
                if (
                  this.camera.lens &&
                  event.relatedTarget instanceof HTMLElement &&
                  event.relatedTarget.matches(
                    'input,textarea,select,[contenteditable=true]'
                  )
                )
                  this.exitCamera();
                this.keys.clear();
                this.finish(false);
              }}
              onKeyDown={(e) => this.handleShortcut(e, values.userShortcutMap)}
              onKeyUp={(e) => {
                this.keys.delete(e.code);
                this.fast = e.shiftKey;
              }}
              onWheel={(e) => {
                if (this.camera.lens || this.drag) return;
                this.camera.zoom(
                  Math.exp(Math.max(-1, Math.min(1, e.deltaY * 0.0015)))
                );
                this.props.wake();
              }}
            />
          )}
        </PreferencesContext.Consumer>
        <PreferencesContext.Consumer>
          {(preferences) => {
            const locked = (id: string) =>
              !!layout &&
              isSceneCameraLocked(
                preferences.getEditorStateForProject(project.getProjectUuid())
                  ?.sceneCameraLocks,
                layout.getName(),
                id
              );
            return (
              <>
                {layout && showCameras && (
                  <CameraOverlay
                    ref={this.overlay}
                    layout={layout}
                    selected={selected}
                    editable={cameraSelected && !locked(selected)}
                    onPick={(id) => {
                      this.context?.pickCamera(id);
                      this.canvas.current?.focus();
                      this.props.wake();
                    }}
                    onLensDown={this.lensDown}
                    onLensStep={(delta) => {
                      const edit = this.cameraEdit();
                      if (edit)
                        this.commitCamera(
                          {
                            ...edit,
                            preview: adjustLens(edit.initial, delta),
                          },
                          'lens'
                        );
                    }}
                  />
                )}
                <SpatialToolbar
                  cameraSelected={cameraSelected}
                  navigation={navigation}
                  canApply={!!navigation?.pilot && !locked(navigation.id)}
                  onApply={this.applyPilot}
                  onExit={this.exitCamera}
                  tool={
                    cameraSelected && this.state.tool === 'Scale'
                      ? 'Move'
                      : this.state.tool
                  }
                  freeCamera={this.state.freeCamera}
                  onCameraChange={(freeCamera) => {
                    this.setState({ freeCamera });
                    this.canvas.current?.focus();
                  }}
                  onToolChange={(tool) => {
                    this.hover = undefined;
                    this.setState({ tool }, this.props.wake);
                    this.canvas.current?.focus();
                  }}
                  onFocus={() => {
                    const camera = cameraSelected
                      ? layout?.findSceneCamera(selected)
                      : null;
                    if (camera?.ptr)
                      this.focusCamera(sceneLens(camera, project).pose);
                    else this.focus();
                    this.canvas.current?.focus();
                  }}
                />
              </>
            );
          }}
        </PreferencesContext.Consumer>
        <div
          style={{
            position: 'absolute',
            bottom: 8,
            left: 10,
            zIndex: 2,
            pointerEvents: 'none',
            fontSize: 12,
            color: 'white',
            background: '#131924cc',
            borderRadius: 4,
            padding: '4px 8px',
          }}
        >
          {navigation ? (
            navigation.pilot ? (
              <Trans>Drag to look · WASD / QE to move · Esc to cancel</Trans>
            ) : (
              <Trans>Esc to exit camera</Trans>
            )
          ) : (
            <Trans>
              Alt + drag orbit · Shift + drag pan · Right drag look · WASD / QE
              fly · F focus · Ctrl toggle snap
            </Trans>
          )}
        </div>
      </>
    );
  }
}
