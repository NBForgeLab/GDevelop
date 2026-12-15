namespace gdjs {
  /** Near then far, each ordered top-left, top-right, bottom-left, bottom-right.
   * All points are in scene coordinates. Display shortening leaves the lens intact.
   */
  export function cameraFrustum3D(
    pose: SceneCamera3D,
    width: number,
    height: number,
    exact: boolean
  ) {
    const orientation = new PIXI3D.Quaternion();
    gdjs.Pixi3DTools.setQuaternionFromEulerZYX(
      orientation,
      pose.tilt.x,
      pose.tilt.y,
      -gdjs.toRad(pose.rotation)
    );
    const aspect = width / height;
    const slope = Math.tan(gdjs.toRad(pose.fieldOfView) / 2) / pose.zoom;
    const far = exact
      ? pose.farPlane
      : Math.min(pose.farPlane, pose.nearPlane + 2 * Math.max(width, height));
    const corners: PIXI3D.Vector3[] = [];
    for (const distance of [pose.nearPlane, far]) {
      const y = pose.orthographic
        ? (pose.extent || height) / (2 * pose.zoom)
        : slope * distance;
      for (let i = 0; i < 4; i++) {
        const point = new PIXI3D.Vector3(
          (i % 2 ? 1 : -1) * y * aspect,
          i < 2 ? y : -y,
          -distance
        ).applyQuaternion(orientation);
        point.set(pose.x + point.x, pose.y - point.y, pose.z + point.z);
        corners.push(point);
      }
    }
    return { corners, far, shortened: far < pose.farPlane };
  }
}
namespace gdjs {
  export type CameraHelperSettings = {
    scene: string;
    selected: string;
    locked: string[];
    visible: boolean;
    exact: boolean;
    width: number;
    height: number;
  };

  type Icon = {
    button: HTMLButtonElement;
    direction: HTMLElement;
    data: SceneCamera3DData;
    pose: SceneCamera3D;
  };
  type Point = { x: number; y: number; z: number };
  const edges = [
    [0, 1],
    [1, 3],
    [3, 2],
    [2, 0],
    [4, 5],
    [5, 7],
    [7, 6],
    [6, 4],
    [0, 4],
    [1, 5],
    [2, 6],
    [3, 7],
  ];

  /** Editor-only screen overlay. No scene meshes, lights, hit areas or bounds. */
  export class CameraHelpers3D {
    private readonly root = document.createElement('div');
    private readonly lines = document.createElementNS(
      'http://www.w3.org/2000/svg',
      'svg'
    );
    private readonly wire = document.createElementNS(
      'http://www.w3.org/2000/svg',
      'path'
    );
    private readonly leaders = document.createElementNS(
      'http://www.w3.org/2000/svg',
      'path'
    );
    private readonly icons = new Map<string, Icon>();
    private readonly view = new PIXI3D.Matrix4();
    private readonly cameraWorld = new PIXI3D.Matrix4();
    private readonly projection = new PIXI3D.Matrix4();
    private readonly lens = document.createElement('button');
    private readonly border = document.createElementNS(
      'http://www.w3.org/2000/svg',
      'path'
    );
    private readonly a = new PIXI3D.Vector3();
    private readonly b = new PIXI3D.Vector3();
    private gizmo: gdjs.TransformGizmo3D | null = null;
    private active: Icon | null = null;
    private drag: { id: number; y: number; value: number } | null = null;
    private dummy: gdjs.DummyTransform3D = {
      position: new PIXI3D.Vector3(),
      quaternion: new PIXI3D.Quaternion(),
      eulerZYX: [0, 0, 0],
      scale: new PIXI3D.Vector3(1, 1, 1),
    };
    get selectedId() {
      return this.active?.data.persistentUuid;
    }

    get dragging() {
      return !!(this.drag || this.gizmo?.dragging);
    }
    private changed = false;
    private lastDefinitions: ReadonlyMap<string, SceneCamera3DData> | null =
      null;
    private lastWidth = 0;
    private lastHeight = 0;
    private lastSelection = '';
    private lastMode = '';
    private lastStart = '';
    private readonly lastView = new Float64Array(16);
    private readonly lastProjection = new Float64Array(16);
    private bounds: ReturnType<typeof cameraFrustum3D> | null = null;
    private settings: CameraHelperSettings;
    private readonly editor: InGameEditor;
    private readonly scene: RuntimeScene;

    constructor(
      editor: InGameEditor,
      scene: RuntimeScene,
      parent: HTMLElement,
      settings: CameraHelperSettings
    ) {
      this.editor = editor;
      this.scene = scene;
      this.settings = settings;
      this.root.style.cssText =
        'position:absolute;inset:0;pointer-events:none;overflow:hidden';
      this.lines.style.cssText =
        'position:absolute;inset:0;width:100%;height:100%;pointer-events:none';
      this.wire.setAttribute('fill', 'none');
      this.wire.setAttribute('stroke', '#58ceff');
      this.wire.setAttribute('stroke-width', '1.5');
      this.border.setAttribute('fill', 'none');
      this.border.setAttribute('stroke', '#153c5e');
      this.border.setAttribute('stroke-opacity', '0.65');
      this.border.setAttribute('stroke-width', '3');
      this.leaders.setAttribute('stroke', '#283e5d');
      this.leaders.setAttribute('stroke-width', '1.5');
      this.lines.append(this.border, this.wire, this.leaders);
      this.lens.type = 'button';
      this.lens.dataset.cameraLens = '';
      this.lens.style.cssText =
        'display:none;position:absolute;left:0;top:0;pointer-events:auto;cursor:ns-resize;touch-action:none;background:#112439;color:#daf6ff;font:600 12px sans-serif;border:1px solid #58ceff;border-radius:5px;padding:4px 7px;white-space:nowrap';
      this.lens.onpointerdown = (event) => {
        if (!this.active || event.button !== 0 || this.drag) return;
        event.stopPropagation();
        const pose = this.active.pose;
        this.drag = {
          id: event.pointerId,
          y: event.clientY,
          value: pose.orthographic
            ? pose.extent || this.settings.height
            : pose.fieldOfView,
        };
        this.lens.setPointerCapture(event.pointerId);
      };
      this.lens.onpointermove = (event) => {
        if (!this.active || !this.drag || this.drag.id !== event.pointerId)
          return;
        const pose = this.active.pose;
        const delta = this.drag.y - event.clientY;
        if (pose.orthographic)
          pose.extent = Math.max(
            0.01,
            Math.min(1e8, this.drag.value * Math.exp(delta / 120))
          );
        else
          pose.fieldOfView = Math.max(
            1,
            Math.min(179, this.drag.value + delta / 4)
          );
        this.changed = true;
        this.bounds = null;
      };
      this.lens.onpointerup = (event) => {
        if (this.drag?.id !== event.pointerId) return;
        this.drag = null;
        this.finish();
      };
      this.lens.onlostpointercapture = () => {
        if (this.drag) this.cancel();
      };
      this.root.append(this.lines, this.lens);
      parent.appendChild(this.root);
      window.addEventListener('keydown', this.onKey, true);
      window.addEventListener('blur', this.cancel);
      window.addEventListener('pointercancel', this.cancel, true);
      window.addEventListener('lostpointercapture', this.onLostCapture, true);
    }

    private onLostCapture = (event: PointerEvent) => {
      if (
        this.gizmo?.dragging &&
        event.target === this.editor.getRuntimeGame().getRenderer().getCanvas()
      )
        this.cancel();
    };

    private onKey = (event: KeyboardEvent) => {
      if (event.key !== 'Escape' || !(this.drag || this.gizmo?.dragging))
        return;
      event.stopImmediatePropagation();
      event.preventDefault();
      this.cancel();
    };

    private cancel = () => {
      const drag = this.drag;
      this.drag = null;
      if (drag && this.lens.hasPointerCapture(drag.id))
        this.lens.releasePointerCapture(drag.id);
      if (this.active)
        this.active.pose = new gdjs.SceneCamera3D(this.scene, this.active.data);
      this.gizmo?.dispose();
      this.gizmo = null;
      this.lastDefinitions = null;
      this.active = null;
      this.bounds = null;
      this.changed = false;
    };

    private finish() {
      if (!this.active || !this.changed) return;
      this.changed = false;
      const { data, pose } = this.active;
      this.editor
        .getRuntimeGame()
        ._debuggerClient?.sendSceneCameraEdit(data.persistentUuid, {
          x: pose.x,
          y: pose.y,
          z: pose.z,
          rotationX: gdjs.toDegrees(pose.tilt.x),
          rotationY: gdjs.toDegrees(pose.tilt.y),
          rotationZ: pose.rotation,
          fieldOfView: pose.fieldOfView,
          orthographicExtent: pose.extent,
        });
    }

    private attach(icon: Icon, world: SceneView3D) {
      const { pose } = icon;
      this.dummy.position.set(pose.x, pose.y, pose.z);
      // Gizmo rotations live in the Y-down scene frame. Camera orientation
      // is defined in Pixi's Y-up frame except for the clockwise Z angle.
      gdjs.Pixi3DTools.setQuaternionFromEulerZYX(
        this.dummy.quaternion,
        -pose.tilt.x,
        pose.tilt.y,
        gdjs.toRad(pose.rotation)
      );
      const gizmo = (this.gizmo = new gdjs.TransformGizmo3D(
        world.view.camera,
        this.editor.getRuntimeGame().getRenderer().getCanvas() || undefined,
        this.scene.getRenderer3DWorldScale(),
        this.scene.getRenderer3DInverseWorldScale(),
        true
      ));
      gizmo.attach(this.dummy);
      world.view.root.addChild(gizmo.getHelper());
      gizmo.addEventListener('change', () => {
        if (!gizmo.dragging) {
          this.finish();
          return;
        }
        if (!gizmo.moved) return;
        const grid = this.editor.getEditorGrid();
        const snap = grid.isSnappingEnabled(
          this.editor.getRuntimeGame().getInputManager()
        );
        if (gizmo.mode === 'translate') {
          const p = this.dummy.position;
          if (gizmo.axis?.includes('X'))
            pose.x = snap ? grid.getSnappedX(p.x) : p.x;
          if (gizmo.axis?.includes('Y'))
            pose.y = snap ? grid.getSnappedY(p.y) : p.y;
          if (gizmo.axis?.includes('Z'))
            pose.z = snap ? grid.getSnappedZ(p.z) : p.z;
          this.dummy.position.set(pose.x, pose.y, pose.z);
        } else {
          const euler = gdjs.Pixi3DTools.getEulerZYXFromQuaternion(
            this.dummy.quaternion
          );
          pose.tilt.x = -euler[0];
          pose.tilt.y = euler[1];
          pose.rotation = gdjs.toDegrees(euler[2]);
        }
        this.bounds = null;
        this.changed = true;
      });
    }

    dispose() {
      this.cancel();
      this.root.remove();
      this.icons.clear();
      window.removeEventListener('keydown', this.onKey, true);
      window.removeEventListener('blur', this.cancel);
      window.removeEventListener('pointercancel', this.cancel, true);
      window.removeEventListener(
        'lostpointercapture',
        this.onLostCapture,
        true
      );
    }

    private createIcon(data: SceneCamera3DData): Icon {
      const button = document.createElement('button');
      button.type = 'button';
      button.dataset.sceneCameraId = data.persistentUuid;
      button.style.cssText =
        'position:absolute;left:0;top:0;width:30px;height:26px;display:grid;place-items:center;border:1px solid #ddeafe;border-radius:6px;box-shadow:0 1px 4px #081939a0;color:white;padding:0;cursor:pointer;pointer-events:auto';
      button.innerHTML =
        '<svg width="21" height="16" viewBox="0 0 21 16" fill="currentColor"><rect x="1" y="3" width="13" height="11" rx="2"/><path d="M15 6L20 3V14L15 11Z"/></svg><span style="position:absolute;left:-7px;top:-10px;font-size:14px;color:#ffdb61;text-shadow:0 0 3px black"></span>';
      button.onclick = () => {
        this.editor
          .getRuntimeGame()
          ._debuggerClient?.sendSceneCameraEdit(data.persistentUuid);
      };
      const direction = document.createElement('span');
      direction.style.cssText =
        'position:absolute;left:15px;top:13px;pointer-events:none;transform-origin:0 0';
      direction.innerHTML =
        '<svg width="10" height="12" viewBox="0 0 10 12" style="position:absolute;left:28px;top:-6px"><path d="M1 1L9 6L1 11Z" fill="#73dcff" stroke="#16354e" stroke-width="1.3"/></svg>';
      button.prepend(direction);
      this.root.appendChild(button);
      const entry = {
        button,
        direction,
        data,
        pose: new gdjs.SceneCamera3D(this.scene, data),
      };
      this.icons.set(data.persistentUuid, entry);
      return entry;
    }

    update(settings: CameraHelperSettings, world: SceneView3D) {
      const definitions = this.scene.getSceneCameras();
      const width = this.root.clientWidth,
        height = this.root.clientHeight;
      if (!width || !height) return;
      const mode = this.editor.getCameraTransformMode();
      const selected = this.editor.getSelectedObjects().length
        ? ''
        : settings.selected;
      const locked = settings.locked.includes(selected);
      if (
        this.active &&
        (this.active.data !== definitions.get(selected) ||
          settings.width !== this.settings.width ||
          settings.height !== this.settings.height ||
          settings.exact !== this.settings.exact ||
          locked !== this.settings.locked.includes(selected) ||
          (this.gizmo && mode !== this.gizmo.mode))
      )
        this.cancel();
      const camera = world.view.camera;
      const scale = this.scene.getRenderer3DInverseWorldScale();
      this.view.getInverse(camera.getGlobalTransform(this.cameraWorld));
      camera.computeProjection(width / height, this.projection);
      const startId = this.scene.getActiveSceneCameraId();
      let redraw =
        this.lastDefinitions !== definitions ||
        this.settings !== settings ||
        this.lastWidth !== width ||
        this.lastHeight !== height ||
        this.lastMode !== mode ||
        this.lastSelection !== selected ||
        this.lastStart !== startId ||
        (!this.bounds && !!this.active);
      if (this.gizmo) {
        const grid = this.editor.getEditorGrid();
        this.gizmo.setRotationSnap(
          grid.isSnappingEnabled(this.editor.getRuntimeGame().getInputManager())
            ? gdjs.toRad(grid.rotationSnapDegrees)
            : null
        );
      }
      for (let i = 0; i < 16; ++i) {
        if (
          this.lastView[i] !== this.view.elements[i] ||
          this.lastProjection[i] !== this.projection.elements[i]
        )
          redraw = true;
      }
      if (!redraw) return;
      this.lastView.set(this.view.elements);
      this.lastProjection.set(this.projection.elements);
      this.lastWidth = width;
      this.lastHeight = height;
      this.lastSelection = selected;
      this.lastMode = mode;
      this.lastStart = startId;
      this.lastDefinitions = definitions;
      this.settings = settings;
      for (const [id, icon] of this.icons) {
        if (!definitions.has(id)) {
          icon.button.remove();
          this.icons.delete(id);
        }
      }
      const toEye = (p: Point, out: PIXI3D.Vector3) => {
        out.set(p.x * scale, -p.y * scale, p.z * scale);
        out.applyMatrix4(this.view);
      };
      const project = (p: PIXI3D.Vector3) => {
        p.applyMatrix4(this.projection);
        p.x = (width * (p.x + 1)) / 2;
        p.y = (height * (1 - p.y)) / 2;
      };
      let lines = '';
      const line = (start: Point, end: Point) => {
        const a = this.a,
          b = this.b;
        toEye(start, a);
        toEye(end, b);
        // Clip before division, including when looking out through a frustum.
        const z = -camera.near;
        if (a.z > z && b.z > z) return;
        if (a.z > z || b.z > z) {
          const t = (z - a.z) / (b.z - a.z);
          (a.z > z ? a : b).set(
            a.x + t * (b.x - a.x),
            a.y + t * (b.y - a.y),
            z
          );
        }
        project(a);
        project(b);
        lines +=
          'M' +
          a.x.toFixed(2) +
          ' ' +
          a.y.toFixed(2) +
          'L' +
          b.x.toFixed(2) +
          ' ' +
          b.y.toFixed(2);
      };
      let showLens = false;
      // Give the selected icon its true projection. Offset overlapping buttons
      // only, keeping the gizmo, frustum and all scene coordinates untouched.
      const occupied = new Map<number, { x: number; y: number }>();
      const stride = Math.ceil(width / 40) + 4;
      const slot = (x: number, y: number) =>
        Math.floor(y / 36) * stride + Math.floor(x / 40);
      const free = (x: number, y: number) => {
        const index = slot(x, y);
        for (let i = -1; i <= 1; i++)
          for (let j = -1; j <= 1; j++) {
            const p = occupied.get(index + i * stride + j);
            if (p && Math.abs(x - p.x) < 40 && Math.abs(y - p.y) < 36)
              return false;
          }
        return true;
      };
      let leaders = '';
      const draw = (id: string, data: SceneCamera3DData) => {
        const icon = this.icons.get(id) || this.createIcon(data);
        if (icon.data !== data) {
          icon.data = data;
          icon.pose = new gdjs.SceneCamera3D(this.scene, data);
        }
        const { button, pose } = icon;
        const chosen = selected === id;
        const start = id === startId;
        if (button.title !== data.name) {
          button.title = data.name;
          button.setAttribute('aria-label', data.name);
        }
        const badge = start ? '★' : '';
        if (button.lastElementChild!.textContent !== badge)
          button.lastElementChild!.textContent = badge;
        if (button.dataset.selected !== String(chosen)) {
          button.dataset.selected = String(chosen);
          button.style.background = chosen ? '#0078a6' : '#263449';
          button.style.outline = chosen ? '2px solid #75ddff' : '';
          button.style.zIndex = chosen ? '1' : '0';
        }
        toEye(pose, this.a);
        const visible = this.a.z <= -camera.near && this.a.z >= -camera.far;
        button.style.display = visible ? 'grid' : 'none';
        if (visible) {
          project(this.a);
          const x = this.a.x,
            y = this.a.y;
          let bx = x,
            by = y;
          if (x >= 0 && y >= 0 && x <= width && y <= height) {
            for (let n = 0; !free(bx, by) && n < definitions.size * 4; ++n) {
              const step = 1 + Math.floor(n / 4);
              const side = n % 4;
              bx = x + (side === 0 ? -48 : side === 1 ? 48 : 0) * step;
              by = y + (side === 2 ? -42 : side === 3 ? 42 : 0) * step;
              if (bx < 18 || by < 18 || bx > width - 18 || by > height - 18) {
                bx = x;
                by = y;
              }
            }
            occupied.set(slot(bx, by), { x: bx, y: by });
            if (bx !== x || by !== y)
              leaders += 'M' + x + ' ' + y + 'L' + bx + ' ' + by;
          }
          button.style.transform =
            'translate(' + (bx - 15) + 'px,' + (by - 13) + 'px)';
          const pitch = pose.tilt.x;
          const yaw = pose.tilt.y;
          const roll = gdjs.toRad(pose.rotation);
          const sx = -Math.sin(yaw) * Math.cos(pitch);
          const sy = Math.sin(pitch);
          const target = this.b;
          target.set(
            (pose.x + sx * Math.cos(roll) + sy * Math.sin(roll)) * scale,
            (-pose.y - sx * Math.sin(roll) + sy * Math.cos(roll)) * scale,
            (pose.z - Math.cos(yaw) * Math.cos(pitch)) * scale
          );
          target.applyMatrix4(this.view);
          project(target);
          const dx = target.x - x,
            dy = target.y - y;
          icon.direction.style.display =
            Math.hypot(dx, dy) > 0.001 ? 'block' : 'none';
          icon.direction.style.transform =
            'rotate(' + Math.atan2(dy, dx) + 'rad)';
          if (chosen && !locked) {
            showLens = true;
            this.lens.style.transform =
              'translate(' +
              (x + Math.max(56, height * 0.14)) +
              'px,' +
              (y - 44) +
              'px)';
            const label = pose.orthographic
              ? (pose.extent || settings.height).toFixed(1) + ' px'
              : pose.fieldOfView.toFixed(1) + '°';
            if (this.lens.textContent !== label) this.lens.textContent = label;
          }
        }
        if (!chosen) return;
        this.active = icon;
        if (!locked && !this.gizmo) this.attach(icon, world);
        if (this.gizmo) {
          if (this.gizmo.mode !== mode) this.gizmo.mode = mode;
          this.gizmo.syncTransform();
        }
        const frustum = (this.bounds ??= cameraFrustum3D(
          pose,
          settings.width,
          settings.height,
          settings.exact
        ));
        const points = frustum.corners;
        for (const [from, to] of edges) line(points[from], points[to]);
        line(pose, {
          x: (points[4].x + points[7].x) / 2,
          y: (points[4].y + points[7].y) / 2,
          z: (points[4].z + points[7].z) / 2,
        });
        this.lines.style.strokeDasharray = frustum.shortened ? '7 4' : 'none';
      };
      const selectedData = definitions.get(selected);
      if (selectedData) draw(selected, selectedData);
      for (const [id, data] of definitions) if (id !== selected) draw(id, data);
      if (this.leaders.getAttribute('d') !== leaders)
        this.leaders.setAttribute('d', leaders);
      if (this.wire.getAttribute('d') !== lines) {
        this.wire.setAttribute('d', lines);
        this.border.setAttribute('d', lines);
      }
      this.lens.style.display = showLens ? 'block' : 'none';
    }
  }
}
