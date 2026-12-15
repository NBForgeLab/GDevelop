namespace gdjs {
  export type CameraNavigationMode = 'look' | 'pilot';
  export type CameraNavigationLabels = {
    look: string;
    pilot: string;
    apply: string;
    cancel: string;
    exit: string;
  };

  /** A temporary camera pose, sharing the editor's existing view and render graph.
   * Orbit/free input controllers never receive pilot input or camera changes.
   */
  export class CameraNavigation3D {
    readonly pose: SceneCamera3D;
    readonly data: SceneCamera3DData;
    readonly mode: CameraNavigationMode;
    private readonly overlay = document.createElement('div');
    private readonly frame = document.createElement('div');
    private readonly tools = document.createElement('div');
    private readonly canvas: HTMLCanvasElement;
    private readonly previousTranslate: string;
    private readonly previousClip: string;
    private readonly keys = new Set<string>();
    private readonly events = new AbortController();
    private readonly originalZoom: number;
    private readonly orientation = new PIXI3D.Quaternion();
    private readonly motion = new PIXI3D.Vector3();
    private pointer: { id: number; x: number; y: number } | null = null;
    private last = 0;
    private moved = false;

    constructor(
      scene: RuntimeScene,
      data: SceneCamera3DData,
      mode: CameraNavigationMode,
      parent: HTMLElement,
      canvas: HTMLCanvasElement,
      labels: CameraNavigationLabels,
      end: (apply: boolean) => void
    ) {
      this.mode = mode;
      this.data = data;
      this.pose = new gdjs.SceneCamera3D(scene, data);
      this.originalZoom = this.pose.zoom;
      this.canvas = canvas;
      this.previousTranslate = canvas.style.translate;
      this.previousClip = canvas.style.clipPath;
      this.overlay.tabIndex = 0;
      this.overlay.dataset.cameraNavigation = mode;
      this.overlay.style.cssText =
        'position:absolute;inset:0;pointer-events:auto;touch-action:none;outline:none;overflow:hidden;z-index:1000';
      this.frame.style.cssText =
        'position:absolute;pointer-events:none;outline:1px solid #8cb3cb;box-shadow:0 0 0 200vmax #10131b';
      this.tools.style.cssText =
        'position:absolute;display:flex;align-items:center;gap:10px;font:600 13px sans-serif;color:white;background:#242836;border-radius:6px;padding:5px 8px;transform:translateX(-50%);white-space:nowrap';
      const title = document.createElement('span');
      title.textContent = labels[mode] + ' · ' + data.name;
      title.style.cssText =
        'overflow:hidden;text-overflow:ellipsis;max-width:30vw';
      this.tools.append(title);
      const button = (name: string, apply: boolean) => {
        const item = document.createElement('button');
        item.type = 'button';
        item.textContent = name;
        item.style.cssText =
          'cursor:pointer;font:inherit;padding:4px 9px;border:1px solid #9babc6;border-radius:4px;color:white;background:' +
          (apply ? '#5551bc' : '#353a48');
        item.onclick = () => end(apply);
        this.tools.append(item);
      };
      if (mode === 'pilot') button(labels.apply, true);
      button(mode === 'look' ? labels.exit : labels.cancel, false);
      this.overlay.append(this.frame, this.tools);
      parent.append(this.overlay);
      const options = { signal: this.events.signal };
      window.addEventListener('blur', () => end(false), options);
      document.addEventListener(
        'visibilitychange',
        () => {
          if (document.hidden) end(false);
        },
        options
      );
      this.overlay.addEventListener(
        'focusout',
        (e) => {
          if (!this.overlay.contains(e.relatedTarget as Node | null))
            end(false);
        },
        options
      );
      this.overlay.addEventListener(
        'keydown',
        (e) => {
          if (e.key === 'Escape') {
            e.preventDefault();
            e.stopPropagation();
            end(false);
            return;
          }
          if (
            e.target !== this.overlay ||
            mode !== 'pilot' ||
            e.ctrlKey ||
            e.metaKey ||
            e.altKey
          )
            return;
          if (
            [
              'KeyW',
              'KeyA',
              'KeyS',
              'KeyD',
              'KeyQ',
              'KeyE',
              'ShiftLeft',
              'ShiftRight',
            ].includes(e.code)
          ) {
            e.stopPropagation();
            e.preventDefault();
            this.keys.add(e.code);
          }
        },
        options
      );
      this.overlay.addEventListener(
        'keyup',
        (e) => this.keys.delete(e.code),
        options
      );
      this.overlay.addEventListener(
        'pointerdown',
        (e) => {
          if (
            mode !== 'pilot' ||
            e.target !== this.overlay ||
            this.pointer ||
            e.button !== 0
          )
            return;
          this.overlay.focus({ preventScroll: true });
          this.overlay.setPointerCapture(e.pointerId);
          this.pointer = { id: e.pointerId, x: e.clientX, y: e.clientY };
          e.preventDefault();
        },
        options
      );
      this.overlay.addEventListener(
        'pointermove',
        (e) => {
          if (!this.pointer || e.pointerId !== this.pointer.id) return;
          const dx = e.clientX - this.pointer.x,
            dy = e.clientY - this.pointer.y;
          this.pose.rotation += dx * 0.2;
          this.pose.tilt.x -= gdjs.toRad(dy * 0.2);
          this.pointer.x = e.clientX;
          this.pointer.y = e.clientY;
          if (dx || dy) this.moved = true;
        },
        options
      );
      this.overlay.addEventListener(
        'pointerup',
        (e) => {
          if (this.pointer?.id === e.pointerId) this.pointer = null;
        },
        options
      );
      this.overlay.addEventListener(
        'lostpointercapture',
        (e) => {
          if (this.pointer?.id === e.pointerId) end(false);
        },
        options
      );
      this.overlay.addEventListener('pointercancel', () => end(false), options);
      this.overlay.focus({ preventScroll: true });
    }

    step(
      area: { minX: number; maxX: number; minY: number; maxY: number },
      width: number,
      height: number
    ) {
      const w = this.overlay.clientWidth,
        h = this.overlay.clientHeight;
      if (!w || !h) return;
      const availableW = (area.maxX - area.minX) * w;
      const availableH = (area.maxY - area.minY) * h;
      const scale = Math.min(
        (availableW - 16) / width,
        (availableH - 64) / height
      );
      if (scale <= 0) return;
      const fw = width * scale,
        fh = height * scale;
      const cx = (w * (area.minX + area.maxX)) / 2,
        cy = (h * (area.minY + area.maxY)) / 2 + 24;
      this.tools.style.left = cx + 'px';
      this.tools.style.top = area.minY * h + 6 + 'px';
      Object.assign(this.frame.style, {
        width: fw + 'px',
        height: fh + 'px',
        left: cx - fw / 2 + 'px',
        top: cy - fh / 2 + 'px',
      });
      // Crop instead of stretching. At the frame edges the ray slopes equal
      // the slopes of the authored game viewport, including optical zoom.
      this.canvas.style.translate = cx - w / 2 + 'px ' + (cy - h / 2) + 'px';
      this.canvas.style.clipPath =
        'inset(' + (h - fh) / 2 + 'px ' + (w - fw) / 2 + 'px)';
      this.pose.zoom = (this.originalZoom * fh) / h;
      if (this.pose.orthographic && !this.data.orthographicExtent)
        this.pose.extent = height;
      const now = performance.now();
      const elapsed = this.last ? Math.min(0.1, (now - this.last) / 1000) : 0;
      this.last = now;
      if (
        !this.keys.size ||
        document.activeElement !== this.overlay ||
        this.mode !== 'pilot'
      )
        return;
      const key = (name: string) => Number(this.keys.has(name));
      this.motion.set(
        key('KeyD') - key('KeyA'),
        key('KeyE') - key('KeyQ'),
        key('KeyS') - key('KeyW')
      );
      if (!this.motion.magnitudeSquared() || !elapsed) return;
      const speed = (key('ShiftLeft') || key('ShiftRight') ? 48 : 6) * 60;
      gdjs.Pixi3DTools.setQuaternionFromEulerZYX(
        this.orientation,
        this.pose.tilt.x,
        this.pose.tilt.y,
        -gdjs.toRad(this.pose.rotation)
      );
      this.motion
        .normalize()
        .applyQuaternion(this.orientation)
        .multiplyScalar(speed * elapsed);
      this.pose.x += this.motion.x;
      this.pose.y -= this.motion.y;
      this.pose.z += this.motion.z;
      this.moved = true;
    }

    finish(apply: boolean) {
      this.events.abort();
      if (this.pointer && this.overlay.hasPointerCapture(this.pointer.id))
        this.overlay.releasePointerCapture(this.pointer.id);
      this.overlay.remove();
      this.canvas.style.translate = this.previousTranslate;
      this.canvas.style.clipPath = this.previousClip;
      if (!apply || !this.moved || this.mode !== 'pilot') return null;
      const p = this.pose;
      return {
        x: p.x,
        y: p.y,
        z: p.z,
        rotationX: gdjs.toDegrees(p.tilt.x),
        rotationY: gdjs.toDegrees(p.tilt.y),
        rotationZ: p.rotation,
        fieldOfView: p.fieldOfView,
        orthographicExtent: this.data.orthographicExtent || 0,
      };
    }
  }
}
