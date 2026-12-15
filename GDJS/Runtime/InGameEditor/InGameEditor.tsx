namespace gdjs {
  const logger = new gdjs.Logger('In-Game editor');

  type HChild = HTMLElement | string | null | false | undefined;

  /**
   * A minimal utility to define DOM elements.
   * Children can be arrays, and empty children (null, false) are skipped.
   * Also copied in InGameDebugger.tsx and PreviewVideoRecordingToolbar.tsx.
   */
  function h(
    tag: keyof HTMLElementTagNameMap,
    attrs: gdjs.PreviewElementAttributes | null,
    ...nodes: (HChild | HChild[])[]
  ): HTMLElement {
    const node: HTMLElement = document.createElement(tag);
    const attributes = attrs || {};
    (Object.keys(attributes) as (keyof typeof attributes)[]).forEach((key) => {
      if (key === 'style') {
        for (const [styleName, value] of Object.entries<string | undefined>(
          attributes.style!
        )) {
          (
            node.style as CSSStyleDeclaration &
              Record<string, string | undefined>
          )[styleName] = value;
        }
      } else if (key === 'onClick') {
        node.addEventListener('click', attributes[key]!);
      } else {
        node.setAttribute(key, '' + attributes[key]);
      }
    });

    for (const child of nodes) {
      for (const element of Array.isArray(child) ? child : [child]) {
        if (element) node.append(element);
      }
    }
    return node;
  }

  type Container3DWithRuntimeObject = PIXI3D.Container3D & {
    gdjsRuntimeObject?: gdjs.RuntimeObject | null;
    _isGdjsEditorHelper?: boolean;
  };

  export type DummyTransform3D = {
    position: PIXI3D.Vector3;
    quaternion: PIXI3D.Quaternion;
    eulerZYX: [float, float, float];
    scale: PIXI3D.Vector3;
  };

  const tagEditorHelper = (node: PIXI3D.Container3D): void => {
    (node as Container3DWithRuntimeObject)._isGdjsEditorHelper = true;
    for (const child of node.children) {
      tagEditorHelper(child);
    }
  };

  const isEditorHelperNode = (node: PIXI3D.Container3D): boolean => {
    let current: PIXI3D.Container3D | null = node;
    while (current) {
      if ((current as Container3DWithRuntimeObject)._isGdjsEditorHelper) {
        return true;
      }
      current = current.parent;
    }
    return false;
  };

  const _rayHelperMat = new (
    typeof PIXI3D !== 'undefined' ? PIXI3D.Matrix4 : class {}
  )() as PIXI3D.Matrix4;

  const buildCursorRay3D = (
    camera3D: PIXI3D.Camera3D,
    normalizedX: float,
    normalizedY: float,
    aspect: float,
    out: PIXI3D.Ray = new PIXI3D.Ray()
  ): PIXI3D.Ray => {
    _rayHelperMat.compose(
      camera3D.position,
      camera3D.quaternion,
      camera3D.scale
    );
    const m = _rayHelperMat.elements;
    const safeAspect = aspect > 0 ? aspect : 1;
    const zoom = camera3D.zoom || 1;

    if (camera3D.mode === 'orthographic') {
      const halfW = camera3D.orthographicSize / zoom;
      const halfH = halfW / safeAspect;
      const lx = normalizedX * halfW;
      const ly = normalizedY * halfH;
      out.origin.set(
        camera3D.position.x + m[0] * lx + m[4] * ly,
        camera3D.position.y + m[1] * lx + m[5] * ly,
        camera3D.position.z + m[2] * lx + m[6] * ly
      );
      out.direction.set(-m[8], -m[9], -m[10]).normalize();
    } else {
      const tanHalfY = Math.tan(gdjs.toRad(camera3D.fov) * 0.5) / zoom;
      const tanHalfX = tanHalfY * safeAspect;
      const lx = normalizedX * tanHalfX;
      const ly = normalizedY * tanHalfY;
      out.origin.copyFrom(camera3D.position);
      out.direction
        .set(
          m[0] * lx + m[4] * ly - m[8],
          m[1] * lx + m[5] * ly - m[9],
          m[2] * lx + m[6] * ly - m[10]
        )
        .normalize();
    }
    return out;
  };

  let sharedUnitBoxWireframeGeometry: PIXI3D.Geometry3D | null = null;
  const getSharedUnitBoxWireframeGeometry = (): PIXI3D.Geometry3D => {
    if (!sharedUnitBoxWireframeGeometry) {
      sharedUnitBoxWireframeGeometry = new PIXI3D.Geometry3D({
        positions: new Float32Array([
          0, 0, 0, 1, 0, 0, 1, 1, 0, 0, 1, 0,
          0, 0, 1, 1, 0, 1, 1, 1, 1, 0, 1, 1,
        ]),
        indices: new Uint16Array([
          0, 1, 1, 2, 2, 3, 3, 0,
          4, 5, 5, 6, 6, 7, 7, 4,
          0, 4, 1, 5, 2, 6, 3, 7,
        ]),
        topology: 'line-list',
      });
    }
    return sharedUnitBoxWireframeGeometry;
  };

  /**
   * Wireframe AABB helper built from a shared unit line-list geometry.
   */
  class BoxWireframeHelper3D extends PIXI3D.Container3D {
    private _material: PIXI3D.FlatMaterial;
    private _mesh: PIXI3D.Mesh3D;

    constructor(color: PIXI.ColorSource = 0xf2a63c, depthTest: boolean = false) {
      super();
      this._material = new PIXI3D.FlatMaterial({
        baseColor: color,
        alpha: 1,
        alphaMode: 'blend',
        fog: false,
        doubleSided: true,
      });
      this._material.state.depthTest = depthTest;
      this._material.state.depthMask = false;
      this._mesh = new PIXI3D.Mesh3D({
        geometry: getSharedUnitBoxWireframeGeometry(),
        material: this._material,
        castShadow: false,
        receiveShadow: false,
      });
      this.addChild(this._mesh);
      tagEditorHelper(this);
    }

    setFromMinMax(
      minX: float,
      minY: float,
      minZ: float,
      maxX: float,
      maxY: float,
      maxZ: float
    ): void {
      this.position.set(minX, minY, minZ);
      this.scale.set(maxX - minX, maxY - minY, maxZ - minZ);
    }

    setDepthTest(depthTest: boolean): void {
      if (this._material.state.depthTest === depthTest) return;
      this._material.state.depthTest = depthTest;
      this._mesh.invalidate();
    }

    setColor(color: PIXI.ColorSource): void {
      this._material.baseColor = color;
    }

    dispose(): void {
      this.removeFromParent();
      this._material.destroy();
    }
  }

  type TransformGizmoAxis = 'X' | 'Y' | 'Z' | 'XY' | 'YZ' | 'XZ' | 'XYZ' | null;

  type TransformGizmoHandleEntry = {
    mesh: PIXI3D.Mesh3D;
    material: PIXI3D.FlatMaterial;
    axis: Exclude<TransformGizmoAxis, null>;
    baseColor: number;
  };

  /**
   * 3D transform gizmo implemented natively with `@pixi/3d` (`Container3D` +
   * `Mesh3D` + `FlatMaterial` + `gdjs.Pixi3DTools.raycastMeshes`).
   * Positioned and oriented in 3D world units inside `view3D.root`, synchronized
   * with a `DummyTransform3D` in GDevelop scene units.
   */
  export class TransformGizmo3D {
    moved = false;
    private _activePointer: number | null = null;
    private _helperRoot: PIXI3D.Container3D;
    private _modeContainers: Record<
      'translate' | 'rotate' | 'scale',
      PIXI3D.Container3D
    >;
    private _handlesByMode: Record<
      'translate' | 'rotate' | 'scale',
      TransformGizmoHandleEntry[]
    >;
    private _geometriesToDestroy: PIXI3D.Geometry3D[] = [];
    private _materialsToDestroy: PIXI3D.FlatMaterial[] = [];

    private _camera: PIXI3D.Camera3D;
    private _domElement: HTMLElement | undefined;
    private _worldScale: float;
    private _inverseWorldScale: float;
    private _target: DummyTransform3D | null = null;
    private _mode: 'translate' | 'rotate' | 'scale' = 'translate';
    private _rotationSnap: float | null = null;
    private _changeListeners: Array<() => void> = [];

    axis: TransformGizmoAxis = null;
    dragging: boolean = false;
    pointStart: PIXI3D.Vector3 = new PIXI3D.Vector3();
    pointEnd: PIXI3D.Vector3 = new PIXI3D.Vector3();

    private _dragStartDummyPos = new PIXI3D.Vector3();
    private _dragStartDummyQuat = new PIXI3D.Quaternion();
    private _dragStartDummyScale = new PIXI3D.Vector3(1, 1, 1);
    private _dragStartWorldPoint = new PIXI3D.Vector3();
    private _dragPlaneNormal = new PIXI3D.Vector3();
    private _dragPlaneConstant = 0;
    private _dragAxisDir = new PIXI3D.Vector3();
    private _dragRotateStartVec = new PIXI3D.Vector3();
    private _lastRay = new PIXI3D.Ray();

    private _onPointerDownBound: (event: PointerEvent) => void;
    private _onPointerMoveBound: (event: PointerEvent) => void;
    private _onPointerUpBound: (event: PointerEvent) => void;

    constructor(
      camera: PIXI3D.Camera3D,
      domElement: HTMLElement | undefined,
      worldScale: float,
      inverseWorldScale: float,
      private readonly _captureHelperPointer = false
    ) {
      this._camera = camera;
      this._domElement = domElement;
      this._worldScale = worldScale;
      this._inverseWorldScale = inverseWorldScale;

      this._helperRoot = new PIXI3D.Container3D();
      this._modeContainers = {
        translate: new PIXI3D.Container3D(),
        rotate: new PIXI3D.Container3D(),
        scale: new PIXI3D.Container3D(),
      };
      this._handlesByMode = { translate: [], rotate: [], scale: [] };

      this._buildGizmoMeshes();
      this._helperRoot.addChild(
        this._modeContainers.translate,
        this._modeContainers.rotate,
        this._modeContainers.scale
      );
      tagEditorHelper(this._helperRoot);
      this.mode = 'translate';

      this._onPointerDownBound = (event) => this._handlePointerDown(event);
      this._onPointerMoveBound = (event) => this._handlePointerMove(event);
      this._onPointerUpBound = event => {
        if (this._captureHelperPointer && event.pointerId !== this._activePointer) return;
        this._activePointer = null;
        this._handlePointerUp();
      };

      if (this._domElement) {
        this._domElement.addEventListener(
          'pointerdown',
          this._onPointerDownBound, this._captureHelperPointer
        );
        window.addEventListener('pointermove', this._onPointerMoveBound);
        window.addEventListener('pointerup', this._onPointerUpBound);
        window.addEventListener('pointercancel', this._onPointerUpBound);
      }
    }

    get mode(): 'translate' | 'rotate' | 'scale' {
      return this._mode;
    }

    set mode(value: 'translate' | 'rotate' | 'scale') {
      this._mode = value;
      this._modeContainers.translate.visible = value === 'translate';
      this._modeContainers.rotate.visible = value === 'rotate';
      this._modeContainers.scale.visible = value === 'scale';
      this.axis = null;
      this._refreshHighlight();
    }

    getHelper(): PIXI3D.Container3D {
      return this._helperRoot;
    }

    attach(target: DummyTransform3D): void {
      this._target = target;
      this.syncTransform();
    }

    detach(): void {
      this._target = null;
      this.dragging = false;
      this.axis = null;
    }

    setRotationSnap(snapRad: float | null): void {
      this._rotationSnap = snapRad;
    }

    addEventListener(eventName: 'change', listener: () => void): void {
      if (eventName === 'change') {
        this._changeListeners.push(listener);
      }
    }

    private _emitChange(): void {
      for (const listener of this._changeListeners) {
        listener();
      }
    }

    syncTransform(): void {
      if (!this._target) return;
      this._helperRoot.position.set(
        this._target.position.x * this._inverseWorldScale,
        -this._target.position.y * this._inverseWorldScale,
        this._target.position.z * this._inverseWorldScale
      );
      // Orient gizmo to match target orientation only for scale (local axes) or identity for world translate/rotate.
      if (this._mode === 'scale') {
        gdjs.Pixi3DTools.setQuaternionFromEulerZYX(
          this._helperRoot.quaternion,
          -this._target.eulerZYX[0],
          this._target.eulerZYX[1],
          -this._target.eulerZYX[2]
        );
      } else {
        this._helperRoot.quaternion.identity();
      }
      const dist = Math.max(
        0.1,
        this._helperRoot.position.distanceTo(this._camera.position)
      );
      const gizmoWorldSize =
        this._camera.mode === 'orthographic'
          ? (this._camera.orthographicSize / (this._camera.zoom || 1)) * 0.25
          : dist * Math.tan(gdjs.toRad(this._camera.fov) * 0.5) * 0.25;
      this._helperRoot.scale.set(gizmoWorldSize, gizmoWorldSize, gizmoWorldSize);
    }

    private _makeOverlayMaterial(color: number, alpha: float = 0.9): PIXI3D.FlatMaterial {
      const material = new PIXI3D.FlatMaterial({
        baseColor: color,
        alpha,
        alphaMode: 'blend',
        fog: false,
        doubleSided: true,
      });
      material.state.depthTest = false;
      material.state.depthMask = false;
      this._materialsToDestroy.push(material);
      return material;
    }

    private _addHandleMesh(
      mode: 'translate' | 'rotate' | 'scale',
      axis: Exclude<TransformGizmoAxis, null>,
      geometry: PIXI3D.Geometry3D,
      color: number,
      alpha: float,
      configure: (mesh: PIXI3D.Mesh3D) => void
    ): void {
      const material = this._makeOverlayMaterial(color, alpha);
      const mesh = new PIXI3D.Mesh3D({
        geometry,
        material,
        castShadow: false,
        receiveShadow: false,
      });
      configure(mesh);
      this._modeContainers[mode].addChild(mesh);
      this._handlesByMode[mode].push({ mesh, material, axis, baseColor: color });
    }

    private _buildGizmoMeshes(): void {
      const xColor = 0xf53e63;
      const yColor = 0xa4e507;
      const zColor = 0x36a9f5;
      const xyzColor = 0xffffff;

      const shaftGeo = new PIXI3D.CylinderGeometry({
        radiusTop: 0.025,
        radiusBottom: 0.025,
        height: 0.85,
        radialSegments: 8,
      });
      const coneGeo = new PIXI3D.ConeGeometry({
        radius: 0.075,
        height: 0.24,
        radialSegments: 10,
      });
      const planeGeo = new PIXI3D.PlaneGeometry({ width: 0.28, height: 0.28 });
      const boxTipGeo = new PIXI3D.CubeGeometry({
        width: 0.14,
        height: 0.14,
        depth: 0.14,
      });
      const centerGeo = new PIXI3D.SphereGeometry({
        radius: 0.11,
        widthSegments: 12,
        heightSegments: 8,
      });
      const ringGeo = new PIXI3D.TorusGeometry({
        radius: 0.95,
        tube: 0.03,
        radialSegments: 8,
        tubularSegments: 48,
      });
      this._geometriesToDestroy.push(
        shaftGeo,
        coneGeo,
        planeGeo,
        boxTipGeo,
        centerGeo,
        ringGeo
      );

      // Translate & scale axis specs aligned to GDevelop axes (+X, -Y world = +Y scene, +Z).
      const axisSpecs: Array<{
        axis: 'X' | 'Y' | 'Z';
        color: number;
        rotEuler: [float, float, float];
        dir: [float, float, float];
      }> = [
        { axis: 'X', color: xColor, rotEuler: [0, 0, -Math.PI / 2], dir: [1, 0, 0] },
        { axis: 'Y', color: yColor, rotEuler: [0, 0, Math.PI], dir: [0, -1, 0] },
        { axis: 'Z', color: zColor, rotEuler: [Math.PI / 2, 0, 0], dir: [0, 0, 1] },
      ];

      for (const spec of axisSpecs) {
        this._addHandleMesh('translate', spec.axis, shaftGeo, spec.color, 0.95, (m) => {
          m.position.set(spec.dir[0] * 0.45, spec.dir[1] * 0.45, spec.dir[2] * 0.45);
          m.rotation.set(spec.rotEuler[0], spec.rotEuler[1], spec.rotEuler[2]);
        });
        this._addHandleMesh('translate', spec.axis, coneGeo, spec.color, 0.95, (m) => {
          m.position.set(spec.dir[0] * 0.96, spec.dir[1] * 0.96, spec.dir[2] * 0.96);
          m.rotation.set(spec.rotEuler[0], spec.rotEuler[1], spec.rotEuler[2]);
        });
        this._addHandleMesh('scale', spec.axis, shaftGeo, spec.color, 0.95, (m) => {
          m.position.set(spec.dir[0] * 0.45, spec.dir[1] * 0.45, spec.dir[2] * 0.45);
          m.rotation.set(spec.rotEuler[0], spec.rotEuler[1], spec.rotEuler[2]);
        });
        this._addHandleMesh('scale', spec.axis, boxTipGeo, spec.color, 0.95, (m) => {
          m.position.set(spec.dir[0] * 0.94, spec.dir[1] * 0.94, spec.dir[2] * 0.94);
        });
      }

      // Planar translate handles (XY, YZ, XZ)
      this._addHandleMesh('translate', 'XY', planeGeo, zColor, 0.45, (m) => {
        m.position.set(0.32, -0.32, 0);
      });
      this._addHandleMesh('translate', 'XZ', planeGeo, yColor, 0.45, (m) => {
        m.position.set(0.32, 0, 0.32);
        m.rotation.set(Math.PI / 2, 0, 0);
      });
      this._addHandleMesh('translate', 'YZ', planeGeo, xColor, 0.45, (m) => {
        m.position.set(0, -0.32, 0.32);
        m.rotation.set(0, Math.PI / 2, 0);
      });

      // Center XYZ handles
      this._addHandleMesh('translate', 'XYZ', centerGeo, xyzColor, 0.6, () => {});
      this._addHandleMesh('scale', 'XYZ', boxTipGeo, xyzColor, 0.85, () => {});

      // Pixi TorusGeometry lies in XZ. Align its normal with the axis
      // used by the rotation constraint and the pointer intersection plane.
      this._addHandleMesh('rotate', 'X', ringGeo, xColor, 0.9, (m) => {
        m.rotation.set(0, 0, Math.PI / 2);
      });
      this._addHandleMesh('rotate', 'Y', ringGeo, yColor, 0.9, () => {});
      this._addHandleMesh('rotate', 'Z', ringGeo, zColor, 0.9, (m) => {
        m.rotation.set(Math.PI / 2, 0, 0);
      });
    }

    private _refreshHighlight(): void {
      const entries = this._handlesByMode[this._mode];
      for (const entry of entries) {
        const highlighted =
          this.axis !== null &&
          (entry.axis === this.axis ||
            (entry.axis.length === 1 && this.axis.includes(entry.axis)));
        entry.material.baseColor = highlighted ? 0xeeeeee : entry.baseColor;
        entry.material.alpha = highlighted
          ? 1.0
          : entry.axis.length === 2
            ? 0.45
            : 0.95;
      }
    }

    private _computeRayFromEvent(event: PointerEvent): boolean {
      if (!this._domElement) return false;
      const rect = this._domElement.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return false;
      const nx = ((event.clientX - rect.left) / rect.width) * 2 - 1;
      const ny = -((event.clientY - rect.top) / rect.height) * 2 + 1;
      buildCursorRay3D(
        this._camera,
        nx,
        ny,
        rect.width / rect.height,
        this._lastRay
      );
      return true;
    }

    private _pickAxis(): TransformGizmoAxis {
      const activeContainer = this._modeContainers[this._mode];
      this.syncTransform();
      const hits = gdjs.Pixi3DTools.raycastMeshes(
        this._lastRay,
        [activeContainer],
        true
      );
      if (hits.length === 0) return null;
      const hitMesh = hits[0].object;
      const match = this._handlesByMode[this._mode].find(
        (entry) => entry.mesh === hitMesh
      );
      return match ? match.axis : null;
    }

    private _getAxisWorldDirection(axis: string): PIXI3D.Vector3 {
      const localDir = new PIXI3D.Vector3(
        axis === 'X' ? 1 : 0,
        axis === 'Y' ? -1 : 0,
        axis === 'Z' ? 1 : 0
      );
      if (this._mode === 'scale') {
        localDir.applyQuaternion(this._helperRoot.quaternion);
      }
      return localDir.normalize();
    }

    private _intersectDragPlane(out: PIXI3D.Vector3): boolean {
      const denom = this._dragPlaneNormal.dot(this._lastRay.direction);
      if (Math.abs(denom) < 1e-6) return false;
      const t =
        -(this._dragPlaneNormal.dot(this._lastRay.origin) + this._dragPlaneConstant) /
        denom;
      if (!Number.isFinite(t)) return false;
      out
        .copyFrom(this._lastRay.origin)
        .addScaledVector(this._lastRay.direction, t);
      return true;
    }

    private _handlePointerDown(event: PointerEvent): void {
      if (event.button !== 0 || !this._target) return;
      if (!this._computeRayFromEvent(event)) return;
      const picked = this._pickAxis();
      if (!picked) return;

      if (this._captureHelperPointer) {
        event.preventDefault();
        event.stopImmediatePropagation();
        this._activePointer = event.pointerId;
        this._domElement?.setPointerCapture(event.pointerId);
      }
      this.moved = false;
      this.axis = picked;
      this._emitChange();
      this.dragging = true;
      this._refreshHighlight();
      this._dragStartDummyPos.copyFrom(this._target.position);
      this._dragStartDummyQuat.copyFrom(this._target.quaternion);
      this._dragStartDummyScale.copyFrom(this._target.scale);

      const centerWorld = this._helperRoot.position.clone();
      const camDir = new PIXI3D.Vector3()
        .copyFrom(this._camera.position)
        .subtract(centerWorld)
        .normalize();

      if (this._mode === 'rotate') {
        const rotAxis = this._getAxisWorldDirection(picked);
        this._dragAxisDir.copyFrom(rotAxis);
        this._dragPlaneNormal.copyFrom(rotAxis);
        if (Math.abs(this._dragPlaneNormal.dot(camDir)) < 0.1) {
          this._dragPlaneNormal.copyFrom(camDir);
        }
      } else if (picked.length === 2) {
        if (picked === 'XY') this._dragPlaneNormal.set(0, 0, 1);
        else if (picked === 'XZ') this._dragPlaneNormal.set(0, -1, 0);
        else this._dragPlaneNormal.set(1, 0, 0);
      } else if (picked === 'XYZ') {
        this._dragPlaneNormal.copyFrom(camDir);
      } else {
        this._dragAxisDir.copyFrom(this._getAxisWorldDirection(picked));
        const cross = new PIXI3D.Vector3().cross.call(
          new PIXI3D.Vector3().copyFrom(camDir),
          this._dragAxisDir
        );
        this._dragPlaneNormal
          .copyFrom(this._dragAxisDir)
          .cross(cross)
          .normalize();
        if (this._dragPlaneNormal.magnitudeSquared() < 1e-6) {
          this._dragPlaneNormal.copyFrom(camDir);
        }
      }

      this._dragPlaneConstant = -this._dragPlaneNormal.dot(centerWorld);
      if (!this._intersectDragPlane(this._dragStartWorldPoint)) {
        this._dragStartWorldPoint.copyFrom(centerWorld);
      }
      this.pointStart.set(0, 0, 0);
      this.pointEnd.set(0, 0, 0);
      this._dragRotateStartVec
        .copyFrom(this._dragStartWorldPoint)
        .subtract(centerWorld);
      this._emitChange();
    }

    private _handlePointerMove(event: PointerEvent): void {
      if (this._activePointer !== null && this._activePointer !== event.pointerId) return;
      if (!this._target) return;
      if (!this._computeRayFromEvent(event)) return;

      if (!this.dragging) {
        const picked = this._pickAxis();
        if (picked !== this.axis) {
          this.axis = picked;
          this._refreshHighlight();
        }
        return;
      }

      const currentWorldPoint = new PIXI3D.Vector3();
      if (!this._intersectDragPlane(currentWorldPoint)) return;

      this.moved = true;
      const deltaWorld = currentWorldPoint
        .clone()
        .subtract(this._dragStartWorldPoint);
      const centerWorld = this._helperRoot.position;

      if (this._mode === 'translate') {
        if (this.axis && this.axis.length === 1) {
          const proj = deltaWorld.dot(this._dragAxisDir);
          deltaWorld.copyFrom(this._dragAxisDir).multiplyScalar(proj);
        }
        this.pointEnd.copyFrom(deltaWorld);
        this._target.position.set(
          this._dragStartDummyPos.x + deltaWorld.x * this._worldScale,
          this._dragStartDummyPos.y - deltaWorld.y * this._worldScale,
          this._dragStartDummyPos.z + deltaWorld.z * this._worldScale
        );
      } else if (this._mode === 'scale') {
        const offsetWorld = currentWorldPoint.clone().subtract(centerWorld);
        const startOffsetWorld = this._dragStartWorldPoint
          .clone()
          .subtract(centerWorld);
        this.pointStart.copyFrom(startOffsetWorld);
        this.pointEnd.copyFrom(offsetWorld);

        const gizmoScale = Math.max(1e-4, this._helperRoot.scale.x);
        if (this.axis === 'XYZ') {
          const startDist = Math.max(0.05 * gizmoScale, startOffsetWorld.magnitude());
          const ratio = Math.max(0.01, offsetWorld.magnitude() / startDist);
          this._target.scale.set(
            this._dragStartDummyScale.x * ratio,
            this._dragStartDummyScale.y * ratio,
            this._dragStartDummyScale.z * ratio
          );
        } else if (this.axis) {
          const proj = deltaWorld.dot(this._dragAxisDir);
          const ratio = Math.max(0.01, 1 + proj / gizmoScale);
          this._target.scale.set(
            this.axis === 'X'
              ? this._dragStartDummyScale.x * ratio
              : this._dragStartDummyScale.x,
            this.axis === 'Y'
              ? this._dragStartDummyScale.y * ratio
              : this._dragStartDummyScale.y,
            this.axis === 'Z'
              ? this._dragStartDummyScale.z * ratio
              : this._dragStartDummyScale.z
          );
        }
      } else if (this._mode === 'rotate' && this.axis) {
        const curVec = currentWorldPoint.clone().subtract(centerWorld);
        const startLen = this._dragRotateStartVec.magnitude();
        const curLen = curVec.magnitude();
        if (startLen > 1e-5 && curLen > 1e-5) {
          const v0 = this._dragRotateStartVec.clone().divideScalar(startLen);
          const v1 = curVec.divideScalar(curLen);
          const cross = new PIXI3D.Vector3().copyFrom(v0).cross(v1);
          let angleRad = Math.atan2(
            cross.dot(this._dragAxisDir),
            Math.max(-1, Math.min(1, v0.dot(v1)))
          );
          if (this._rotationSnap && this._rotationSnap > 0) {
            angleRad =
              Math.round(angleRad / this._rotationSnap) * this._rotationSnap;
          }
          // Convert world axis rotation to GDevelop scene coordinates (mirrored on Y, so angle negates).
          const sceneAxisX = this._dragAxisDir.x;
          const sceneAxisY = -this._dragAxisDir.y;
          const sceneAxisZ = this._dragAxisDir.z;
          const deltaQuat = new PIXI3D.Quaternion().setFromAxisAngle(
            { x: sceneAxisX, y: sceneAxisY, z: sceneAxisZ },
            -angleRad
          );
          deltaQuat.multiply(
            this._dragStartDummyQuat,
            this._target.quaternion
          );
          this._target.eulerZYX = gdjs.Pixi3DTools.getEulerZYXFromQuaternion(
            this._target.quaternion
          );
        }
      }

      this.syncTransform();
      this._emitChange();
    }

    private _handlePointerUp(): void {
      if (!this.dragging) return;
      this.dragging = false;
      this._emitChange();
    }

    dispose(): void {
      this.detach();
      if (this._domElement) {
        if (this._activePointer !== null && this._domElement.hasPointerCapture(this._activePointer))
          this._domElement.releasePointerCapture(this._activePointer);
        this._activePointer = null;
        this._domElement.removeEventListener(
          'pointerdown',
          this._onPointerDownBound, this._captureHelperPointer
        );
        window.removeEventListener('pointermove', this._onPointerMoveBound);
        window.removeEventListener('pointerup', this._onPointerUpBound);
        window.removeEventListener('pointercancel', this._onPointerUpBound);
      }
      this._helperRoot.removeFromParent();
      for (const material of this._materialsToDestroy) {
        material.destroy();
      }
      for (const geometry of this._geometriesToDestroy) {
        geometry.destroy();
      }
      this._materialsToDestroy = [];
      this._geometriesToDestroy = [];
    }
  }

  type InstanceDataWithDefaultSize = InstanceData & {
    defaultWidth: float;
    defaultHeight: float;
    defaultDepth: float | undefined;
  };

  type EditedCustomObjectData = ObjectData &
    Omit<CustomObjectConfiguration, 'isInnerAreaFollowingParentSize'> & {
      isFakeObjectForVariantEditor?: boolean;
    };

  const getSvgIconUrl = (game: RuntimeGame, resourceName: string) => {
    const resource = game.getResourceLoader().getResource(resourceName);
    if (!resource) return '';
    return game.getResourceLoader().getFullUrl(resource.file);
  };

  const LEFT_KEY = 37;
  const UP_KEY = 38;
  const RIGHT_KEY = 39;
  const DOWN_KEY = 40;
  const ALT_KEY = 18;
  const DEL_KEY = 46;
  const BACKSPACE_KEY = 8;
  const LEFT_ALT_KEY = gdjs.InputManager.getLocationAwareKeyCode(ALT_KEY, 1);
  const RIGHT_ALT_KEY = gdjs.InputManager.getLocationAwareKeyCode(ALT_KEY, 2);
  const SHIFT_KEY = 16;
  const LEFT_SHIFT_KEY = gdjs.InputManager.getLocationAwareKeyCode(
    SHIFT_KEY,
    1
  );
  const RIGHT_SHIFT_KEY = gdjs.InputManager.getLocationAwareKeyCode(
    SHIFT_KEY,
    2
  );
  const SPACE_KEY = 32;
  const CTRL_KEY = 17;
  const LEFT_CTRL_KEY = gdjs.InputManager.getLocationAwareKeyCode(CTRL_KEY, 1);
  const RIGHT_CTRL_KEY = gdjs.InputManager.getLocationAwareKeyCode(CTRL_KEY, 2);
  const LEFT_META_KEY = gdjs.InputManager.getLocationAwareKeyCode(91, 1);
  const RIGHT_META_KEY = gdjs.InputManager.getLocationAwareKeyCode(93, 2);
  const C_KEY = 67;
  const V_KEY = 86;
  const X_KEY = 88;
  const Y_KEY = 89;
  const Z_KEY = 90;
  const ESC_KEY = 27;
  const EQUAL_KEY = 187;
  const MINUS_KEY = 189;
  const ROTATION_SNAP_DEGREES = 45;

  /**
   * The key codes of the keys that can be used in a shortcut, by the name of
   * the key in the IDE shortcuts (the `code` of the keyboard events).
   */
  const shortcutKeyCodes: { [code: string]: integer } = {
    Tab: 9,
    Space: 32,
    Comma: 188,
    Equal: 187,
    Minus: 189,
    // The input manager stores the numpad keys with their location.
    NumpadAdd: gdjs.InputManager.getLocationAwareKeyCode(107, 3),
    NumpadSubtract: gdjs.InputManager.getLocationAwareKeyCode(109, 3),
  };
  for (let letterIndex = 0; letterIndex < 26; letterIndex++) {
    shortcutKeyCodes['Key' + String.fromCharCode(65 + letterIndex)] =
      65 + letterIndex;
  }
  for (let digit = 0; digit <= 9; digit++) {
    shortcutKeyCodes['Digit' + digit] = 48 + digit;
  }
  for (let functionKeyIndex = 1; functionKeyIndex <= 12; functionKeyIndex++) {
    shortcutKeyCodes['F' + functionKeyIndex] = 111 + functionKeyIndex;
  }

  /**
   * A shortcut parsed from the IDE format (for example "CmdOrCtrl+Shift+KeyW"):
   * the key code of the key and the modifiers that must be pressed with it.
   */
  type ParsedShortcut = {
    keyCode: integer;
    ctrlOrCmd: boolean;
    shift: boolean;
    alt: boolean;
  };

  const parseShortcut = (shortcutString: string): ParsedShortcut | null => {
    if (!shortcutString) return null;

    const parsedShortcut: ParsedShortcut = {
      keyCode: 0,
      ctrlOrCmd: false,
      shift: false,
      alt: false,
    };
    for (const shortcutPart of shortcutString.split('+')) {
      if (shortcutPart === 'CmdOrCtrl') parsedShortcut.ctrlOrCmd = true;
      else if (shortcutPart === 'Shift') parsedShortcut.shift = true;
      else if (shortcutPart === 'Alt') parsedShortcut.alt = true;
      else if (shortcutKeyCodes[shortcutPart] !== undefined)
        parsedShortcut.keyCode = shortcutKeyCodes[shortcutPart];
      else return null;
    }
    return parsedShortcut.keyCode ? parsedShortcut : null;
  };

  /**
   * The keyboard shortcuts of the in-game editor, sent by the IDE (which owns
   * their default values, see `DefaultShortcuts.js`) and customizable there.
   * The keys of the shortcuts are checked with the input manager of the game.
   */
  class InGameEditorShortcuts {
    private _parsedShortcuts: { [commandName: string]: ParsedShortcut } = {};

    /**
     * Set the shortcuts sent by the IDE. A command that is not listed, or
     * whose shortcut can't be parsed, has no shortcut.
     */
    update(shortcuts: { [commandName: string]: string }): void {
      this._parsedShortcuts = {};
      for (const commandName in shortcuts) {
        const parsedShortcut = parseShortcut(shortcuts[commandName]);
        if (parsedShortcut) this._parsedShortcuts[commandName] = parsedShortcut;
      }
    }

    private _areModifiersMatching(
      inputManager: gdjs.InputManager,
      parsedShortcut: ParsedShortcut,
      ignoreShift: boolean
    ): boolean {
      return (
        isControlOrCmdPressed(inputManager) === parsedShortcut.ctrlOrCmd &&
        isAltPressed(inputManager) === parsedShortcut.alt &&
        (ignoreShift || isShiftPressed(inputManager) === parsedShortcut.shift)
      );
    }

    /**
     * Check if the shortcut of a command is pressed (held down).
     * `ignoreShift` allows Shift to be used as an extra modifier (for example
     * to move the camera faster) without preventing the shortcut to match.
     */
    isPressed(
      inputManager: gdjs.InputManager,
      commandName: string,
      ignoreShift: boolean = false
    ): boolean {
      const parsedShortcut = this._parsedShortcuts[commandName];
      if (!parsedShortcut) return false;

      return (
        inputManager.isKeyPressed(parsedShortcut.keyCode) &&
        this._areModifiersMatching(inputManager, parsedShortcut, ignoreShift)
      );
    }

    /**
     * Check if the shortcut of a command was just pressed during this frame.
     */
    wasJustPressed(
      inputManager: gdjs.InputManager,
      commandName: string
    ): boolean {
      const parsedShortcut = this._parsedShortcuts[commandName];
      if (!parsedShortcut) return false;

      return (
        inputManager.wasKeyJustPressed(parsedShortcut.keyCode) &&
        this._areModifiersMatching(inputManager, parsedShortcut, false)
      );
    }

    /**
     * Check if a key, with the modifiers currently pressed, is the shortcut of
     * a command: such a key must not be forwarded to the IDE.
     */
    isShortcutKey(inputManager: gdjs.InputManager, keyCode: integer): boolean {
      for (const commandName in this._parsedShortcuts) {
        const parsedShortcut = this._parsedShortcuts[commandName];
        // Shift makes the camera move faster: it's not part of these shortcuts.
        const ignoreShift = moveCameraCommandNames.indexOf(commandName) !== -1;
        if (
          parsedShortcut.keyCode === keyCode &&
          this._areModifiersMatching(inputManager, parsedShortcut, ignoreShift)
        ) {
          return true;
        }
      }
      return false;
    }
  }

  const exceptionallyGetKeyCodeFromLocationAwareKeyCode = (
    locationAwareKeyCode: number
  ): number => {
    return locationAwareKeyCode % 1000;
  };

  const checkHasTouchScreen = (): boolean => {
    // First check if the device is mobile, as all mobile devices have a touchscreen
    // and some older browsers don't have support for `navigator.maxTouchPoints`
    if (gdjs.evtTools.common.isMobile()) {
      return true;
    }
    return !!navigator.maxTouchPoints && navigator.maxTouchPoints > 2;
  };

  // See same factors in `newIDE/app/src/Utils/ZoomUtils.js`.
  const zoomInFactor = Math.pow(2, (2 * 1) / 16);
  const zoomOutFactor = Math.pow(2, (-2 * 1) / 16);

  const instanceStateFlag = {
    selected: 1,
    locked: 2,
    hovered: 4,
  };
  const instanceWireframeColor = {
    [instanceStateFlag.hovered]: '#54daff',
    [instanceStateFlag.selected]: '#f2a63c',
    [instanceStateFlag.selected | instanceStateFlag.hovered]: '#ffd200',
    [instanceStateFlag.locked | instanceStateFlag.hovered]: '#b02715',
    [instanceStateFlag.locked | instanceStateFlag.selected]: '#b87f7f',
    [instanceStateFlag.locked |
    instanceStateFlag.selected |
    instanceStateFlag.hovered]: '#f51e02',
  };

  const editorCameraFov = 45;

  /** @category In-Game Editor */
  export type InGameEditorSettings = {
    theme: {
      iconButtonSelectedBackgroundColor: string;
      iconButtonSelectedColor: string;
      toolbarBackgroundColor: string;
      toolbarSeparatorColor: string;
      textColorPrimary: string;
    };
    /**
     * The shortcuts handled by the in-game editor, by command name, in the
     * format of the IDE shortcuts (for example "Shift+KeyW"). A command that
     * is not listed keeps its default shortcut, an empty string removes it.
     */
    shortcuts?: { [commandName: string]: string };
    isRealTime2DEditorEnabled: boolean;
  };

  const defaultInGameEditorSettings: InGameEditorSettings = {
    theme: {
      iconButtonSelectedBackgroundColor: 'black',
      iconButtonSelectedColor: 'black',
      toolbarBackgroundColor: 'black',
      toolbarSeparatorColor: 'black',
      textColorPrimary: 'black',
    },
    shortcuts: {},
    isRealTime2DEditorEnabled: false,
  };

  let hasWindowFocus = true;
  if (typeof window !== 'undefined') {
    window.addEventListener('focus', () => {
      hasWindowFocus = true;
    });
    window.addEventListener('blur', () => {
      hasWindowFocus = false;
    });
  }

  function isDefined<T>(value: T | null | undefined): value is NonNullable<T> {
    return value !== null && value !== undefined;
  }

  type Point3D = [float, float, float];

  type RuntimeObjectWith3D = RuntimeObject &
    Base3DHandler &
    Resizable &
    Scalable &
    Flippable & {
      getCenterZInScene(): float;
      getDrawableZ(): float;
    };

  const is3D = (object: gdjs.RuntimeObject): object is RuntimeObjectWith3D => {
    return gdjs.Base3DHandler.is3D(object);
  };

  interface TextSizeInterface {
    getWrappingWidth(): float;
    getRequestedHeight(): float;
    setWrapping(enable: boolean): void;
    isWrapping(): boolean;
  }

  const isTextObject = (
    object: gdjs.RuntimeObject
  ): object is gdjs.RuntimeObject & TextSizeInterface =>
    'getWrappingWidth' in object &&
    typeof object.getWrappingWidth === 'function' &&
    'getRequestedHeight' in object &&
    typeof object.getRequestedHeight === 'function' &&
    'setWrapping' in object &&
    typeof object.setWrapping === 'function' &&
    'isWrapping' in object &&
    typeof object.isWrapping === 'function';

  type ScreenArea = {
    minX: float;
    minY: float;
    maxX: float;
    maxY: float;
  };

  type AABB3D = {
    min: Point3D;
    max: Point3D;
  };

  type SelectionRotation = {
    /** The rotation applied to the selection, in scene coordinates. */
    quaternion: PIXI3D.Quaternion;
    /** The point, in scene coordinates, around which the objects are rotated. */
    pivot: Point3D;
  };

  type SelectionMovement3D = {
    translationX: float;
    translationY: float;
    translationZ: float;
    rotation: SelectionRotation | null;
    scaleX: float;
    scaleY: float;
    scaleZ: float;
  };

  /** A segment, in the scene coordinates, along which surfaces are searched. */
  export type InGameEditorRay = {
    from: Point3D;
    to: Point3D;
    /** An instance this ray goes through (in addition to the excluded ones). */
    excludedInstanceUuid?: string;
  };

  export type InGameEditorRaycastRequest = {
    rays: Array<InGameEditorRay>;
    /**
     * `3d` finds the meshes of 3D objects, `2d` the hitboxes of 2D objects
     * (only the X and Y of the rays are used).
     */
    mode: '3d' | '2d';
    /** The only objects that can be hit, or null for all of them. */
    includedObjectNames: Array<string> | null;
    excludedObjectNames: Array<string>;
    excludedInstanceUuids: Array<string>;
  };

  /** The first instance hit by a ray. */
  export type InGameEditorRaycastHit = {
    x: float;
    y: float;
    z: float;
    objectName: string;
    instanceUuid: string | null;
  };

  /** What the in-game editor shows (a scene, an external layout or a variant). */
  export type InGameEditorEditedLocation = {
    sceneName: string | null;
    externalLayoutName: string | null;
    eventsBasedObjectType: string | null;
    eventsBasedObjectVariantName: string | null;
  };

  const defaultEffectsData: EffectData[] = [
    {
      effectType: 'Scene3D::HemisphereLight',
      name: 'Default Light for in-game editor',
      doubleParameters: { elevation: 45, intensity: 1, rotation: 90 },
      stringParameters: {
        groundColor: '64;64;64',
        skyColor: '255;255;255',
        top: 'Z+',
      },
      booleanParameters: {},
    },
  ];

  // TODO: factor this?
  const isMacLike =
    typeof navigator !== 'undefined' &&
    navigator.platform.match(/(Mac|iPhone|iPod|iPad)/i)
      ? true
      : false;

  const isControlOrCmdPressed = (inputManager: gdjs.InputManager) => {
    // On macOS, meta key (Apple/Command key) acts as Control key on Windows/Linux.
    return (
      inputManager.isKeyPressed(LEFT_CTRL_KEY) ||
      inputManager.isKeyPressed(RIGHT_CTRL_KEY) ||
      inputManager.isKeyPressed(LEFT_META_KEY) ||
      inputManager.isKeyPressed(RIGHT_META_KEY)
    );
  };

  const isAltPressed = (inputManager: gdjs.InputManager) => {
    return (
      inputManager.isKeyPressed(LEFT_ALT_KEY) ||
      inputManager.isKeyPressed(RIGHT_ALT_KEY)
    );
  };

  const isShiftPressed = (inputManager: gdjs.InputManager) => {
    return (
      inputManager.isKeyPressed(LEFT_SHIFT_KEY) ||
      inputManager.isKeyPressed(RIGHT_SHIFT_KEY)
    );
  };

  const isControlPressedOnly = (inputManager: gdjs.InputManager) => {
    return (
      isControlOrCmdPressed(inputManager) &&
      !isShiftPressed(inputManager) &&
      !isAltPressed(inputManager)
    );
  };

  const isControlPlusShiftPressedOnly = (inputManager: gdjs.InputManager) => {
    return (
      isControlOrCmdPressed(inputManager) &&
      isShiftPressed(inputManager) &&
      !isAltPressed(inputManager)
    );
  };

  const isSpacePressed = (inputManager: gdjs.InputManager) =>
    inputManager.isKeyPressed(SPACE_KEY);

  const shouldDeleteSelection = (inputManager: gdjs.InputManager) => {
    return (
      inputManager.isKeyPressed(DEL_KEY) ||
      inputManager.isKeyPressed(BACKSPACE_KEY)
    );
  };

  const shouldScrollHorizontally = isAltPressed;

  const shouldZoom = (inputManager: gdjs.InputManager) => {
    // Browsers trigger a wheel event with ctrlKey or metaKey to true when the user
    // does a pinch gesture on a trackpad. If this is the case, we zoom.
    // see https://dev.to/danburzo/pinch-me-i-m-zooming-gestures-in-the-dom-a0e
    if (isControlOrCmdPressed(inputManager)) return true;
    if (isMacLike) {
      return isControlOrCmdPressed(inputManager);
    } else {
      return (
        !isControlOrCmdPressed(inputManager) &&
        !isAltPressed(inputManager) &&
        !isShiftPressed(inputManager)
      );
    }
  };

  const pressAndReleaseForClickDuration = 200;
  const timeBetweenClicksForDoubleClick = 400;

  /** Get the identifiers of the touches that are currently active, without the mouse. */
  const getCurrentTouchIdentifiers = (inputManager: gdjs.InputManager) => {
    return inputManager
      .getAllTouchIdentifiers()
      .slice()
      .filter((id) => id !== gdjs.InputManager.MOUSE_TOUCH_ID) // Exclude mouse touch
      .sort((a, b) => a - b); // Ensure stable order to help comparisons.
  };

  const maxDelayBetweenFingersOfAGestureInMs = 150;

  /** The left mouse button, or a finger, used by a tool rather than to move the view. */
  class CapturedLeftMouseButton {
    private _isMovingView = false;
    private _firstTouchStartTime: number | null = null;

    update(inputManager: gdjs.InputManager): void {
      const touchCount = getCurrentTouchIdentifiers(inputManager).length;
      if (touchCount >= 2 || isSpacePressed(inputManager)) {
        this._isMovingView = true;
      } else if (touchCount === 0 && !inputManager.isMouseButtonPressed(0)) {
        this._isMovingView = false;
      }
      if (touchCount === 0) {
        this._firstTouchStartTime = null;
      } else if (this._firstTouchStartTime === null) {
        this._firstTouchStartTime = Date.now();
      }
    }

    isPressed(inputManager: gdjs.InputManager): boolean {
      return (
        inputManager.isMouseButtonPressed(0) &&
        !this._isMovingView &&
        !this._canOtherFingersOfAGestureStillCome()
      );
    }

    private _canOtherFingersOfAGestureStillCome(): boolean {
      return (
        this._firstTouchStartTime !== null &&
        Date.now() - this._firstTouchStartTime <
          maxDelayBetweenFingersOfAGestureInMs
      );
    }
  }

  const getTouchesCentroid = (inputManager: gdjs.InputManager) => {
    const ids = getCurrentTouchIdentifiers(inputManager);
    if (ids.length === 0) return { x: 0, y: 0 };
    let sx = 0;
    let sy = 0;
    for (let i = 0; i < ids.length; i++) {
      sx += inputManager.getTouchX(ids[i]);
      sy += inputManager.getTouchY(ids[i]);
    }
    return { x: sx / ids.length, y: sy / ids.length };
  };

  const getTouchesDistance = (inputManager: gdjs.InputManager) => {
    const ids = getCurrentTouchIdentifiers(inputManager);
    if (ids.length === 0) return 0;
    return Math.hypot(
      inputManager.getTouchX(ids[0]) - inputManager.getTouchX(ids[1]),
      inputManager.getTouchY(ids[0]) - inputManager.getTouchY(ids[1])
    );
  };

  const areSameTouchesSet = (ids1: Array<integer>, ids2: Array<integer>) => {
    if (ids1.length !== ids2.length) return false;
    for (let i = 0; i < ids1.length; i++) {
      if (ids1[i] !== ids2[i]) return false;
    }
    return true;
  };

  const arrowKeys = [LEFT_KEY, RIGHT_KEY, UP_KEY, DOWN_KEY];
  const moveCameraCommandNames = [
    'IN_GAME_EDITOR_MOVE_CAMERA_FORWARD',
    'IN_GAME_EDITOR_MOVE_CAMERA_BACKWARD',
    'IN_GAME_EDITOR_MOVE_CAMERA_LEFT',
    'IN_GAME_EDITOR_MOVE_CAMERA_RIGHT',
    'IN_GAME_EDITOR_MOVE_CAMERA_UP',
    'IN_GAME_EDITOR_MOVE_CAMERA_DOWN',
  ];
  const shouldSwitchToFreeCamera = (
    inputManager: gdjs.InputManager,
    shortcuts: InGameEditorShortcuts
  ) =>
    (!isControlOrCmdPressed(inputManager) &&
      !isAltPressed(inputManager) &&
      !isShiftPressed(inputManager) &&
      arrowKeys.some((key) => inputManager.isKeyPressed(key))) ||
    moveCameraCommandNames.some((commandName) =>
      shortcuts.isPressed(inputManager, commandName, true)
    );

  const snap = (value: float, size: float, offset: float) =>
    size ? offset + size * Math.round((value - offset) / size) : value;

  /**
   * Return the scale ratio giving a size whose far edge (origin + size) is
   * on the grid after moving it by `sizeDelta`.
   * The size is kept at least one grid cell.
   *
   * The delta is additive (like the 2D editor resize handles) so that
   * small objects can be enlarged without dragging far away from the gizmo.
   */
  const getScaleSnappedOnGrid = (
    origin: float,
    initialSize: float,
    sizeDelta: float,
    cellSize: float,
    snapPosition: (position: float) => float
  ): float => {
    if (initialSize <= 0) return 1;
    const snappedEdge = snapPosition(origin + initialSize + sizeDelta);
    const snappedSize = Math.max(cellSize || 1, snappedEdge - origin);
    return snappedSize / initialSize;
  };

  class Selection {
    private _selectedObjects: Array<gdjs.RuntimeObject> = [];

    add(object: gdjs.RuntimeObject) {
      if (!this._selectedObjects.includes(object)) {
        this._selectedObjects.push(object);
      }
    }

    addAll(objects: RuntimeObject[]) {
      for (const object of objects) {
        this.add(object);
      }
    }

    remove(object: gdjs.RuntimeObject) {
      const index = this._selectedObjects.indexOf(object);
      if (index >= 0) {
        this._selectedObjects.splice(index, 1);
      }
    }

    clear() {
      this._selectedObjects = [];
    }

    toggle(object: gdjs.RuntimeObject) {
      const index = this._selectedObjects.indexOf(object);
      if (index < 0) {
        this._selectedObjects.push(object);
      } else {
        this._selectedObjects.splice(index, 1);
      }
    }

    getSelectedObjects() {
      return this._selectedObjects;
    }

    getLastSelectedObject(options?: {
      ignoreIf: (object: gdjs.RuntimeObject) => boolean;
    }): gdjs.RuntimeObject | null {
      if (options && options.ignoreIf) {
        for (let i = this._selectedObjects.length - 1; i >= 0; i--) {
          const object = this._selectedObjects[i];
          if (!options.ignoreIf(object)) {
            return object;
          }
        }
        return null;
      }

      return this._selectedObjects[this._selectedObjects.length - 1] || null;
    }

    getAABB(options?: {
      ignoreIf: (object: gdjs.RuntimeObject) => boolean;
    }): AABB3D | null {
      let aabb: AABB3D | null = null;
      for (const object of this._selectedObjects) {
        if (options && options.ignoreIf(object)) {
          continue;
        }
        const aabb2D: AABB3D = { min: [0, 0, 0], max: [0, 0, 0] };
        getInstanceAABB(object, aabb2D);
        const minZ = is3D(object) ? object.getUnrotatedAABBMinZ() : 0;
        const maxZ = is3D(object) ? object.getUnrotatedAABBMaxZ() : 0;
        if (aabb) {
          aabb.min[0] = Math.min(aabb.min[0], aabb2D.min[0]);
          aabb.min[1] = Math.min(aabb.min[1], aabb2D.min[1]);
          aabb.min[2] = Math.min(aabb.min[2], minZ);
          aabb.max[0] = Math.max(aabb.max[0], aabb2D.max[0]);
          aabb.max[1] = Math.max(aabb.max[1], aabb2D.max[1]);
          aabb.max[2] = Math.max(aabb.max[2], maxZ);
        } else {
          aabb = {
            min: [aabb2D.min[0], aabb2D.min[1], minZ],
            max: [aabb2D.max[0], aabb2D.max[1], maxZ],
          };
        }
      }
      return aabb;
    }
  }

  const isAABBInsidePolygon = (
    polygon: gdjs.Polygon,
    aabb: gdjs.AABB
  ): boolean =>
    gdjs.Polygon.isPointInside(polygon, aabb.min[0], aabb.min[1]) &&
    gdjs.Polygon.isPointInside(polygon, aabb.min[0], aabb.max[1]) &&
    gdjs.Polygon.isPointInside(polygon, aabb.max[0], aabb.max[1]) &&
    gdjs.Polygon.isPointInside(polygon, aabb.max[0], aabb.min[1]);

  /**
   * Return true if the specified position is inside object rotated bounding box.
   *
   * The position should be in "world" coordinates, i.e use gdjs.Layer.convertCoords
   * if you need to pass the mouse or a touch position that you get from gdjs.InputManager.
   */
  const insideObject = (
    object: gdjs.RuntimeObject,
    x: float,
    y: float
  ): boolean => {
    const centerX = object.getCenterXInScene();
    const centerY = object.getCenterYInScene();
    const minX = object.getDrawableX() - centerX;
    const minY = object.getDrawableY() - centerY;
    const maxX = minX + object.getWidth();
    const maxY = minY + object.getHeight();
    const radius =
      Math.max(Math.abs(minX), Math.abs(maxX)) +
      Math.max(Math.abs(minY), Math.abs(maxY));

    const deltaX = x - centerX;
    const deltaY = y - centerY;
    if (Math.abs(deltaX) + Math.abs(deltaY) > radius) {
      return false;
    }
    const angle = gdjs.toRad(object.getAngle());
    const unrotatedX = deltaX * Math.cos(-angle) - deltaY * Math.sin(-angle);
    const unrotatedY = deltaX * Math.sin(-angle) + deltaY * Math.cos(-angle);
    return (
      minX <= unrotatedX &&
      unrotatedX <= maxX &&
      minY <= unrotatedY &&
      unrotatedY <= maxY
    );
  };

  /**
   * Return true if the cursor, or any touch, is on the object.
   *
   * @return true if the cursor, or any touch, is on the object.
   */
  const cursorOnObject = (object: gdjs.RuntimeObject): boolean => {
    const workingPoint: FloatPoint = [0, 0];
    const instanceContainer = object.getInstanceContainer();
    const inputManager = instanceContainer.getGame().getInputManager();
    const layer = instanceContainer.getLayer(object.layer);
    const mousePos = layer.convertCoords(
      inputManager.getCursorX(),
      inputManager.getCursorY(),
      0,
      workingPoint
    );
    if (insideObject(object, mousePos[0], mousePos[1])) {
      return true;
    }
    const touchIds = inputManager.getAllTouchIdentifiers();
    for (let i = 0; i < touchIds.length; ++i) {
      const touchPos = layer.convertCoords(
        inputManager.getTouchX(touchIds[i]),
        inputManager.getTouchY(touchIds[i]),
        0,
        workingPoint
      );
      if (insideObject(object, touchPos[0], touchPos[1])) {
        return true;
      }
    }
    return false;
  };

  /**
   * Workarounds for text objects.
   */
  class RuntimeObjectHelper {
    getObjectWidth(instance: gdjs.RuntimeObject): number {
      return isTextObject(instance) && instance.isWrapping()
        ? instance.getWrappingWidth() || instance.getWidth()
        : instance.getWidth();
    }

    getObjectHeight(instance: gdjs.RuntimeObject): number {
      return isTextObject(instance) && instance.isWrapping()
        ? instance.getRequestedHeight() || instance.getHeight()
        : instance.getHeight();
    }

    getObjectDrawableY(instance: gdjs.RuntimeObject): number {
      return isTextObject(instance) &&
        instance.isWrapping() &&
        instance.getHeight()
        ? ((instance.getDrawableY() - instance.getY()) / instance.getHeight()) *
            this.getObjectHeight(instance) +
            instance.getY()
        : instance.getDrawableY();
    }
  }
  const runtimeObjectHelper = new RuntimeObjectHelper();

  const getUnrotatedInstanceAABB = (
    instance: gdjs.RuntimeObject,
    unrotatedAABB: AABB3D
  ): AABB3D => {
    const minX = instance.getDrawableX();
    const minY = runtimeObjectHelper.getObjectDrawableY(instance);
    const maxX = minX + runtimeObjectHelper.getObjectWidth(instance);
    const maxY = minY + runtimeObjectHelper.getObjectHeight(instance);
    let minZ = 0;
    let maxZ = 0;
    if (is3D(instance)) {
      minZ = instance.getDrawableZ ? instance.getDrawableZ() : instance.getZ();
      maxZ = minZ + instance.getDepth();
    }
    unrotatedAABB.min[0] = minX;
    unrotatedAABB.min[1] = minY;
    unrotatedAABB.min[2] = minZ;
    unrotatedAABB.max[0] = maxX;
    unrotatedAABB.max[1] = maxY;
    unrotatedAABB.max[2] = maxZ;
    return unrotatedAABB;
  };

  const getInstanceAABB = (
    instance: gdjs.RuntimeObject,
    bounds: AABB3D
  ): AABB3D => {
    const angle = (instance.getAngle() * Math.PI) / 180;
    const flippable: gdjs.RuntimeObject & Partial<gdjs.Flippable> = instance;
    const isFlippedX = flippable.isFlippedX?.();
    const isFlippedY = flippable.isFlippedY?.();
    const unrotatedAABB = getUnrotatedInstanceAABB(instance, bounds);
    if (angle === 0 && !isFlippedX && !isFlippedY) {
      return unrotatedAABB;
    }

    // Compute the rotated rectangle of the instance, so we can then
    // compute the new, unrotated AABB out of it.

    const rotatedRectangle = new gdjs.Polygon();
    {
      const unrotatedLeft = unrotatedAABB.min[0];
      const unrotatedTop = unrotatedAABB.min[1];
      const unrotatedRight = unrotatedAABB.max[0];
      const unrotatedBottom = unrotatedAABB.max[1];

      rotatedRectangle.vertices.push([unrotatedLeft, unrotatedTop]);
      rotatedRectangle.vertices.push([unrotatedLeft, unrotatedBottom]);
      rotatedRectangle.vertices.push([unrotatedRight, unrotatedBottom]);
      rotatedRectangle.vertices.push([unrotatedRight, unrotatedTop]);

      let centerX = instance.getCenterXInScene();
      let centerY = instance.getCenterYInScene();
      rotatedRectangle.move(-centerX, -centerY);
      for (const vertex of rotatedRectangle.vertices) {
        if (isFlippedX) {
          vertex[0] = -vertex[0];
        }
        if (isFlippedY) {
          vertex[1] = -vertex[1];
        }
      }
      rotatedRectangle.rotate(angle);
      rotatedRectangle.move(centerX, centerY);
    }

    // Compute the new, unrotated AABB from the rotated rectangle of the instance.
    let left = Number.MAX_VALUE;
    let right = -Number.MAX_VALUE;
    let top = Number.MAX_VALUE;
    let bottom = -Number.MAX_VALUE;
    for (const vertex of rotatedRectangle.vertices) {
      left = Math.min(left, vertex[0]);
      right = Math.max(right, vertex[0]);
      top = Math.min(top, vertex[1]);
      bottom = Math.max(bottom, vertex[1]);
    }

    // Add the 3D coordinates, for which rotation is not considered
    // (but could be if we have a full 3D editor one day).
    bounds.min[0] = left;
    bounds.min[1] = top;
    bounds.max[0] = right;
    bounds.max[1] = bottom;
    return bounds;
  };

  class ObjectMover3D {
    private editor: InGameEditor;
    private _changeHappened = false;
    private startTime = 0;
    // Only used inside `move`, kept here to avoid allocations during a drag.
    private _temporaryRotatedCenterOffset = new (
      typeof PIXI3D !== 'undefined' ? PIXI3D.Vector3 : class {}
    )() as PIXI3D.Vector3;
    private _temporaryRotatedObjectEuler: [float, float, float] = [0, 0, 0];
    private _temporaryRotatedObjectQuaternion = new (
      typeof PIXI3D !== 'undefined' ? PIXI3D.Quaternion : class {}
    )() as PIXI3D.Quaternion;

    constructor(editor: InGameEditor) {
      this.editor = editor;
    }

    _objectInitialPositions: Map<
      gdjs.RuntimeObject,
      {
        x: float;
        y: float;
        z: float;
        centerX: float;
        centerY: float;
        centerZ: float;
        rotationX: float;
        rotationY: float;
        angle: float;
        width: float;
        height: float;
        depth: float;
      }
    > = new Map();

    startMove() {
      this._changeHappened = false;
      this._objectInitialPositions.clear();
      this.startTime = Date.now();
    }

    endMove(): boolean {
      const changeHappened = this._changeHappened;
      this._objectInitialPositions.clear();
      this._changeHappened = false;
      return changeHappened;
    }

    move(
      selectedObjects: Array<gdjs.RuntimeObject>,
      movement: SelectionMovement3D
    ) {
      if (Date.now() - this.startTime < 150) {
        // Avoid miss-clicks gizmo dragging point to change object positions.
        return;
      }
      const rotation = movement.rotation;
      selectedObjects.forEach((object) => {
        if (this.editor.isInstanceLocked(object)) {
          return;
        }

        this._changeHappened =
          this._changeHappened ||
          movement.translationX !== 0 ||
          movement.translationY !== 0 ||
          movement.translationZ !== 0 ||
          !!rotation ||
          movement.scaleX !== 1 ||
          movement.scaleY !== 1 ||
          movement.scaleZ !== 1;

        let initialPosition = this._objectInitialPositions.get(object);
        if (!initialPosition) {
          initialPosition = is3D(object)
            ? {
                x: object.getX(),
                y: object.getY(),
                z: object.getZ(),
                centerX: object.getCenterXInScene(),
                centerY: object.getCenterYInScene(),
                centerZ: object.getCenterZInScene(),
                rotationX: object.getRotationX(),
                rotationY: object.getRotationY(),
                angle: object.getAngle(),
                width: object.getWidth(),
                height: object.getHeight(),
                depth: object.getDepth(),
              }
            : {
                x: object.getX(),
                y: object.getY(),
                z: 0,
                centerX: object.getCenterXInScene(),
                centerY: object.getCenterYInScene(),
                centerZ: 0,
                rotationX: 0,
                rotationY: 0,
                angle: object.getAngle(),
                width: object.getWidth(),
                height: object.getHeight(),
                depth: 0,
              };
          this._objectInitialPositions.set(object, initialPosition);
        }
        // TODO Remove this when we handle 2D instances controls
        if (!is3D(object)) {
          return;
        }
        let translationX = movement.translationX;
        let translationY = movement.translationY;
        let translationZ = movement.translationZ;
        let rotationX = initialPosition.rotationX;
        let rotationY = initialPosition.rotationY;
        let angle = initialPosition.angle;
        if (rotation) {
          // Like in the 2D editor, the selection rotates as a whole around its
          // center: the rotation is applied to each object orientation and
          // each object center is rotated around the pivot.
          const { quaternion, pivot } = rotation;
          const objectQuaternion = this._temporaryRotatedObjectQuaternion;
          gdjs.Pixi3DTools.setQuaternionFromEulerZYX(
            objectQuaternion,
            gdjs.toRad(rotationX),
            gdjs.toRad(rotationY),
            gdjs.toRad(angle)
          );
          quaternion.multiply(objectQuaternion, objectQuaternion);
          const objectEuler = gdjs.Pixi3DTools.getEulerZYXFromQuaternion(
            objectQuaternion,
            this._temporaryRotatedObjectEuler
          );
          rotationX = gdjs.toDegrees(objectEuler[0]);
          rotationY = gdjs.toDegrees(objectEuler[1]);
          angle = gdjs.toDegrees(objectEuler[2]);

          const rotatedCenterOffset = this._temporaryRotatedCenterOffset;
          rotatedCenterOffset
            .set(
              initialPosition.centerX - pivot[0],
              initialPosition.centerY - pivot[1],
              initialPosition.centerZ - pivot[2]
            )
            .applyQuaternion(quaternion);
          translationX +=
            pivot[0] + rotatedCenterOffset.x - initialPosition.centerX;
          translationY +=
            pivot[1] + rotatedCenterOffset.y - initialPosition.centerY;
          translationZ +=
            pivot[2] + rotatedCenterOffset.z - initialPosition.centerZ;
        }
        object.setX(Math.round(initialPosition.x + translationX));
        object.setY(Math.round(initialPosition.y + translationY));
        object.setAngle(gdjs.evtTools.common.mod(Math.round(angle), 360));
        if (movement.scaleX !== 1) {
          object.setWidth(
            Math.round(initialPosition.width * Math.abs(movement.scaleX))
          );
        }
        if (movement.scaleY !== 1) {
          object.setHeight(
            Math.round(initialPosition.height * Math.abs(movement.scaleY))
          );
        }
        if (is3D(object)) {
          object.setZ(Math.round(initialPosition.z + translationZ));
          object.setRotationX(
            gdjs.evtTools.common.mod(Math.round(rotationX), 360)
          );
          object.setRotationY(
            gdjs.evtTools.common.mod(Math.round(rotationY), 360)
          );
          if (movement.scaleZ !== 1) {
            object.setDepth(
              Math.round(initialPosition.depth * Math.abs(movement.scaleZ))
            );
          }
        }
      });
    }
  }

  class ObjectMover2D {
    private editor: InGameEditor;
    private _changeHappened = false;
    private _unrotatedInstanceAABBs = new Map<gdjs.RuntimeObject, AABB3D>();
    private _instanceAABBs = new Map<gdjs.RuntimeObject, AABB3D>();
    private _instancePositions = new Map<gdjs.RuntimeObject, FloatPoint>();
    private _instanceAngles = new Map<gdjs.RuntimeObject, float>();

    constructor(editor: InGameEditor) {
      this.editor = editor;
    }

    startMove() {
      this._changeHappened = false;
      this._unrotatedInstanceAABBs.clear();
      this._instanceAABBs.clear();
      this._instancePositions.clear();
      this._instanceAngles.clear();
    }

    endMove(): boolean {
      const changeHappened = this._changeHappened;
      this._unrotatedInstanceAABBs.clear();
      this._instanceAABBs.clear();
      this._instancePositions.clear();
      this._instanceAngles.clear();
      this._changeHappened = false;
      return changeHappened;
    }

    translate(
      selectedObjects: Array<gdjs.RuntimeObject>,
      translationX: float,
      translationY: float
    ) {
      for (const selectedInstance of selectedObjects) {
        if (this.editor.isInstanceLocked(selectedInstance)) {
          return;
        }
        const initialInstanceOriginPosition =
          this._getOrCreateInstanceOriginPosition(selectedInstance);
        const initialInstanceOriginX = initialInstanceOriginPosition[0];
        const initialInstanceOriginY = initialInstanceOriginPosition[1];

        const newX = initialInstanceOriginX + translationX;
        const newY = initialInstanceOriginY + translationY;

        selectedInstance.setX(Math.round(newX));
        selectedInstance.setY(Math.round(newY));
      }
      this._changeHappened = true;
    }

    rotate(
      selectedObjects: Array<gdjs.RuntimeObject>,
      rotationZ: float,
      fixedPointX: float,
      fixedPointY: float
    ) {
      for (const selectedInstance of selectedObjects) {
        if (this.editor.isInstanceLocked(selectedInstance)) {
          return;
        }
        const initialAABB = this._getOrCreateInstanceAABB(selectedInstance);
        const initialCenterX = (initialAABB.min[0] + initialAABB.max[0]) / 2;
        const initialCenterY = (initialAABB.min[1] + initialAABB.max[1]) / 2;
        const initialAngle = this._getOrCreateInstanceAngle(selectedInstance);
        const initialInstanceOriginPosition =
          this._getOrCreateInstanceOriginPosition(selectedInstance);

        const inputManager = this.editor.getRuntimeGame().getInputManager();
        const shouldSnap = isShiftPressed(inputManager);
        let degreeAngle = rotationZ + initialAngle;
        if (shouldSnap) {
          degreeAngle = Math.round(degreeAngle / 15) * 15;
        }
        // We round the angle to the nearest degree when an instance is rotated in the editor.
        // This is to avoid having a lot of decimals in the angle of instances.
        // It does not prevent the user from having decimals, when editing the angle manually.
        const newAngle = Math.round(((degreeAngle % 360) + 360) % 360);
        selectedInstance.setAngle(newAngle);

        const rotationAngle = ((degreeAngle - initialAngle) * Math.PI) / 180;
        const cosa = Math.cos(-rotationAngle);
        const sina = Math.sin(-rotationAngle);
        const deltaX = initialCenterX - fixedPointX;
        const deltaY = initialCenterY - fixedPointY;
        // We also round the position to the nearest pixel after rotation.
        const newX = Math.round(
          fixedPointX +
            (initialInstanceOriginPosition[0] - initialCenterX) +
            cosa * deltaX +
            sina * deltaY
        );
        const newY = Math.round(
          fixedPointY +
            (initialInstanceOriginPosition[1] - initialCenterY) -
            sina * deltaX +
            cosa * deltaY
        );
        selectedInstance.setX(newX);
        selectedInstance.setY(newY);
      }
      this._changeHappened = true;
    }

    resize(
      selectedObjects: Array<gdjs.RuntimeObject>,
      scaleX: float,
      scaleY: float,
      scaleZ: float,
      fixedPointX: float,
      fixedPointY: float
    ) {
      const inputManager = this.editor.getRuntimeGame().getInputManager();
      const proportional = isShiftPressed(inputManager);
      const hasRotatedInstance = areAnyInstancesNotStraight(selectedObjects);

      for (const selectedInstance of selectedObjects) {
        if (this.editor.isInstanceLocked(selectedInstance)) {
          return;
        }
        const initialUnrotatedInstanceAABB =
          this._getOrCreateUnrotatedInstanceAABB(selectedInstance);
        const initialUnrotatedInstanceWidth =
          initialUnrotatedInstanceAABB.max[0] -
          initialUnrotatedInstanceAABB.min[0];
        const initialUnrotatedInstanceHeight =
          initialUnrotatedInstanceAABB.max[1] -
          initialUnrotatedInstanceAABB.min[1];
        const initialUnrotatedInstanceDepth =
          initialUnrotatedInstanceAABB.max[2] -
          initialUnrotatedInstanceAABB.min[2];
        const initialUnrotatedInstanceCenterX =
          (initialUnrotatedInstanceAABB.max[0] +
            initialUnrotatedInstanceAABB.min[0]) /
          2;
        const initialUnrotatedInstanceCenterY =
          (initialUnrotatedInstanceAABB.max[1] +
            initialUnrotatedInstanceAABB.min[1]) /
          2;

        const initialInstanceOriginPosition =
          this._getOrCreateInstanceOriginPosition(selectedInstance);
        const initialInstanceOriginX = initialInstanceOriginPosition[0];
        const initialInstanceOriginY = initialInstanceOriginPosition[1];

        // Assume a size of 1 pixel to start the resizing
        // if the instance had a size of 0.
        const initialWidth = initialUnrotatedInstanceWidth || 1;
        const initialHeight = initialUnrotatedInstanceHeight || 1;
        const initialDepth = initialUnrotatedInstanceDepth || 1;

        // The position and size of an instance describe the shape
        // before the rotation is applied.
        // The calculus is like a 90° or 270° rotation of the basis around the scaling.
        // The AABB dimensions are the same in both cases and the AABB center
        // is stable by instance rotation. This allows to use the same formula
        // for both 90° or 270°.
        const angle = ((selectedInstance.getAngle() % 360) + 360) % 360;
        let newX = initialInstanceOriginX;
        let newY = initialInstanceOriginY;
        let newWidth = initialWidth;
        let newHeight = initialHeight;
        let newDepth = initialDepth;
        if (
          !proportional &&
          !hasRotatedInstance &&
          (angle === 90 || angle === 270)
        ) {
          newWidth = scaleY * initialWidth;
          newHeight = scaleX * initialHeight;
          newDepth = scaleZ * initialDepth;

          // These 4 variables are the positions and vector after the scaling.
          // It's easier to scale the instance center
          // because it's not affected by the instance rotation.
          const centerX =
            (initialUnrotatedInstanceCenterX - fixedPointX) * scaleX +
            fixedPointX;
          const centerY =
            (initialUnrotatedInstanceCenterY - fixedPointY) * scaleY +
            fixedPointY;
          // and then add the vector from the center to the origin.
          // It's the vector on the unrotated instance
          // and the scale was applied on the rotated one so it's switched.
          const centerToOriginX =
            scaleY * (initialInstanceOriginX - initialUnrotatedInstanceCenterX);
          const centerToOriginY =
            scaleX * (initialInstanceOriginY - initialUnrotatedInstanceCenterY);
          newX = centerX + centerToOriginX;
          newY = centerY + centerToOriginY;
        } else {
          newWidth = scaleX * initialWidth;
          newHeight = scaleY * initialHeight;
          newDepth = scaleZ * initialDepth;
          newX = (initialInstanceOriginX - fixedPointX) * scaleX + fixedPointX;
          newY = (initialInstanceOriginY - fixedPointY) * scaleY + fixedPointY;
        }

        // After resizing, we round the new positions and dimensions to the nearest pixel.
        // This is to avoid having a lot of decimals appearing, and it does not
        // prevent the user from modifying them manually in the inline fields.
        selectedInstance.setX(Math.round(newX));
        selectedInstance.setY(Math.round(newY));

        // Also round the size.
        if (isTextObject(selectedInstance)) {
          selectedInstance.setWrapping(true);
        }
        selectedInstance.setWidth(Math.round(newWidth));
        selectedInstance.setHeight(Math.round(newHeight));
        if (is3D(selectedInstance)) {
          selectedInstance.setDepth(Math.round(newDepth));
        }
      }
      this._changeHappened = true;
    }

    _getOrCreateUnrotatedInstanceAABB(instance: gdjs.RuntimeObject): AABB3D {
      const initialUnrotatedInstanceAABB =
        this._unrotatedInstanceAABBs.get(instance);
      if (initialUnrotatedInstanceAABB) return initialUnrotatedInstanceAABB;

      const unrotatedAABB: AABB3D = {
        min: [0, 0, 0],
        max: [0, 0, 0],
      };
      getUnrotatedInstanceAABB(instance, unrotatedAABB);
      this._unrotatedInstanceAABBs.set(instance, unrotatedAABB);
      return unrotatedAABB;
    }

    _getOrCreateInstanceAABB(instance: gdjs.RuntimeObject): AABB3D {
      const initialAABB = this._instanceAABBs.get(instance);
      if (initialAABB) return initialAABB;

      const aabb: AABB3D = {
        min: [0, 0, 0],
        max: [0, 0, 0],
      };
      getInstanceAABB(instance, aabb);
      this._instanceAABBs.set(instance, aabb);
      return aabb;
    }

    _getOrCreateInstanceOriginPosition(
      instance: gdjs.RuntimeObject
    ): FloatPoint {
      const initialPosition = this._instancePositions.get(instance);
      if (initialPosition) return initialPosition;

      const position: FloatPoint = [instance.getX(), instance.getY()];
      this._instancePositions.set(instance, position);
      return position;
    }

    _getOrCreateInstanceAngle(instance: gdjs.RuntimeObject): number {
      const initialAngle = this._instanceAngles.get(instance);
      if (initialAngle !== undefined) return initialAngle;

      const angle = instance.getAngle();
      this._instanceAngles.set(instance, angle);
      return angle;
    }
  }

  const _forwardCameraMatrix = new (
    typeof PIXI3D !== 'undefined' ? PIXI3D.Matrix4 : class {}
  )() as PIXI3D.Matrix4;

  const getCameraForwardVector = (camera3D: PIXI3D.Camera3D) => {
    _forwardCameraMatrix.compose(
      camera3D.position,
      camera3D.quaternion,
      camera3D.scale
    );
    const elements = _forwardCameraMatrix.elements;
    const forward = new PIXI3D.Vector3(
      -elements[8],
      elements[9],
      -elements[10]
    );
    forward.normalize();

    return { forward };
  };

  /**
   * An item of a toolbar shown by an extension (see `InGameEditor.showToolbar`).
   * @category In-Game Editor
   */
  export type InGameEditorToolbarItem =
    | {
        type: 'button';
        id: string;
        tooltip: string;
        /** An icon (for example the data URL of an SVG), drawn with the color of texts. */
        iconUrl?: string;
        /** A color shown instead of an icon, for example to choose a color. */
        color?: string;
        isActive?: boolean;
        onClick: () => void;
      }
    | {
        type: 'slider';
        id: string;
        tooltip: string;
        /** An icon shown before the slider, as a visual label. */
        iconUrl?: string;
        min: float;
        max: float;
        value: float;
        onChange: (value: float) => void;
      }
    | {
        type: 'color';
        id: string;
        tooltip: string;
        /** The chosen color, like "#ff8000". */
        value: string;
        onChange: (value: string) => void;
      }
    | { type: 'divider'; id: string };

  const supportedToolbarItemTypes: Array<string> = [
    'button',
    'slider',
    'color',
    'divider',
  ];

  /** @category In-Game Editor */
  export class InGameEditor {
    private _editorId: string = '';
    private _runtimeGame: RuntimeGame;
    private _currentScene: gdjs.RuntimeScene | null = null;
    private _editedInstanceContainer: gdjs.RuntimeInstanceContainer | null =
      null;
    private _editedInstanceDataList: InstanceData[] = [];
    private _editedLayerDataList: LayerData[] = [];
    /** Null while switching to another scene or variant. */
    private _editedLocation: InGameEditorEditedLocation | null = null;
    private _selectedLayerName: string = '';
    private _innerArea: AABB3D | null = null;
    private _hasTopVisibleLayerChanged = false;
    private _lastTopVisibleLayer: gdjs.RuntimeLayer | null = null;
    /**
     * The part of the game frame that is not covered by the editor panels,
     * in ratios of the game frame size.
     */
    private _visibleScreenArea: ScreenArea = {
      minX: 0,
      minY: 0,
      maxX: 1,
      maxY: 1,
    };
    private _cameraNavigation: gdjs.CameraNavigation3D | null = null;
    private _wasSelectionHidden = false;
    private _cameraHelpers: gdjs.CameraHelpers3D | null = null;
    private _cameraHelperSettings: gdjs.CameraHelperSettings | null = null;
    private _worldGrid: gdjs.WorldGrid3D | null = null;
    private _gridWorld: gdjs.SceneView3D | null = null;
    private _innerAreaOutline: BoxWireframeHelper3D | null = null;
    private _windowMaskOutline: BoxWireframeHelper3D | null = null;
    private _unregisterContextLostListener: (() => void) | null = null;
    private _tempRay: PIXI3D.Ray = new (
      typeof PIXI3D !== 'undefined' ? PIXI3D.Ray : class {}
    )() as PIXI3D.Ray;

    private _isVisible = true;
    private _timeSinceLastInteraction = 0;
    private _isFirstFrame = true;

    private _editorCamera: EditorCamera;

    /** Keep track of the focus to know if the game was blurred since the last frame. */
    private _windowHadFocus = true;

    // The controls shown to manipulate the selection.
    private _selectionControls: SelectionControls;
    private _selectionControls2D: SelectionControls2D;
    private _selectionControls3D: SelectionControls3D;
    private _editorGrid: EditorGrid;

    private _isTransformControlsHovered = false;

    private _selectionBox: {
      startX: float;
      startY: float;
      endX: float;
      endY: float;
    } | null = null;
    private _selectionBoxElement: HTMLDivElement;
    private _selectionBoxStartCursorX: float = 0;
    private _selectionBoxStartCursorY: float = 0;

    // The selected objects.
    _selection = new Selection();
    private _selectionBoxes: Map<RuntimeObject, ObjectSelectionBoxHelper> =
      new Map();
    // Markers displayed on instances that are hidden when the scene starts
    // (which stay visible in the editor).
    private _hiddenInstanceMarkers: Map<RuntimeObject, PIXI3D.Sprite3D> =
      new Map();
    private _objectMover2D = new ObjectMover2D(this);
    private _objectMover3D = new ObjectMover3D(this);

    private _wasMouseLeftButtonPressed = false;
    private _wasMouseRightButtonPressed = false;
    private _wasMouseMiddleButtonPressed = false;
    private _pressedOriginalCursorX: float = 0;
    private _pressedOriginalCursorY: float = 0;
    private _previousCursorX: float = 0;
    private _previousCursorY: float = 0;
    _pressedRightButtonTime: number = 0;
    _pressedMiddleButtonTime: number = 0;

    private _lastClickOnObjectUnderCursor: {
      object: gdjs.RuntimeObject | null;
      time: number;
    } = {
      object: null,
      time: 0,
    };

    _draggedNewObject: gdjs.RuntimeObject | null = null;

    private _instancesEditorSettings: InstancesEditorSettings | null = null;
    private _toolbar: Toolbar;
    private _inGameEditorSettings: InGameEditorSettings;
    private _shortcuts: InGameEditorShortcuts = new InGameEditorShortcuts();
    private _isLeftMouseButtonCaptured = false;
    private _isCustomEditorCapturingInputs = false;
    private _capturedLeftMouseButton = new CapturedLeftMouseButton();
    private _requestedExtensionToolbars = new Map<
      string,
      Array<InGameEditorToolbarItem>
    >();
    private _extensionToolbars = new Map<string, ExtensionToolbar>();
    private _extensionToolbarsContainer: HTMLElement | null = null;
    private _isEditing2DCustomObject = false;
    private _isSelectionHidden = false;

    constructor(
      game: RuntimeGame,
      projectData: ProjectData,
      inGameEditorSettings: InGameEditorSettings | null
    ) {
      this._runtimeGame = game;
      this._editorCamera = new EditorCamera(this);
      this._editorGrid = new EditorGrid(this);
      this._selectionControls2D = new SelectionControls2D(
        this,
        this._objectMover2D
      );
      this._selectionControls3D = new SelectionControls3D(
        this,
        this._objectMover3D
      );
      this._selectionControls = this._selectionControls2D;

      this._selectionBoxElement = document.createElement('div');
      this._selectionBoxElement.style.position = 'fixed';
      this._selectionBoxElement.style.backgroundColor = '#f2a63c44';
      this._selectionBoxElement.style.border = '1px solid #f2a63c';

      this._inGameEditorSettings =
        inGameEditorSettings || defaultInGameEditorSettings;

      this._toolbar = new Toolbar({
        getTransformControlsMode: () =>
          this._selectionControls.getTransformControlsMode(),
        setTransformControlsMode: (mode: 'translate' | 'rotate' | 'scale') =>
          this._selectionControls.setTransformControlsMode(mode),
        focusOnSelection: () => this._focusOnSelection(),
        switchToFreeCamera: () => this._getEditorCamera().switchToFreeCamera(),
        switchToOrbitCamera: () =>
          this._getEditorCamera().switchToOrbitAroundZ0(4000),
        isFreeCamera: () => this._getEditorCamera().isFreeCamera(),
        getSvgIconUrl: (iconName: string) => getSvgIconUrl(game, iconName),
        hasSelectionControlsShown: () => !!this._selectionControls.isShown(),
        getEditorMode: () => this.getEditorMode(),
      });

      this._applyInGameEditorSettings();
      this.onProjectDataChange(projectData);

      // Uncomment to get access to the runtime game from the console and do
      // testing.
      // window.globalRuntimeGameForTesting = game;
    }

    private _setupWebGLContextLostListener(): void {
      const canvas = this._runtimeGame.getRenderer().getCanvas();
      if (!canvas) return;

      const handleContextLost = (event: Event) => {
        console.warn('WebGL context lost, notifying the editor...');

        // Prevent to restore the context, and prefer to let the editor handle this
        // to restart from a clean state.
        event.preventDefault();

        const debuggerClient = this._runtimeGame._debuggerClient;
        if (debuggerClient) {
          debuggerClient.sendGraphicsContextLost();
        }
      };

      canvas.addEventListener('webglcontextlost', handleContextLost);
      canvas.addEventListener('contextlost', handleContextLost);
      this._unregisterContextLostListener = () => {
        canvas.removeEventListener('webglcontextlost', handleContextLost);
        canvas.removeEventListener('contextlost', handleContextLost);
      };
    }

    dispose(): void {
      if (this._unregisterContextLostListener) {
        this._unregisterContextLostListener();
        this._unregisterContextLostListener = null;
      }
      this.exitCameraNavigation(false);
      this._cameraHelpers?.dispose();
      this._cameraHelpers = null;
      this._renderExtensionToolbars(null);
    }

    /**
     * The keyboard shortcuts of the in-game editor, as customized in the IDE.
     */
    getShortcuts(): InGameEditorShortcuts {
      return this._shortcuts;
    }

    setCursorIcon(cursorName: string) {
      const canvas = this._runtimeGame.getRenderer().getCanvas();
      if (canvas) {
        canvas.style.cursor = cursorName || 'default';
      }
    }

    private _applyInGameEditorSettings() {
      this._shortcuts.update(this._inGameEditorSettings.shortcuts || {});

      if (typeof document === 'undefined') return;

      const rootElement = document.documentElement;
      if (!rootElement) return;

      rootElement.style.setProperty(
        '--in-game-editor-theme-icon-button-selected-background-color',
        this._inGameEditorSettings.theme.iconButtonSelectedBackgroundColor
      );
      rootElement.style.setProperty(
        '--in-game-editor-theme-icon-button-selected-color',
        this._inGameEditorSettings.theme.iconButtonSelectedColor
      );
      rootElement.style.setProperty(
        '--in-game-editor-theme-toolbar-background-color',
        this._inGameEditorSettings.theme.toolbarBackgroundColor
      );
      rootElement.style.setProperty(
        '--in-game-editor-theme-toolbar-separator-color',
        this._inGameEditorSettings.theme.toolbarSeparatorColor
      );
      rootElement.style.setProperty(
        '--in-game-editor-theme-text-color-primary',
        this._inGameEditorSettings.theme.textColorPrimary
      );
    }

    setInGameEditorSettings(inGameEditorSettings: InGameEditorSettings) {
      this._inGameEditorSettings = {
        ...this._inGameEditorSettings,
        ...inGameEditorSettings,
      };
      this._applyInGameEditorSettings();
    }

    getRuntimeGame() {
      return this._runtimeGame;
    }

    onProjectDataChange(projectData: ProjectData): void {
      this.setEffectsHiddenInEditor(
        !!projectData.properties.areEffectsHiddenInEditor
      );
    }

    onLayersDataChange(
      layersData: Array<LayerData>,
      areEffectsHiddenInEditor: boolean
    ): void {
      for (const layerData of layersData) {
        if (areEffectsHiddenInEditor && !layerData._hiddenEffects) {
          layerData._hiddenEffects = layerData.effects;
          layerData.effects = [];
        } else if (!areEffectsHiddenInEditor && layerData._hiddenEffects) {
          layerData.effects = layerData._hiddenEffects;
          delete layerData._hiddenEffects;
        }
      }
    }

    /**
     * Modify the layer data accordingly.
     * `gdjs.HotReloader.hotReloadRuntimeSceneLayers` must be run for the
     * changes to be applied.
     */
    setEffectsHiddenInEditor(areEffectsHiddenInEditor: boolean) {
      const projectData = this._runtimeGame.getGameData();
      projectData.properties.areEffectsHiddenInEditor =
        areEffectsHiddenInEditor;
      for (const layoutData of projectData.layouts) {
        this.onLayersDataChange(layoutData.layers, areEffectsHiddenInEditor);
        if (areEffectsHiddenInEditor && !layoutData._hiddenEnvironmentEffects) {
          layoutData._hiddenEnvironmentEffects = layoutData.environmentEffects || [];
          layoutData.environmentEffects = defaultEffectsData;
        } else if (!areEffectsHiddenInEditor && layoutData._hiddenEnvironmentEffects) {
          layoutData.environmentEffects = layoutData._hiddenEnvironmentEffects;
          delete layoutData._hiddenEnvironmentEffects;
        }
      }
    }

    areEffectsHidden(): boolean {
      return !!this._runtimeGame.getGameData().properties
        .areEffectsHiddenInEditor;
    }

    getEditorId(): string {
      return this._editorId;
    }

    getEditedInstanceDataList(): InstanceData[] {
      return this._editedInstanceDataList;
    }

    getEditedLayerDataList(): LayerData[] {
      return this._editedLayerDataList;
    }

    getEditedInstanceContainer(): gdjs.RuntimeInstanceContainer | null {
      return this._editedInstanceContainer;
    }

    getCurrentScene(): gdjs.RuntimeScene | null {
      return this._currentScene;
    }

    /**
     * Return the layer to be used for camera calculus.
     * @see getEditorLayer
     */
    _getCameraLayer(layerName: string): gdjs.RuntimeLayer | null {
      if (this.getEditorMode() === '3d-editor') return this.getTopVisibleLayer();
      // When the edited container is a custom object,
      // only a base layer exists and `getLayer` falls back on it.
      return this._currentScene ? this._currentScene.getLayer(layerName) : null;
    }

    /**
     * Return the layer which contains the objects.
     * @see _getCameraLayer
     */
    getEditorLayer(layerName: string): gdjs.RuntimeLayer | null {
      return this._editedInstanceContainer
        ? this._editedInstanceContainer.getLayer(layerName)
        : null;
    }

    getTopVisibleLayer(requireSpatial = false): gdjs.RuntimeLayer | null {
      const spatialOnly = requireSpatial || this.getEditorMode() === '3d-editor';
      const currentScene = this._currentScene;
      if (!currentScene) {
        return null;
      }
      for (
        let index = currentScene._orderedLayers.length - 1;
        index >= 0;
        index--
      ) {
        const layer = currentScene._orderedLayers[index];
        if (layer.isVisible() && (!spatialOnly ||
            layer.getRenderingType() === gdjs.RuntimeLayerRenderingType.THREE_D)) {
          return layer;
        }
      }
      return null;
    }

    /**
     * Called by the RuntimeGame when the game resolution is changed.
     * Useful to notify scene and layers that resolution is changed, as they
     * might be caching it.
     */
    onGameResolutionResized() {
      if (!this._currentScene) {
        return;
      }
      this._currentScene.onGameResolutionResized();
    }

    async switchToSceneOrVariant(
      editorId: string | null,
      sceneName: string | null,
      externalLayoutName: string | null,
      eventsBasedObjectType: string | null,
      eventsBasedObjectVariantName: string | null,
      editorCameraState: EditorCameraState | null
    ) {
      if (this._currentScene) {
        this.exitCameraNavigation(false);
        this._cameraHelpers?.dispose();
        this._cameraHelpers = null;
        // Re-entering the same tab rebuilds the world, but keeps its local
        // selection and locks. Never carry them to another editing target.
        if (editorId !== this.getEditorId() || sceneName !== this._cameraHelperSettings?.scene ||
            eventsBasedObjectType || externalLayoutName) this._cameraHelperSettings = null;
        this._detachWorldGrid();
        this._worldGrid = null;
        this._currentScene.unloadScene();
        this._navigation = null;
        this._currentScene = null;
      }
      this._editedLocation = null;
      // The 3D scene is rebuilt and the inner area marker is lost in the process.
      this._innerAreaOutline = null;
      this._innerArea = null;
      this._isEditing2DCustomObject = false;
      this._windowMaskOutline = null;
      const previousEditorId = this._editorId;
      const previousSelectedLayerName = this._selectedLayerName;
      this._selectedLayerName = '';
      // Clear any reference to `RuntimeObject` from the unloaded scene.
      this._selectionBoxes.clear();
      this._hiddenInstanceMarkers.clear();
      this._selectionControls.remove();
      this._draggedNewObject = null;
      const selectedObjectIds = this._selection
        .getSelectedObjects()
        .map((object) => object.persistentUuid)
        .filter(Boolean) as Array<string>;

      let editedLayerDataList: Array<LayerData> = [];
      let editedInstanceDataList: Array<InstanceData> = [];
      let editionSettings: InstancesEditorSettings | null = null;
      if (eventsBasedObjectType) {
        const eventsBasedObjectVariantData =
          this._runtimeGame.getEventsBasedObjectVariantData(
            eventsBasedObjectType,
            eventsBasedObjectVariantName || ''
          );
        if (eventsBasedObjectVariantData) {
          editedLayerDataList = eventsBasedObjectVariantData.layers;
          editedInstanceDataList = eventsBasedObjectVariantData.instances;
          await this._runtimeGame._resourcesLoader.loadResources(
            eventsBasedObjectVariantData.usedResources.map(
              (resource) => resource.name
            ),
            () => {}
          );
          // It sets the eventsBasedObjectVariantData._initialInnerArea.
          const sceneAndCustomObject = this._createSceneWithCustomObject(
            eventsBasedObjectType,
            eventsBasedObjectVariantName || ''
          );
          editionSettings = eventsBasedObjectVariantData.editionSettings;
          this._innerArea = eventsBasedObjectVariantData._initialInnerArea;
          if (sceneAndCustomObject) {
            const { scene, customObjectInstanceContainer } =
              sceneAndCustomObject;
            this._currentScene = scene;
            this._editedInstanceContainer = customObjectInstanceContainer;
            if (
              this._innerArea &&
              !is3D(customObjectInstanceContainer.getOwner())
            ) {
              this._isEditing2DCustomObject = true;
              this._innerArea.max[2] = 0;
              this._innerArea.min[2] = 0;
            }
          }
        } else {
          console.warn(
            `Couldn't find any variant named "${eventsBasedObjectVariantName || ''}" for ${eventsBasedObjectType}`
          );
        }
      } else if (sceneName) {
        await this._runtimeGame.loadFirstAssetsAndStartBackgroundLoading(
          sceneName,
          () => {}
        );
        // Load the new one
        const sceneAndExtensionsData =
          this._runtimeGame.getSceneAndExtensionsData(sceneName);
        const newScene = new gdjs.RuntimeScene(this._runtimeGame);
        newScene.loadFromScene(sceneAndExtensionsData, {
          skipCreatingInstances: !!externalLayoutName,
        });

        // Optionally create the objects from an external layout.
        if (externalLayoutName) {
          const externalLayoutData =
            this._runtimeGame.getExternalLayoutData(externalLayoutName);
          if (externalLayoutData) {
            newScene.createObjectsFrom(
              externalLayoutData.instances,
              0,
              0,
              0,
              /*trackByPersistentUuid=*/
              true
            );
            editionSettings = externalLayoutData.editionSettings;
          }
        } else {
          editionSettings = sceneAndExtensionsData!.sceneData.uiSettings;
        }
        this._currentScene = newScene;
        this._editedInstanceContainer = newScene;
        if (sceneAndExtensionsData) {
          editedLayerDataList = sceneAndExtensionsData.sceneData.layers;
        }
        if (externalLayoutName) {
          const externalLayoutData =
            this._runtimeGame.getExternalLayoutData(externalLayoutName);
          if (externalLayoutData) {
            editedInstanceDataList = externalLayoutData.instances;
          }
        } else {
          const sceneAndExtensionsData =
            this._runtimeGame.getSceneAndExtensionsData(sceneName);
          if (sceneAndExtensionsData) {
            editedInstanceDataList = sceneAndExtensionsData.sceneData.instances;
          }
        }
      } else {
        console.warn('eventsBasedObjectType or sceneName must be set.');
      }
      this._editedInstanceDataList = editedInstanceDataList;
      this._editedLayerDataList = editedLayerDataList;
      this._editedLocation = {
        sceneName: eventsBasedObjectType ? null : sceneName,
        externalLayoutName: eventsBasedObjectType ? null : externalLayoutName,
        eventsBasedObjectType,
        eventsBasedObjectVariantName: eventsBasedObjectType
          ? eventsBasedObjectVariantName || ''
          : null,
      };
      this._editorId = editorId || '';
      if (this._currentScene) this._bindNavigation(this._currentScene);
      if (editorCameraState) {
        this.restoreCameraState(editorCameraState);
      } else {
        // A guess of the visible area, not stored: the editor sends the real
        // one while the scene is loading.
        this._zoomToInnerArea(
          {
            minX: 0.15,
            minY: 0.15,
            maxX: 0.85,
            maxY: 0.85,
          },
          true
        );
      }
      if (editionSettings) {
        this.setInstancesEditorSettings(editionSettings);
      }

      // Update initialRuntimeGameStatus so that a hard reload
      // will come back to the same state, and so that we can check later
      // if the game is already on the state that is being requested.
      this._runtimeGame.getAdditionalOptions().initialRuntimeGameStatus = {
        isPaused: this._runtimeGame.isPaused(),
        isInGameEdition: this._runtimeGame.isInGameEdition(),
        sceneName: sceneName,
        injectedExternalLayoutName: externalLayoutName,
        skipCreatingInstancesFromScene: !!externalLayoutName,
        eventsBasedObjectType,
        eventsBasedObjectVariantName,
        editorId,
      };

      // Try to keep object selection in case the same scene is reloaded.
      this.setSelectedObjects(selectedObjectIds);
      if (
        this._editorId === previousEditorId &&
        this._editedInstanceContainer &&
        this._editedInstanceContainer.hasLayer(previousSelectedLayerName)
      ) {
        this._selectedLayerName = previousSelectedLayerName;
      }
      this._isFirstFrame = true;
    }

    private _createSceneWithCustomObject(
      eventsBasedObjectType: string,
      eventsBasedObjectVariantName: string
    ): {
      scene: gdjs.RuntimeScene;
      customObjectInstanceContainer: gdjs.CustomRuntimeObjectInstanceContainer;
    } | null {
      const eventsBasedObjectData = this._runtimeGame.getEventsBasedObjectData(
        eventsBasedObjectType
      );
      if (!eventsBasedObjectData) {
        logger.error(
          `A CustomRuntimeObject was open in editor referring to an non existing events based object data with type "${eventsBasedObjectType}".`
        );
        return null;
      }

      const isSpatial = gdjs.Base3DHandler.is3D(
        gdjs.getObjectConstructor(eventsBasedObjectType).prototype
      );
      const editedCustomObjectData: EditedCustomObjectData = {
        name: 'Object',
        type: eventsBasedObjectType,
        variant: eventsBasedObjectVariantName,
        isFakeObjectForVariantEditor: true,
        content: {},
        variables: [],
        // Add all capabilities just in case events need them.
        behaviors: [
          {
            name: 'Animation',
            type: 'AnimatableCapability::AnimatableBehavior',
          },
          { name: 'Effect', type: 'EffectCapability::EffectBehavior' },
          {
            name: 'Flippable',
            type: 'FlippableCapability::FlippableBehavior',
          },
          {
            name: 'Object3D',
            type: 'Scene3D::Base3DBehavior',
          },
          {
            name: 'Opacity',
            type: 'OpacityCapability::OpacityBehavior',
          },
          {
            name: 'Resizable',
            type: 'ResizableCapability::ResizableBehavior',
          },
          {
            name: 'Scale',
            type: 'ScalableCapability::ScalableBehavior',
          },
          {
            name: 'Text',
            type: 'TextContainerCapability::TextContainerBehavior',
          },
        ],
        effects: [],
      };

      const scene = new gdjs.RuntimeScene(this._runtimeGame);
      scene.loadFromScene({
        sceneData: {
          variables: [],
          instances: [
            {
              angle: 0,
              customSize: false,
              height: 0,
              layer: '',
              name: 'Object',
              persistentUuid: '12345678-1234-1234-1234-123456789abc',
              width: 0,
              x: 0,
              y: 0,
              zOrder: 1,
              numberProperties: [],
              stringProperties: [],
              initialVariables: [],
              locked: false,
            },
          ],
          objects: [editedCustomObjectData],
          environmentEffects: isSpatial ? defaultEffectsData : [],
          objectsGroups: [],
          layers: [
            {
              ambientLightColorB: 200,
              ambientLightColorG: 200,
              ambientLightColorR: 200,
              camera3DFarPlaneDistance: 10000,
              camera3DFieldOfView: 45,
              camera3DNearPlaneDistance: 3,
              followBaseLayerCamera: false,
              isLightingLayer: false,
              name: '',
              renderingType: isSpatial ? '3d' : '2d',
              visibility: true,
              cameras: [
                {
                  defaultSize: true,
                  defaultViewport: true,
                  height: 0,
                  viewportBottom: 1,
                  viewportLeft: 0,
                  viewportRight: 1,
                  viewportTop: 0,
                  width: 0,
                },
              ],
              effects: [],
            },
          ],
          r: 32,
          v: 32,
          b: 32,
          mangledName: 'FakeSceneForCustomObject',
          name: eventsBasedObjectData.name,
          stopSoundsOnStartup: true,
          title: '',
          behaviorsSharedData: [
            {
              name: 'Text',
              type: 'TextContainerCapability::TextContainerBehavior',
            },
          ],
          usedResources: [],
          renderer3DWorldScale: 100,
          uiSettings: eventsBasedObjectData.editionSettings,
        },
        usedExtensionsWithVariablesData:
          this._runtimeGame.getGameData().eventsFunctionsExtensions,
      });
      const objects = scene.getObjects('Object');
      const object = objects ? objects[0] : null;
      if (!object) {
        return null;
      }
      const customObject = object as gdjs.CustomRuntimeObject;
      if (!customObject._instanceContainer) {
        return null;
      }
      return {
        scene,
        customObjectInstanceContainer: customObject._instanceContainer,
      };
    }

    updateInnerArea(
      areaMinX: float,
      areaMinY: float,
      areaMinZ: float,
      areaMaxX: float,
      areaMaxY: float,
      areaMaxZ: float
    ) {
      if (!this._innerArea) {
        return;
      }
      // This only works because `this._innerArea` is the same instance as the
      // one used by custom object instances.
      this._innerArea.min[0] = areaMinX;
      this._innerArea.min[1] = areaMinY;
      this._innerArea.min[2] = areaMinZ;
      this._innerArea.max[0] = areaMaxX;
      this._innerArea.max[1] = areaMaxY;
      this._innerArea.max[2] = areaMaxZ;
      if (this._isEditing2DCustomObject) {
        this._innerArea.max[2] = 0;
        this._innerArea.min[2] = 0;
      }
    }

    setSelectedLayerName(layerName: string): void {
      this._selectedLayerName = layerName;
    }

    setInstancesEditorSettings(
      instancesEditorSettings: InstancesEditorSettings
    ) {
      if (instancesEditorSettings.editorMode !== '3d-editor') this.exitCameraNavigation(false);
      this._instancesEditorSettings = instancesEditorSettings;
      this.applyInstancesEditorSettings();
    }

    getEditorMode(): '2d-editor' | '3d-editor' {
      return this._instancesEditorSettings
        ? this._instancesEditorSettings.editorMode || '2d-editor'
        : '2d-editor';
    }

    updateInstancesEditorSettings(
      instancesEditorSettings: InstancesEditorSettings
    ) {
      if (this._instancesEditorSettings) {
        Object.assign(this._instancesEditorSettings, instancesEditorSettings);
      } else {
        this._instancesEditorSettings = instancesEditorSettings;
      }
      this.applyInstancesEditorSettings();
    }

    private applyInstancesEditorSettings() {
      if (!this._instancesEditorSettings) {
        return;
      }
      // Compatibility with GD <= 5.6.286
      if (!this._instancesEditorSettings.editorMode) {
        this._instancesEditorSettings.editorMode = this._inGameEditorSettings
          .isRealTime2DEditorEnabled
          ? this._instancesEditorSettings.gameEditorMode === 'embedded-game'
            ? '3d-editor'
            : '2d-editor'
          : '3d-editor';
      }
      // end of compatibility code
      if (this._currentScene) this._bindNavigation(this._currentScene);
      if (this._instancesEditorSettings.editorMode === '3d-editor') {
        for (const object of this._selection.getSelectedObjects().slice()) {
          if (!is3D(object)) this._selection.remove(object);
        }
        this._selectionControls2D.remove();
        this._selectionControls = this._selectionControls3D;
      } else {
        this._selectionControls3D.remove();
        this._selectionControls = this._selectionControls2D;
      }
      this._editorGrid.setVisible(false);
      this._editorGrid.setSettings(this._instancesEditorSettings);
      // Avoid the grid to disapear 1 frame at hot-reloading.
      // The selection control is not updated the 1st frame in the editor main
      // loop which makes the 2D grid flash hidden.
      // Search the following comment for further explanations:
      // Custom objects only update their position at the end of the frame
      if (this._instancesEditorSettings.editorMode === '2d-editor') {
        // Update the camera position to setup the grid correctly
        this._editorCamera.step();
        this._selectionControls2D.updateGrid();
      }
    }

    getEditorGrid(): EditorGrid {
      return this._editorGrid;
    }

    zoomToInitialPosition(visibleScreenArea: {
      minX: number;
      minY: number;
      maxX: number;
      maxY: number;
    }) {
      this.setVisibleScreenArea(visibleScreenArea);
      this._zoomToInnerArea(visibleScreenArea);
    }

    private _zoomToInnerArea(
      visibleScreenArea: ScreenArea,
      shouldApplyToAllEditorMode = false
    ) {
      if (this._innerArea) {
        this.zoomToFitArea(
          {
            minX: this._innerArea.min[0],
            minY: this._innerArea.min[1],
            minZ: this._innerArea.min[2],
            maxX: this._innerArea.max[0],
            maxY: this._innerArea.max[1],
            maxZ: this._innerArea.max[2],
          },
          visibleScreenArea,
          0.1,
          shouldApplyToAllEditorMode
        );
      } else {
        this.zoomToFitArea(
          {
            minX: 0,
            minY: 0,
            minZ: 0,
            maxX: this._runtimeGame.getOriginalWidth(),
            maxY: this._runtimeGame.getOriginalHeight(),
            maxZ: 0,
          },
          visibleScreenArea,
          0.1,
          shouldApplyToAllEditorMode
        );
      }
    }

    zoomToFitContent(visibleScreenArea: {
      minX: number;
      minY: number;
      maxX: number;
      maxY: number;
    }) {
      this.setVisibleScreenArea(visibleScreenArea);
      const editedInstanceContainer = this.getEditedInstanceContainer();
      if (!editedInstanceContainer) return;

      this.zoomToFitObjects(
        editedInstanceContainer.getAdhocListOfAllInstances().filter(object =>
          this.getEditorMode() !== '3d-editor' || is3D(object)),
        visibleScreenArea,
        0.01
      );
    }

    zoomToFitSelection(visibleScreenArea: {
      minX: number;
      minY: number;
      maxX: number;
      maxY: number;
    }) {
      this.setVisibleScreenArea(visibleScreenArea);
      this.zoomToFitObjects(
        this._selection.getSelectedObjects(),
        visibleScreenArea,
        0.2
      );
    }

    zoomToFitObjects(
      objects: Array<RuntimeObject>,
      visibleScreenArea: {
        minX: number;
        minY: number;
        maxX: number;
        maxY: number;
      },
      margin: float
    ) {
      this._getEditorCamera().zoomToFitObjects(
        objects,
        visibleScreenArea,
        margin
      );
    }

    zoomToFitArea(
      sceneArea: {
        minX: number;
        minY: number;
        minZ: number;
        maxX: number;
        maxY: number;
        maxZ: number;
      },
      visibleScreenArea: {
        minX: number;
        minY: number;
        maxX: number;
        maxY: number;
      },
      margin: float,
      shouldApplyToAllEditorMode = false
    ) {
      if (!this._currentScene) return;
      this._getEditorCamera().zoomToFitArea(
        sceneArea,
        visibleScreenArea,
        margin,
        shouldApplyToAllEditorMode
      );
      this._getEditorCamera().switchToFreeCamera();
    }

    zoomBy(zoomFactor: float) {
      if (!this._currentScene) return;
      this._getEditorCamera().zoomBy(zoomFactor);
    }

    setZoom(zoom: float) {
      if (!this._currentScene) return;
      this._getEditorCamera().setTopDownAndZoom(zoom);
    }

    getSelectionAABB(options?: {
      ignoreIf: (object: gdjs.RuntimeObject) => boolean;
    }): AABB3D | null {
      return this._selection.getAABB(options);
    }

    getSelectedObjects(): ReadonlyArray<gdjs.RuntimeObject> {
      return this._selection.getSelectedObjects();
    }

    getLastSelectedObject(options?: {
      ignoreIf: (object: gdjs.RuntimeObject) => boolean;
    }): gdjs.RuntimeObject | null {
      return this._selection.getLastSelectedObject(options);
    }

    /**
     * Let a tool from an extension (for example, a terrain brush) use the left
     * mouse button during the next frame: clicks and drags won't select,
     * box-select or move instances. Camera controls and shortcuts still work.
     *
     * Call it at every frame while the tool is used (for example from a
     * callback registered with `gdjs.registerInGameEditorPostStepCallback`).
     */
    captureInputsForCustomEditor(): void {
      this._isCustomEditorCapturingInputs = true;
      this.captureLeftMouseButton();
    }

    /**
     * Let a tool from an extension (for example, a terrain brush) use the left
     * mouse button during the next frame: clicks and drags won't select,
     * box-select or move instances. Camera controls and shortcuts still work.
     *
     * Call it at every frame while the tool is used (for example from a
     * callback registered with `gdjs.registerInGameEditorPostStepCallback`).
     */
    captureLeftMouseButton(): void {
      this._isLeftMouseButtonCaptured = true;
    }

    isLeftMouseButtonCaptured(): boolean {
      return this._isLeftMouseButtonCaptured;
    }

    /**
     * Check if the left mouse button, or a finger, is pressed for the tool that
     * captured it with `captureLeftMouseButton`, and not to move the view.
     */
    isCapturedLeftMouseButtonPressed(): boolean {
      return this._capturedLeftMouseButton.isPressed(
        this._runtimeGame.getInputManager()
      );
    }

    /**
     * Show a toolbar for a tool of an extension, below the editor toolbar and
     * looking like it, during the next frame: call it at every frame while
     * it must be shown.
     *
     * Items can be created again at every frame from the state of the tool:
     * elements are only created again when the types or ids of the items
     * change, and events call the functions of the latest items.
     */
    showToolbar(
      toolbarId: string,
      items: Array<InGameEditorToolbarItem>
    ): void {
      this._requestedExtensionToolbars.set(toolbarId, items);
    }

    /**
     * Check if toolbars shown with `showToolbar` can have items of a type, for
     * extensions working with older versions too (for example, showing
     * buttons for a few colors when there is no color picker).
     */
    isToolbarItemTypeSupported(type: string): boolean {
      return supportedToolbarItemTypes.includes(type);
    }

    private _renderExtensionToolbars(parent: HTMLElement | null): void {
      for (const [toolbarId, toolbar] of this._extensionToolbars) {
        if (!parent || !this._requestedExtensionToolbars.has(toolbarId)) {
          toolbar.remove();
          this._extensionToolbars.delete(toolbarId);
        }
      }
      if (!parent || this._requestedExtensionToolbars.size === 0) {
        if (this._extensionToolbarsContainer) {
          this._extensionToolbarsContainer.remove();
        }
      } else {
        let toolbarsContainer = this._extensionToolbarsContainer;
        if (!toolbarsContainer) {
          toolbarsContainer = document.createElement('div');
          toolbarsContainer.className =
            'InGameEditor-Extension-Toolbars-Container';
          this._extensionToolbarsContainer = toolbarsContainer;
        }
        if (toolbarsContainer.parentElement !== parent) {
          parent.appendChild(toolbarsContainer);
        }
        let toolbarIndex = 0;
        for (const [toolbarId, items] of this._requestedExtensionToolbars) {
          let toolbar = this._extensionToolbars.get(toolbarId);
          if (!toolbar) {
            toolbar = new ExtensionToolbar(
              () => {
                this._timeSinceLastInteraction = 0;
              },
              (error) =>
                this._runtimeGame.reportInGameEditorExtensionError(error, {
                  phase: 'toolbar',
                })
            );
            this._extensionToolbars.set(toolbarId, toolbar);
          }
          toolbar.render(toolbarsContainer, items, toolbarIndex++);
        }
      }
      this._requestedExtensionToolbars.clear();
    }

    /**
     * Save new values for properties of an object, for example data authored
     * with a tool from an extension. The object is then hot-reloaded, like
     * after any change in the properties panel (so objects must ignore values
     * they already have).
     * @param objectName The name of an object of the edited scene (or a
     * global object).
     * @param properties The new values, by property name, written like in
     * object properties (for example, "1" or "0" for booleans).
     */
    updateObjectProperties(
      objectName: string,
      properties: { [propertyName: string]: string }
    ): void {
      const debuggerClient = this._runtimeGame._debuggerClient;
      if (!debuggerClient) return;
      debuggerClient.sendObjectPropertiesChanges(objectName, properties);
    }

    setSelectedObjects(persistentUuids: Array<string>) {
      const editedInstanceContainer = this.getEditedInstanceContainer();
      if (!editedInstanceContainer) return;

      const persistentUuidsSet = new Set<string>(persistentUuids);
      const selectedObjectsMap = new Map<string, gdjs.RuntimeObject>();
      for (const object of editedInstanceContainer.getAdhocListOfAllInstances()) {
        if (
          object.persistentUuid &&
          (this.getEditorMode() !== '3d-editor' || is3D(object)) &&
          persistentUuidsSet.has(object.persistentUuid)
        ) {
          // We can't add the object to the selection directly because they
          // would be out of order.
          selectedObjectsMap.set(object.persistentUuid, object);
        }
      }
      this._selection.clear();
      for (const instanceUuid of persistentUuids) {
        const object = selectedObjectsMap.get(instanceUuid);
        if (object) {
          this._selection.add(object);
        }
      }
      // Send back default instances sizes.
      this._sendSelectionUpdate({ isSendingBackSelectionForDefaultSize: true });
    }

    centerViewOnLastSelectedInstance() {
      if (!this._currentScene) return;

      const object = this._selection.getLastSelectedObject();
      if (!object) {
        return;
      }

      this._getEditorCamera().centerViewOnObject(object);
    }

    setVisibleScreenArea(visibleScreenArea: ScreenArea) {
      this._visibleScreenArea = visibleScreenArea;

      // Toolbars are centered in this area. They are rendered in the DOM
      // element container, so they inherit these properties from it.
      const domElementContainer = this._runtimeGame
        .getRenderer()
        .getDomElementContainer();
      if (!domElementContainer) return;
      domElementContainer.style.setProperty(
        '--in-game-editor-visible-area-left',
        visibleScreenArea.minX * 100 + '%'
      );
      domElementContainer.style.setProperty(
        '--in-game-editor-visible-area-right',
        (1 - visibleScreenArea.maxX) * 100 + '%'
      );
      domElementContainer.style.setProperty(
        '--in-game-editor-visible-area-top',
        visibleScreenArea.minY * 100 + '%'
      );
    }

    private _focusOnSelection() {
      if (this._cameraHelpers?.selectedId && this._currentScene && !this.getSelectedObjects().length) {
        this.getNavigationPose(this._currentScene.getName(), this._cameraHelpers.selectedId);
        return;
      }
      const selectedObjects = this._selection.getSelectedObjects();
      if (selectedObjects.length === 0) {
        return;
      }
      this._getEditorCamera().frameObjectsInScreenArea(
        selectedObjects,
        this._visibleScreenArea,
        0.1
      );
    }

    private _navigation: {
      world: gdjs.SceneView3D;
      camera: PIXI3D.Camera3D;
      orbit: gdjs.SceneCamera3D;
      topDown: gdjs.SceneCamera3D;
    } | null = null;

    private _bindNavigation(scene: RuntimeScene) {
      const world = scene.getRenderer().getSceneView3D();
      if (this._navigation && this._navigation.world !== world) {
        const previous = this._navigation;
        if (!previous.camera.destroyed) {
          previous.world.restoreGameCamera();
          previous.camera.destroy();
        }
        this._navigation = null;
      }
      if (!world) return;
      if (!this._navigation) {
        const lens = {
          persistentUuid: '', name: '', orthographic: false,
          fieldOfView: editorCameraFov, nearPlane: 3, farPlane: 100000,
        };
        this._navigation = {
          world,
          camera: new PIXI3D.Camera3D(),
          orbit: new gdjs.SceneCamera3D(scene, lens),
          topDown: new gdjs.SceneCamera3D(scene, { ...lens, orthographic: true }),
        };
      }
      const { camera, orbit, topDown } = this._navigation;
      const state = this.getEditorMode() === '3d-editor' ? orbit : topDown;
      if (world.view.camera !== camera || scene.camera3D !== state)
        world.bindOutput(camera, state);
    }

    private _handleCameraMovement() {
      const inputManager = this._runtimeGame.getInputManager();
      const currentScene = this._currentScene;
      if (!currentScene) return;

      const selectedObject = this._selection.getLastSelectedObject();
      if (
        selectedObject &&
        this._shortcuts.isPressed(
          inputManager,
          'IN_GAME_EDITOR_FOCUS_ON_SELECTION'
        )
      ) {
        this._focusOnSelection();
      }

      if (
        !this._getEditorCamera().isFreeCamera() &&
        shouldSwitchToFreeCamera(inputManager, this._shortcuts)
      ) {
        this._getEditorCamera().switchToFreeCamera();
      }

      this._bindNavigation(currentScene);
      this._getEditorCamera().step();

      if (this.getEditorMode() === '3d-editor') {
        const worldLayer = this.getTopVisibleLayer();
        if (worldLayer) this._getEditorCamera().updateCamera(currentScene, worldLayer);
      } else {
        for (const layer of currentScene._orderedLayers) {
          this._getEditorCamera().updateCamera(currentScene, layer);
        }
      }
    }

    moveSelectionUnderCursor() {
      if (!this._currentScene) return;

      const cursor = this._getCursorIn3D(this._selection.getSelectedObjects());
      if (!cursor) {
        return;
      }
      const [cursorX, cursorY, cursorZ] = cursor;

      let minX = Number.MAX_VALUE;
      let minY = Number.MAX_VALUE;
      let minZ = Number.MAX_VALUE;
      let maxX = Number.MIN_VALUE;
      let maxY = Number.MIN_VALUE;
      for (const object of this._selection.getSelectedObjects()) {
        minX = Math.min(minX, object.getAABBLeft());
        minY = Math.min(minY, object.getAABBTop());
        if (is3D(object)) {
          minZ = Math.min(minZ, object.getUnrotatedAABBMinZ());
        }
        maxX = Math.max(maxX, object.getAABBRight());
        maxY = Math.max(maxY, object.getAABBBottom());
      }
      const deltaX = cursorX - (maxX + minX) / 2;
      const deltaY = cursorY - (maxY + minY) / 2;
      const deltaZ = cursorZ - minZ;
      for (const object of this._selection.getSelectedObjects()) {
        object.setX(object.getX() + deltaX);
        object.setY(object.getY() + deltaY);
        if (is3D(object)) {
          object.setZ(object.getZ() + deltaZ);
        }
      }
      this._sendSelectionUpdate({ hasSelectedObjectBeenModified: true });
    }

    _duplicateSelectedObjects(
      objectUnderCursor: gdjs.RuntimeObject | null = null
    ): gdjs.RuntimeObject | null {
      const editedInstanceContainer = this.getEditedInstanceContainer();
      if (!editedInstanceContainer) return null;
      let newObjectUnderCursor: gdjs.RuntimeObject | null = null;
      const addedObjects: Array<gdjs.RuntimeObject> = [];
      for (const selectedObject of this._selection.getSelectedObjects()) {
        const newObject = editedInstanceContainer.createObject(
          selectedObject.getName()
        );
        if (!newObject) return null;
        newObject.persistentUuid = gdjs.makeUuid();
        newObject.setLayer(selectedObject.getLayer());
        newObject.setZOrder(selectedObject.getZOrder());
        newObject.setX(selectedObject.getX());
        newObject.setY(selectedObject.getY());
        newObject.setAngle(selectedObject.getAngle());
        newObject.setWidth(selectedObject.getWidth());
        newObject.setHeight(selectedObject.getHeight());
        if (is3D(newObject) && is3D(selectedObject)) {
          newObject.setZ(selectedObject.getZ());
          newObject.setRotationX(selectedObject.getRotationX());
          newObject.setRotationY(selectedObject.getRotationY());
          newObject.setDepth(selectedObject.getDepth());
        }
        addedObjects.push(newObject);
        if (selectedObject === objectUnderCursor) {
          newObjectUnderCursor = newObject;
        }
      }
      this._selection.clear();
      this._selection.addAll(addedObjects);
      this._sendSelectionUpdate({
        addedObjects,
      });
      return newObjectUnderCursor;
    }

    private _updateSelectionBox() {
      const inputManager = this._runtimeGame.getInputManager();
      const runtimeGame = this._runtimeGame;
      const currentScene = this._currentScene;
      if (!currentScene) return;
      const editedInstanceContainer = this._editedInstanceContainer;
      if (!editedInstanceContainer) return;
      const cameraLayer = this._getCameraLayer('');
      if (!cameraLayer) return;

      const runtimeLayerRender = cameraLayer.getRenderer();
      const camera3D = runtimeLayerRender.getCamera3D();
      const view3D = runtimeLayerRender.getView3D();
      if (!camera3D || !view3D) return;

      const cursorX = inputManager.getCursorX();
      const cursorY = inputManager.getCursorY();

      const touchIds = getCurrentTouchIdentifiers(inputManager);
      const hasMultipleTouches = touchIds.length >= 2;

      const canSelectionBoxBeUsed =
        inputManager.isMouseButtonPressed(0) &&
        !this._isLeftMouseButtonCaptured &&
        !this._selectionControls.shouldDragSelectedObject() &&
        !isSpacePressed(inputManager) &&
        !hasMultipleTouches;
      if (
        !canSelectionBoxBeUsed ||
        this._draggedNewObject ||
        inputManager.wasKeyJustPressed(ESC_KEY)
      ) {
        this._abortSelectionBox();
      }
      if (inputManager.isMouseButtonPressed(0) && canSelectionBoxBeUsed) {
        if (this._wasMouseLeftButtonPressed && this._selectionBox) {
          this._selectionBox.endX = this._getNormalizedScreenX(cursorX);
          this._selectionBox.endY = this._getNormalizedScreenY(cursorY);
          const minX = Math.min(this._selectionBoxStartCursorX, cursorX);
          const minY = Math.min(this._selectionBoxStartCursorY, cursorY);
          const maxX = Math.max(this._selectionBoxStartCursorX, cursorX);
          const maxY = Math.max(this._selectionBoxStartCursorY, cursorY);
          this._selectionBoxElement.style.left = minX + 'px';
          this._selectionBoxElement.style.top = minY + 'px';
          this._selectionBoxElement.style.width = maxX - minX + 'px';
          this._selectionBoxElement.style.height = maxY - minY + 'px';
        } else {
          const sx = this._getNormalizedScreenX(cursorX);
          const sy = this._getNormalizedScreenY(cursorY);
          this._selectionBox = {
            startX: sx,
            startY: sy,
            endX: sx,
            endY: sy,
          };
          const domElementContainer = runtimeGame
            .getRenderer()
            .getDomElementContainer();
          if (domElementContainer) {
            this._selectionBoxElement.style.left = cursorX + 'px';
            this._selectionBoxElement.style.top = cursorY + 'px';
            this._selectionBoxElement.style.width = '0px';
            this._selectionBoxElement.style.height = '0px';
            domElementContainer.appendChild(this._selectionBoxElement);
          }
          this._selectionBoxStartCursorX = cursorX;
          this._selectionBoxStartCursorY = cursorY;
        }
      }
      if (
        (inputManager.isMouseButtonReleased(0) ||
          this._selectionControls.hasActuallyMoved()) &&
        this._selectionBox
      ) {
        if (
          (this._selectionBox.endX !== this._selectionBox.startX ||
            this._selectionBox.endY !== this._selectionBox.startY) &&
          !this._selectionControls.hasActuallyMoved() &&
          !hasMultipleTouches
        ) {
          // Selection rectangle ended.
          const objects = new Set<gdjs.RuntimeObject>();
          const projectedSelectionBox: gdjs.Polygon = new gdjs.Polygon();
          projectedSelectionBox.vertices.push(
            this._getProjectedPoint(
              this._getUnormalizedScreenPoint([
                this._selectionBox.startX,
                this._selectionBox.startY,
              ])
            ) as FloatPoint,
            this._getProjectedPoint(
              this._getUnormalizedScreenPoint([
                this._selectionBox.startX,
                this._selectionBox.endY,
              ])
            ) as FloatPoint,
            this._getProjectedPoint(
              this._getUnormalizedScreenPoint([
                this._selectionBox.endX,
                this._selectionBox.endY,
              ])
            ) as FloatPoint,
            this._getProjectedPoint(
              this._getUnormalizedScreenPoint([
                this._selectionBox.endX,
                this._selectionBox.startY,
              ])
            ) as FloatPoint
          );
          if (!projectedSelectionBox.vertices.every(Boolean)) {
            this._abortSelectionBox();
            return;
          }
          const minNdcX = Math.min(
            this._selectionBox.startX,
            this._selectionBox.endX
          );
          const maxNdcX = Math.max(
            this._selectionBox.startX,
            this._selectionBox.endX
          );
          const minNdcY = Math.min(
            this._selectionBox.startY,
            this._selectionBox.endY
          );
          const maxNdcY = Math.max(
            this._selectionBox.startY,
            this._selectionBox.endY
          );
          const inverseWorldScale =
            currentScene.getRenderer3DInverseWorldScale();
          const aspect =
            cameraLayer.getWidth() / Math.max(1, cameraLayer.getHeight());
          const rotMat = new PIXI3D.Matrix4().compose(
            camera3D.position,
            camera3D.quaternion,
            camera3D.scale
          );
          const viewMat = new PIXI3D.Matrix4().getInverse(rotMat);
          const projMat = camera3D.computeProjection(
            aspect,
            new PIXI3D.Matrix4()
          );
          const viewProj = new PIXI3D.Matrix4().multiplyMatrices(
            projMat,
            viewMat
          );
          const tempVec = new PIXI3D.Vector3();

          for (const object of editedInstanceContainer.getAdhocListOfAllInstances()) {
            if (!is3D(object)) {
              if (this.getEditorMode() === '2d-editor' && isAABBInsidePolygon(projectedSelectionBox, object.getAABB())) {
                objects.add(object);
              }
            } else {
              const obj3D = object.get3DRendererObject();
              if (!obj3D) continue;
              const box = gdjs.Pixi3DTools.computeWorldBoundingBox(
                obj3D,
                new PIXI3D.Box(),
                true
              );
              const pts = !box.isEmpty()
                ? [
                    [
                      (box.min.x + box.max.x) * 0.5,
                      (box.min.y + box.max.y) * 0.5,
                      (box.min.z + box.max.z) * 0.5,
                    ],
                    [box.min.x, box.min.y, box.min.z],
                    [box.max.x, box.max.y, box.max.z],
                  ]
                : [
                    [
                      object.getCenterXInScene() * inverseWorldScale,
                      -object.getCenterYInScene() * inverseWorldScale,
                      object.getCenterZInScene() * inverseWorldScale,
                    ],
                  ];
              let inside = false;
              for (const [px, py, pz] of pts) {
                tempVec.set(px, py, pz).applyMatrix4(viewProj);
                if (
                  tempVec.z >= -1 &&
                  tempVec.z <= 1 &&
                  tempVec.x >= minNdcX &&
                  tempVec.x <= maxNdcX &&
                  tempVec.y >= minNdcY &&
                  tempVec.y <= maxNdcY
                ) {
                  inside = true;
                  break;
                }
              }
              if (inside) {
                objects.add(object);
              }
            }
          }
          if (!isShiftPressed(inputManager)) {
            this._selection.clear();
          }
          for (const object of objects) {
            if (this._isInstanceSelectable(object)) {
              this._selection.add(object);
            }
          }
          this._sendSelectionUpdate();
        }
        this._abortSelectionBox();
      }
    }

    private _abortSelectionBox() {
      if (!this._selectionBox) {
        return;
      }
      this._selectionBox = null;
      const domElementContainer = this._runtimeGame
        .getRenderer()
        .getDomElementContainer();
      if (domElementContainer) {
        domElementContainer.removeChild(this._selectionBoxElement);
      }
    }

    private _handleSelection({
      objectUnderCursor,
    }: {
      objectUnderCursor: gdjs.RuntimeObject | null;
    }) {
      const editedInstanceContainer = this.getEditedInstanceContainer();
      if (!editedInstanceContainer) return;

      const inputManager = this._runtimeGame.getInputManager();

      if (shouldDeleteSelection(inputManager)) {
        const removedObjects = this._getDeletableSelectedObjects();
        if (removedObjects.length > 0) {
          removedObjects.forEach((object) => {
            object.deleteFromScene();
            this._selection.remove(object);
          });
          this._sendSelectionUpdate({
            removedObjects,
          });
        }
      }

      if (
        inputManager.wasKeyJustPressed(ESC_KEY) &&
        !this._isCustomEditorCapturingInputs
      ) {
        this._selection.clear();
        this._sendSelectionUpdate();
      }

      // Left click: select the object under the cursor.
      if (
        !this._isLeftMouseButtonCaptured &&
        !this._isTransformControlsHovered &&
        inputManager.isMouseButtonReleased(0) &&
        this._hasCursorStayedStillWhilePressed({ toleranceRadius: 10 })
      ) {
        if (!isShiftPressed(inputManager)) {
          this._selection.clear();
        }
        let objectToEdit: gdjs.RuntimeObject | null = null;
        if (objectUnderCursor) {
          if (this._isInstanceSelectable(objectUnderCursor)) {
            this._selection.toggle(objectUnderCursor);
          }

          if (
            this._lastClickOnObjectUnderCursor.object === objectUnderCursor &&
            Date.now() - this._lastClickOnObjectUnderCursor.time <
              timeBetweenClicksForDoubleClick
          ) {
            // Double click on the same object: edit the object.
            objectToEdit = objectUnderCursor;

            this._lastClickOnObjectUnderCursor = {
              object: null,
              time: 0,
            };
          } else {
            this._lastClickOnObjectUnderCursor = {
              object: objectUnderCursor,
              time: Date.now(),
            };
          }
        }
        this._sendSelectionUpdate({
          objectToEdit,
        });
      }
    }

    /**
     * Display a crossed-eye marker on every instance that is hidden when the
     * scene starts: those instances stay visible in the editor (so they can
     * be seen and manipulated), and the marker is what tells them apart.
     */
    private _updateHiddenInstanceMarkers() {
      const editedInstanceContainer = this.getEditedInstanceContainer();
      const stillHiddenObjects = new Set<RuntimeObject>();
      if (editedInstanceContainer) {
        for (const object of editedInstanceContainer.getAdhocListOfAllInstances()) {
          if (!object.persistentUuid) continue;
          const instanceData = this._getInstanceData(object.persistentUuid);
          if (this.getEditorMode() === '3d-editor' && !is3D(object)) continue;
          if (!instanceData || !instanceData.hidden) continue;

          const objectLayer = this.getEditorLayer(object.getLayer());
          const world3DContainer =
            objectLayer && objectLayer.getRenderer().get3DRendererObject();
          if (!world3DContainer) continue;

          let marker = this._hiddenInstanceMarkers.get(object);
          if (!marker) {
            marker = makeHiddenInstanceMarker(this._runtimeGame);
            this._hiddenInstanceMarkers.set(object, marker);
          }
          // Also handles the object having changed of layer.
          if (marker.parent !== world3DContainer) {
            world3DContainer.addChild(marker);
          }
          const width = object.getWidth();
          const height = object.getHeight();
          const depth = is3D(object) ? object.getDepth() : 0;
          const boundingRadius =
            Math.sqrt(width * width + height * height + depth * depth) / 2;

          let markerSize = Math.min(Math.max(boundingRadius * 0.4, 16), 128);

          marker.position.set(
            object.getCenterXInScene(),
            object.getCenterYInScene(),
            is3D(object) ? object.getZ() + object.getDepth() / 2 : 0
          );
          const camera3D = objectLayer.getRenderer().getCamera3D();
          if (camera3D) {
            const worldScale = this._currentScene
              ? this._currentScene.getRenderer3DWorldScale()
              : 1;
            const cameraScenePos = temporaryVector3.set(
              camera3D.position.x * worldScale,
              -camera3D.position.y * worldScale,
              camera3D.position.z * worldScale
            );
            const towardsCamera = cameraScenePos.subtract(marker.position);
            const cameraDistance = towardsCamera.magnitude();
            if (cameraDistance > 0) {
              const offset = Math.min(
                boundingRadius * 1.05,
                cameraDistance * 0.9
              );
              marker.position.addScaledVector(
                towardsCamera.multiplyScalar(1 / cameraDistance),
                offset
              );

              if (camera3D.mode !== 'orthographic') {
                const markerCameraDistance = Math.max(
                  cameraDistance - offset,
                  1
                );
                const viewportWorldHeightAtMarker =
                  2 *
                  markerCameraDistance *
                  Math.tan(gdjs.toRad(camera3D.fov / 2));
                markerSize = Math.min(
                  markerSize,
                  viewportWorldHeightAtMarker * 0.05
                );
              }
            }
          }
          marker.scale.set(markerSize, markerSize, 1);
          stillHiddenObjects.add(object);
        }
      }

      this._hiddenInstanceMarkers.forEach((marker, object) => {
        if (!stillHiddenObjects.has(object)) {
          marker.removeFromParent();
          marker.destroy();
          this._hiddenInstanceMarkers.delete(object);
        }
      });
    }

    private _updateSelectionOutline({
      objectUnderCursor,
    }: {
      objectUnderCursor: gdjs.RuntimeObject | null;
    }) {
      if (!this._currentScene) return;

      const selectedObjects = this._selection.getSelectedObjects();

      // Add/update boxes for selected objects
      selectedObjects.forEach((object) =>
        this._createBoundingBoxIfNeeded(object)
      );
      if (
        objectUnderCursor &&
        !this._selectionBoxes.has(objectUnderCursor) &&
        !this.isInstanceSealed(objectUnderCursor) &&
        !this._selectionControls.isHovered() &&
        !this._draggedNewObject
      ) {
        this._createBoundingBoxIfNeeded(objectUnderCursor);
      }

      // Remove boxes for deselected objects
      this._selectionBoxes.forEach((box, object) => {
        const isHovered =
          object === objectUnderCursor && !this._isTransformControlsHovered;
        const isInSelection = selectedObjects.includes(object);
        if (!isInSelection && !isHovered) {
          box.setVisible(false);
          this._selectionBoxes.delete(object);
        } else {
          const isLocked = this.isInstanceLocked(object);

          const color =
            instanceWireframeColor[
              (isLocked ||
              (!is3D(object) && this.getEditorMode() !== '2d-editor')
                ? instanceStateFlag.locked
                : 0) |
                (isInSelection ? instanceStateFlag.selected : 0) |
                (isHovered ? instanceStateFlag.hovered : 0)
            ] || '#aaaaaa';

          box.setColor(color);
        }
      });

      this._selectionBoxes.forEach((box) => {
        box.update();
      });
    }

    private _createBoundingBoxIfNeeded(object: RuntimeObject): void {
      if (this._isSelectionHidden) {
        return;
      }
      {
        const objectBoxHelper = this._selectionBoxes.get(object);
        if (objectBoxHelper) {
          if (this._hasTopVisibleLayerChanged) {
            objectBoxHelper.setVisible(false);
            objectBoxHelper.setVisible(true);
          }
          return;
        }
      }

      const objectBoxHelper =
        this.getEditorMode() === '2d-editor'
          ? new ObjectSelectionBoxHelper2D(this, object)
          : new ObjectSelectionBoxHelper3D(this, object);
      objectBoxHelper.setVisible(true);
      this._selectionBoxes.set(object, objectBoxHelper);
    }

    setSelectionVisible(visible: boolean) {
      this._isSelectionHidden = !visible;
      if (!visible) {
        // Cleanup selection boxes
        this._selectionBoxes.forEach((box) => {
          box.setVisible(false);
        });
        this._selectionBoxes.clear();
        this._selectionControls.remove();
      }
    }

    activate(enable: boolean) {
      if (enable) {
        // Nothing to do.
      } else {
        this.exitCameraNavigation(false);
        this._runtimeGame.getSoundManager().unmuteEverything('in-game-editor');
        this._selectionControls.remove();
        this._renderExtensionToolbars(null);

        // Cleanup selection boxes
        this._selectionBoxes.forEach((box) => {
          box.setVisible(false);
        });
        this._selectionBoxes.clear();
      }
    }

    setVisibleStatus(visible: boolean) {
      this._isVisible = visible;
    }

    _sendSelectionUpdate(options?: {
      hasSelectedObjectBeenModified?: boolean;
      isSendingBackSelectionForDefaultSize?: boolean;
      addedObjects?: Array<gdjs.RuntimeObject>;
      removedObjects?: Array<gdjs.RuntimeObject>;
      objectToEdit?: gdjs.RuntimeObject | null;
    }) {
      const debuggerClient = this._runtimeGame._debuggerClient;
      if (!debuggerClient) return;

      const getPersistentUuidsFromObjects = (
        objects: Array<gdjs.RuntimeObject>
      ): Array<InstancePersistentUuidData> =>
        objects
          .map((object) => {
            if (!object.persistentUuid) return null;

            return { persistentUuid: object.persistentUuid };
          })
          .filter(isDefined);

      const getSelectedInstances = (
        objects: Array<gdjs.RuntimeObject>
      ): Array<InstancePersistentUuidData> =>
        objects
          .map((object) => {
            if (!object.persistentUuid) {
              return null;
            }
            return {
              persistentUuid: object.persistentUuid,
              defaultWidth: object.getOriginalWidth(),
              defaultHeight: object.getOriginalHeight(),
              defaultDepth: is3D(object)
                ? object.getOriginalDepth()
                : undefined,
            };
          })
          .filter(isDefined);

      const updatedInstances =
        options && options.hasSelectedObjectBeenModified
          ? this._selection
              .getSelectedObjects()
              .map((object) => this.getInstanceDataFromRuntimeObject(object))
              .filter(isDefined)
          : [];

      const addedInstances =
        options && options.addedObjects
          ? options.addedObjects
              .map((object) => this.getInstanceDataFromRuntimeObject(object))
              .filter(isDefined)
          : [];

      const removedInstances =
        options && options.removedObjects ? options.removedObjects : [];

      this._removeInstances(removedInstances);
      this._updateInstances(updatedInstances);
      this._addInstances(addedInstances);

      debuggerClient.sendInstanceChanges({
        isSendingBackSelectionForDefaultSize: options
          ? options.isSendingBackSelectionForDefaultSize || false
          : false,
        updatedInstances,
        addedInstances,
        selectedInstances: getSelectedInstances(
          this._selection.getSelectedObjects()
        ),
        removedInstances: getPersistentUuidsFromObjects(removedInstances),
        objectNameToEdit:
          options && options.objectToEdit
            ? options.objectToEdit.getName()
            : null,
      });
    }

    private getInstanceDataFromRuntimeObject(
      runtimeObject: gdjs.RuntimeObject
    ): InstanceData | null {
      if (!runtimeObject.persistentUuid) return null;

      const width = runtimeObjectHelper.getObjectWidth(runtimeObject);
      const height = runtimeObjectHelper.getObjectHeight(runtimeObject);
      const depth = !is3D(runtimeObject) ? undefined : runtimeObject.getDepth();
      const defaultWidth = runtimeObject.getOriginalWidth();
      const defaultHeight = runtimeObject.getOriginalHeight();
      const defaultDepth = !is3D(runtimeObject)
        ? undefined
        : runtimeObject.getOriginalDepth();

      const oldData = this._getInstanceData(runtimeObject.persistentUuid);
      const objectWithStringProperties: gdjs.RuntimeObject & {
        getStringProperties?: () => InstanceStringProperty[];
      } = runtimeObject;
      const instanceData: InstanceDataWithDefaultSize = {
        name: runtimeObject.getName(),
        zOrder: runtimeObject.getZOrder(),
        persistentUuid: runtimeObject.persistentUuid,
        x: runtimeObject.getX(),
        y: runtimeObject.getY(),
        z: !is3D(runtimeObject) ? undefined : runtimeObject.getZ(),
        layer: runtimeObject.getLayer(),
        angle: runtimeObject.getAngle(),
        rotationY: !is3D(runtimeObject)
          ? undefined
          : runtimeObject.getRotationY(),
        rotationX: !is3D(runtimeObject)
          ? undefined
          : runtimeObject.getRotationX(),
        customSize: width !== defaultWidth || height !== defaultHeight,
        width,
        height,
        depth: depth === defaultDepth ? undefined : depth,
        locked: oldData ? oldData.locked : false,
        sealed: oldData ? oldData.sealed : false,
        // Not modified by the InGameEditor (which always shows instances,
        // even those hidden at start), but must be preserved:
        hidden: oldData ? oldData.hidden : undefined,
        // Not modified by the InGameEditor itself: the editor only lowers
        // the opacity for edition, and flipping is changed from the IDE
        // (which then sends the updated instance data). But they must be
        // preserved:
        opacity: oldData ? oldData.opacity : undefined,
        flippedX: oldData ? oldData.flippedX : undefined,
        flippedY: oldData ? oldData.flippedY : undefined,
        flippedZ: oldData ? oldData.flippedZ : undefined,
        // TODO: how to transmit/should we transmit other properties?
        numberProperties: [],
        stringProperties:
          objectWithStringProperties.getStringProperties?.() ?? [],
        initialVariables: [],
        defaultWidth,
        defaultHeight,
        defaultDepth,
      };

      return instanceData;
    }

    private _removeInstances(
      removedInstances: Array<{ persistentUuid: string | null }>
    ) {
      for (const removedInstance of removedInstances) {
        // TODO: Might be worth indexing instances data
        const instanceIndex = this._editedInstanceDataList.findIndex(
          (instance) =>
            instance.persistentUuid === removedInstance.persistentUuid
        );
        if (instanceIndex >= 0) {
          this._editedInstanceDataList.splice(instanceIndex, 1);
        }
      }
    }

    private _updateInstances(updatedInstances: Array<InstanceData>) {
      for (const updatedInstance of updatedInstances) {
        const oldInstance = this._getInstanceData(
          updatedInstance.persistentUuid
        );
        if (oldInstance) {
          gdjs.HotReloader.assignOrDelete(oldInstance, updatedInstance, [
            // These are never modified by the InGameEditor, so don't update them:
            'initialVariables',
            'numberProperties',
            'stringProperties',
          ]);
        }
      }
    }

    private _getInstanceData(
      persistentUuid: string | null
    ): InstanceData | null {
      // TODO: Might be worth indexing instances data
      return persistentUuid
        ? this._editedInstanceDataList.find(
            (instanceData) => instanceData.persistentUuid === persistentUuid
          ) || null
        : null;
    }

    isInstanceLocked(object: gdjs.RuntimeObject): boolean {
      const instanceData = this._getInstanceData(object.persistentUuid);
      return !!instanceData && !!instanceData.locked;
    }

    isInstanceSealed(object: gdjs.RuntimeObject): boolean {
      const instanceData = this._getInstanceData(object.persistentUuid);
      return !!instanceData && !!instanceData.sealed;
    }

    /**
     * Instances hidden at start stay visible in the editor, but extensions
     * can use this to disable what can't be shown as "hidden" (like lights).
     */
    isInstanceHiddenAtStart(object: gdjs.RuntimeObject): boolean {
      const instanceData = this._getInstanceData(object.persistentUuid);
      return !!instanceData && !!instanceData.hidden;
    }

    private _addInstances(addedInstances: Array<InstanceData>) {
      for (const addedInstance of addedInstances) {
        this._editedInstanceDataList.push(addedInstance);
      }
    }

    private _detachWorldGrid(): void {
      if (this._gridWorld && this._worldGrid && !this._gridWorld.view.destroyed)
        this._gridWorld.removePostProcessingPass(this._worldGrid);
      this._editorGrid.detach();
      this._gridWorld = null;
    }

    private _updateWorldGrid(scene: gdjs.RuntimeScene): void {
      const settings = this._instancesEditorSettings;
      const world = settings && settings.worldGridVisible !== false &&
        this.getEditorMode() === '3d-editor'
        ? scene.getRenderer().getSceneView3D() : null;
      if (this._gridWorld !== world) this._detachWorldGrid();
      if (!world || !settings) return;
      const grid = this._worldGrid ??= new gdjs.WorldGrid3D();
      if (!this._gridWorld) {
        // Pixi skips the entire view, including post effects, when no mesh
        // belongs to it. Keep the actual drag guide mounted for the lifetime
        // of the grid. Its visibility stays under the drag controls.
        this._editorGrid.setParentContainer3D(world.root);
        world.addPostProcessingPass(grid, null);
        this._gridWorld = world;
      }
      grid.sync(world.view.camera, settings, scene.getRenderer3DInverseWorldScale());
    }

    private _updateInnerAreaOutline(): void {
      if (!this._currentScene) return;

      if (this.getEditorMode() === '3d-editor' && !this._innerArea) {
        this._innerAreaOutline?.removeFromParent();
        return;
      }
      const layer =
        this.getEditorMode() === '2d-editor'
          ? this.getTopVisibleLayer(true)
          : this._getCameraLayer('');
      if (!layer) {
        return;
      }
      const threeWorldContainer = layer.getRenderer().get3DRendererObject();
      if (!threeWorldContainer) {
        return;
      }
      if (!this._innerAreaOutline) {
        const helper = new BoxWireframeHelper3D(
          '#444444',
          this.getEditorMode() !== '2d-editor'
        );
        threeWorldContainer.addChild(helper);
        this._innerAreaOutline = helper;
      }
      const innerAreaOutline = this._innerAreaOutline;
      // Make sure it moves to the current top layer.
      if (this._hasTopVisibleLayerChanged) {
        innerAreaOutline.removeFromParent();
      }
      if (!innerAreaOutline.parent) {
        threeWorldContainer.addChild(innerAreaOutline);
      }
      innerAreaOutline.setDepthTest(this.getEditorMode() !== '2d-editor');
      if (this._innerArea) {
        const innerArea = this._innerArea;
        innerAreaOutline.setFromMinMax(
          innerArea.min[0],
          innerArea.min[1],
          innerArea.min[2],
          innerArea.max[0],
          innerArea.max[1],
          innerArea.max[2]
        );
      } else {
        innerAreaOutline.setFromMinMax(
          0,
          0,
          0,
          this._runtimeGame.getOriginalWidth(),
          this._runtimeGame.getOriginalHeight(),
          0.01
        );
      }
    }

    private _updateWindowMaskOutline(): void {
      if (!this._currentScene) return;

      if (this.getEditorMode() === '3d-editor') {
        this._windowMaskOutline?.removeFromParent();
        return;
      }

      const layer = this.getTopVisibleLayer(true);
      if (!layer) {
        return;
      }
      const threeWorldContainer = layer.getRenderer().get3DRendererObject();
      if (!threeWorldContainer) {
        return;
      }
      if (!this._windowMaskOutline) {
        this._windowMaskOutline = new BoxWireframeHelper3D('#000000', false);
      }
      const windowMaskOutline = this._windowMaskOutline;
      if (
        this._instancesEditorSettings &&
        !this._instancesEditorSettings.windowMask
      ) {
        windowMaskOutline.removeFromParent();
        return;
      }
      // Make sure it moves to the current top layer.
      if (this._hasTopVisibleLayerChanged) {
        windowMaskOutline.removeFromParent();
      }
      if (!windowMaskOutline.parent) {
        threeWorldContainer.addChild(windowMaskOutline);
      }
      const w = this._runtimeGame.getOriginalWidth();
      const h = this._runtimeGame.getOriginalHeight();
      const cx = layer.getCameraX();
      const cy = layer.getCameraY();
      windowMaskOutline.setFromMinMax(
        cx - w / 2,
        cy - h / 2,
        -0.005,
        cx + w / 2,
        cy + h / 2,
        0.005
      );
    }

    private _handleContextMenu() {
      const inputManager = this._runtimeGame.getInputManager();
      const isClick =
        Date.now() - this._pressedRightButtonTime <=
        pressAndReleaseForClickDuration;
      if (inputManager.isMouseButtonReleased(1) && isClick) {
        this._sendOpenContextMenu(
          inputManager.getCursorX(),
          inputManager.getCursorY()
        );
      }
    }

    _hasCursorStayedStillWhilePressed({
      toleranceRadius,
    }: {
      toleranceRadius: float;
    }) {
      const inputManager = this._runtimeGame.getInputManager();
      const deltaX = Math.abs(
        this._pressedOriginalCursorX - inputManager.getCursorX()
      );
      const deltaY = Math.abs(
        this._pressedOriginalCursorY - inputManager.getCursorY()
      );
      return (
        deltaX * deltaX + deltaY * deltaY <= toleranceRadius * toleranceRadius
      );
    }

    private _sendOpenContextMenu(cursorX: float, cursorY: float) {
      const debuggerClient = this._runtimeGame._debuggerClient;
      if (!debuggerClient) return;

      debuggerClient.sendOpenContextMenu(
        cursorX,
        cursorY,
        this._getCursorIn3D()
      );
    }

    private _handleShortcuts() {
      const inputManager = this._runtimeGame.getInputManager();
      let alreadyHandledShortcut = false;
      if (isControlPressedOnly(inputManager)) {
        // Note: use `wasKeyJustPressed` instead of `wasKeyReleased` to avoid
        // macOS stealing the key release ("key up") information
        // when the "Meta" key is pressed.
        if (inputManager.wasKeyJustPressed(Z_KEY)) {
          this._sendUndo();
          alreadyHandledShortcut = true;
        } else if (inputManager.wasKeyJustPressed(Y_KEY)) {
          this._sendRedo();
          alreadyHandledShortcut = true;
        } else if (inputManager.wasKeyJustPressed(C_KEY)) {
          this._sendCopy();
          alreadyHandledShortcut = true;
        } else if (inputManager.wasKeyJustPressed(V_KEY)) {
          this._sendPaste();
          alreadyHandledShortcut = true;
        } else if (inputManager.wasKeyJustPressed(X_KEY)) {
          this._sendCut();
          alreadyHandledShortcut = true;
        }
      }
      if (isControlPlusShiftPressedOnly(inputManager)) {
        if (inputManager.wasKeyJustPressed(Z_KEY)) {
          this._sendRedo();
          alreadyHandledShortcut = true;
        }
      }

      // Send the shortcut to the editor (as the iframe does not bubble up
      // the event to the parent window).
      if (!alreadyHandledShortcut) {
        this._forwardShortcutsToEditor(inputManager);
      }
    }

    private _sendUndo() {
      const debuggerClient = this._runtimeGame._debuggerClient;
      if (!debuggerClient) return;
      debuggerClient.sendUndo();
    }

    private _sendRedo() {
      const debuggerClient = this._runtimeGame._debuggerClient;
      if (!debuggerClient) return;
      debuggerClient.sendRedo();
    }

    private _sendCopy() {
      const debuggerClient = this._runtimeGame._debuggerClient;
      if (!debuggerClient) return;
      debuggerClient.sendCopy();
    }

    private _sendPaste() {
      const debuggerClient = this._runtimeGame._debuggerClient;
      if (!debuggerClient) return;
      debuggerClient.sendPaste(this._getCursorIn3D());
    }

    private _sendCut() {
      const debuggerClient = this._runtimeGame._debuggerClient;
      if (!debuggerClient) return;
      debuggerClient.sendCut();
    }

    private _forwardShortcutsToEditor(inputManager: gdjs.InputManager) {
      const isCtrlPressed =
        inputManager.isKeyPressed(LEFT_CTRL_KEY) ||
        inputManager.isKeyPressed(RIGHT_CTRL_KEY);
      const isMetaPressed =
        inputManager.isKeyPressed(LEFT_META_KEY) ||
        inputManager.isKeyPressed(RIGHT_META_KEY);
      const isShiftKeyPressed = isShiftPressed(inputManager);
      const isAltKeyPressed = isAltPressed(inputManager);

      if (
        !isCtrlPressed &&
        !isMetaPressed &&
        !isAltKeyPressed &&
        !isShiftKeyPressed
      ) {
        return;
      }

      for (const locationAwareKeyCode of this._runtimeGame
        .getInputManager()
        .exceptionallyGetAllJustPressedKeys()) {
        const keyCode =
          exceptionallyGetKeyCodeFromLocationAwareKeyCode(locationAwareKeyCode);

        // A shortcut of the in-game editor is handled here, not by the IDE.
        if (this._shortcuts.isShortcutKey(inputManager, keyCode)) continue;

        const debuggerClient = this._runtimeGame._debuggerClient;
        if (debuggerClient) {
          debuggerClient.sendKeyboardShortcut({
            keyCode,
            metaKey: isMetaPressed,
            ctrlKey: isCtrlPressed,
            altKey: isAltKeyPressed,
            shiftKey: isShiftKeyPressed,
          });
        }
      }
    }

    cancelDragNewInstance() {
      const editedInstanceContainer = this.getEditedInstanceContainer();
      if (!editedInstanceContainer) return;

      if (this._draggedNewObject) {
        this._draggedNewObject.deleteFromScene();
        this._draggedNewObject = null;
      }
    }

    dragNewInstance({
      name,
      dropped,
      isAltPressed,
    }: {
      name: string;
      dropped: boolean;
      isAltPressed: boolean;
    }) {
      const currentScene = this._currentScene;
      if (!currentScene) return;
      const editedInstanceContainer = this.getEditedInstanceContainer();
      if (!editedInstanceContainer) return;

      const selectedLayer = this.getEditorLayer(this._selectedLayerName);
      if (!selectedLayer) return;

      const inputManager = this._runtimeGame.getInputManager();

      if (this._draggedNewObject && this._draggedNewObject.getName() !== name) {
        this._draggedNewObject.deleteFromScene();
        this._draggedNewObject = null;
      }

      if (!this._draggedNewObject) {
        editedInstanceContainer._setLayerDefaultZOrders();
        const newObject = editedInstanceContainer.createObject(name);
        if (!newObject) return;
        if (!is3D(newObject) && this.getEditorMode() !== '2d-editor') {
          editedInstanceContainer.markObjectForDeletion(newObject);
          return;
        }
        newObject.persistentUuid = gdjs.makeUuid();
        newObject.setLayer(selectedLayer.getName());
        newObject.setZOrder(selectedLayer.getDefaultZOrder());
        this._draggedNewObject = newObject;
      }

      // We don't update the object position when it's dropped because it makes
      // the object shift a bit.
      // It seems that newIDE doesn't send the last cursor position even when
      // the cursor stay still for several frames. The right position is only
      // sent it when the object is dropped which make the shift.
      // To reproduce the issue:
      // - remove the `if`
      // - drag the object vertically very fast
      // - stay still
      // - drop the object
      if (!dropped) {
        let isCursorFound = false;
        let cursorX = 0;
        let cursorY = 0;
        let cursorZ = 0;
        if (is3D(this._draggedNewObject)) {
          const cursor = this._getCursorIn3D([this._draggedNewObject]);
          if (cursor) {
            [cursorX, cursorY, cursorZ] = cursor;
            isCursorFound = true;
          }
        } else {
          const projectedCursor = this._getProjectedCursor();
          if (projectedCursor) {
            [cursorX, cursorY] = projectedCursor;
            isCursorFound = true;
          }
        }
        if (isCursorFound) {
          this._editorGrid.setNormal('Z');
          this._editorGrid.setPosition(cursorX, cursorY, cursorZ);
          const cameraLayer = this._getCameraLayer(
            this._draggedNewObject.getLayer()
          );
          const world3DContainer = cameraLayer
            ? cameraLayer.getRenderer().get3DRendererObject()
            : null;
          if (world3DContainer) {
            this._editorGrid.setParentContainer3D(world3DContainer);
          }
          this._editorGrid.setVisible(true);
          if (this._editorGrid.isSnappingEnabled(inputManager, isAltPressed)) {
            const snappedX = this._editorGrid.getSnappedX(cursorX);
            const snappedY = this._editorGrid.getSnappedY(cursorY);
            if (is3D(this._draggedNewObject)) {
              cursorZ = this._getSurfaceZNear(
                snappedX,
                snappedY,
                cursorZ,
                // Slopes up to 2:1 are followed.
                2 * Math.hypot(snappedX - cursorX, snappedY - cursorY) + 1,
                this._draggedNewObject
              );
            }
            cursorX = snappedX;
            cursorY = snappedY;
          }
          this._draggedNewObject.setX(Math.round(cursorX));
          this._draggedNewObject.setY(Math.round(cursorY));
          // We don't round on Z because if cubes are stacked and there depth
          // is not round it would leave an interstice between them.
          if (is3D(this._draggedNewObject)) {
            this._draggedNewObject.setZ(cursorZ);
          }
        }
      }

      if (dropped) {
        if (this._draggedNewObject) {
          const isLayer3D = selectedLayer.getRenderer().get3DRendererObject();
          if (isLayer3D) {
            const cameraX = selectedLayer.getCameraX();
            const cameraY = selectedLayer.getCameraY();
            const cameraZ = getCameraZ(
              currentScene,
              selectedLayer.getName(),
              0
            );

            const closestIntersect = this._getClosestIntersectionUnderCursor({
              excludedObjects: [this._draggedNewObject],
            });

            let cursorX: float;
            let cursorY: float;
            let cursorZ: float;
            if (closestIntersect && is3D(this._draggedNewObject)) {
              cursorX = closestIntersect.point.x;
              cursorY = -closestIntersect.point.y;
              cursorZ = closestIntersect.point.z;
            } else {
              const projectedCursor = this._getProjectedCursor();
              if (!projectedCursor) {
                // Avoid to create an object behind the camera when it's dropped over the horizon.
                this.cancelDragNewInstance();
                return;
              }
              cursorX = projectedCursor[0];
              cursorY = projectedCursor[1];
              cursorZ = 0;
            }

            const depth =
              (cursorX - cameraX) * selectedLayer.getCameraForwardX() +
              (cursorY - cameraY) * selectedLayer.getCameraForwardY() +
              (cursorZ - cameraZ) * selectedLayer.getCameraForwardZ();
            if (
              depth < selectedLayer.getCamera3DNearPlaneDistance() ||
              depth > selectedLayer.getCamera3DFarPlaneDistance()
            ) {
              // Avoid to create an object outside of the rendered area.
              this.cancelDragNewInstance();
              return;
            }
          }
          this._sendSelectionUpdate({
            addedObjects: [this._draggedNewObject],
          });
        }

        this._draggedNewObject = null;
        return;
      }
    }

    /**
     * @returns The cursor projected on the plane Z = 0 or `null` if the cursor is in the sky.
     */
    _getProjectedCursor(): FloatPoint | null {
      const currentScene = this._currentScene;
      if (!currentScene) return null;

      const layer = this._getCameraLayer('');
      if (!layer) {
        return null;
      }

      const cameraX = layer.getCameraX();
      const cameraY = layer.getCameraY();
      const cameraZ = getCameraZ(currentScene, layer.getName(), 0);

      const cursorX = gdjs.evtTools.input.getCursorX(
        currentScene,
        layer.getName(),
        0
      );
      const cursorY = gdjs.evtTools.input.getCursorY(
        currentScene,
        layer.getName(),
        0
      );

      const deltaX = cursorX - cameraX;
      const deltaY = cursorY - cameraY;
      const deltaZ = 0 - cameraZ;

      const camera3D = layer.getRenderer().getCamera3D();
      if (!camera3D) {
        return [cursorX, cursorY];
      }
      const { forward } = getCameraForwardVector(camera3D);
      const isCursorBehindTheCamera =
        forward.dot({ x: deltaX, y: deltaY, z: deltaZ }) < 1;
      if (isCursorBehindTheCamera) {
        return null;
      }
      return [cursorX, cursorY];
    }

    /**
     * @returns The canvas point projected on the plane Z = 0 or `null` if the canvas point is in the sky.
     */
    _getProjectedPoint(cursor: FloatPoint): FloatPoint | null {
      const currentScene = this._currentScene;
      if (!currentScene) return null;

      const layer = this._getCameraLayer('');
      if (!layer) {
        return null;
      }
      const projectedCursor = layer.convertCoords(
        cursor[0],
        cursor[1],
        0,
        cursor
      );

      const cameraX = layer.getCameraX();
      const cameraY = layer.getCameraY();
      const cameraZ = getCameraZ(currentScene, layer.getName(), 0);

      const cursorX = projectedCursor[0];
      const cursorY = projectedCursor[1];

      const camera3D = layer.getRenderer().getCamera3D();
      if (!camera3D) {
        return projectedCursor;
      }
      const { forward } = getCameraForwardVector(camera3D);
      const deltaX = cursorX - cameraX;
      const deltaY = cursorY - cameraY;
      const deltaZ = 0 - cameraZ;
      // It happens when the cursor is over the horizon and projected on the plane Z = 0.
      const isCursorBehindTheCamera =
        forward.dot({ x: deltaX, y: deltaY, z: deltaZ }) < 1;
      if (isCursorBehindTheCamera) {
        return null;
      }
      return projectedCursor;
    }

    reloadInstances(instances: Array<InstanceData>) {
      const editedInstanceContainer = this.getEditedInstanceContainer();
      if (!editedInstanceContainer) return;

      // TODO: Might be worth indexing instances data and runtime objects by their
      // persistentUuid (See HotReloader.indexByPersistentUuid).
      editedInstanceContainer
        .getAdhocListOfAllInstances()
        .forEach((runtimeObject) => {
          const instance = instances.find(
            (instance) =>
              instance.persistentUuid === runtimeObject.persistentUuid
          );
          if (instance) {
            runtimeObject.setX(instance.x);
            runtimeObject.setY(instance.y);
            if (isTextObject(runtimeObject)) {
              runtimeObject.setWrapping(instance.customSize);
            }
            if (instance.customSize) {
              runtimeObject.setWidth(instance.width);
              runtimeObject.setHeight(instance.height);
            } else {
              runtimeObject.setWidth(runtimeObject.getOriginalWidth());
              runtimeObject.setHeight(runtimeObject.getOriginalHeight());
            }
            runtimeObject.setAngle(instance.angle);
            runtimeObject.setLayer(instance.layer);
            runtimeObject.setZOrder(instance.zOrder);
            if (is3D(runtimeObject)) {
              runtimeObject.setZ(instance.z === undefined ? 0 : instance.z);
              runtimeObject.setRotationX(
                instance.rotationX == undefined ? 0 : instance.rotationX
              );
              runtimeObject.setRotationY(
                instance.rotationY == undefined ? 0 : instance.rotationY
              );
              runtimeObject.setDepth(
                instance.depth == undefined
                  ? runtimeObject.getOriginalDepth()
                  : instance.depth
              );
            }
            runtimeObject.extraInitializationFromInitialInstance(instance);
            gdjs.RuntimeObject.applyInGameEditorMinimumOpacity(runtimeObject);
          }
        });
      this._updateInstances(instances);
      if (!this._isSelectionHidden) {
        this._selectionControls.forceUpdate();
      }
    }

    addInstances(instances: Array<InstanceData>) {
      const editedInstanceContainer = this.getEditedInstanceContainer();
      if (!editedInstanceContainer) return;

      editedInstanceContainer.createObjectsFrom(instances, 0, 0, 0, true);
      this._addInstances(instances);
    }

    private _getDeletableSelectedObjects(): Array<gdjs.RuntimeObject> {
      return this._selection
        .getSelectedObjects()
        .filter((object) => !this.isInstanceLocked(object));
    }

    deleteSelection() {
      const editedInstanceContainer = this.getEditedInstanceContainer();
      if (!editedInstanceContainer) return;

      const removedObjects = this._getDeletableSelectedObjects();
      this._removeInstances(removedObjects);
      for (const object of removedObjects) {
        object.deleteFromScene();
        this._selection.remove(object);
      }
    }

    private _isInstanceSelectable(object: gdjs.RuntimeObject): boolean {
      if (this.getEditorMode() === '3d-editor' && !is3D(object)) return false;
      const layer = this.getEditorLayer(object.getLayer());
      return (
        !!layer &&
        layer.isVisible() &&
        !layer._initialLayerData.isLocked &&
        !this.isInstanceSealed(object)
      );
    }

    private _isContainer3DVisible(node: PIXI3D.Container3D): boolean {
      let current: PIXI3D.Container3D | null = node;
      while (current) {
        if (!current.visible) return false;
        current = current.parent;
      }
      return true;
    }

    private _setRayFromCursor(
      ray: PIXI3D.Ray,
      camera3D: PIXI3D.Camera3D,
      layer: gdjs.RuntimeLayer
    ) {
      const inputManager = this._runtimeGame.getInputManager();
      const aspect = layer.getWidth() / Math.max(1, layer.getHeight());
      buildCursorRay3D(
        camera3D,
        this._getNormalizedScreenX(inputManager.getCursorX()),
        this._getNormalizedScreenY(inputManager.getCursorY()),
        aspect,
        ray
      );
    }

    _raycastFromCursorOnTopLayer(
      objects: Array<PIXI3D.Container3D>
    ): Array<gdjs.Pixi3DTools.RaycastMeshHit> {
      const topVisibleLayer = this.getTopVisibleLayer();
      if (!topVisibleLayer || typeof PIXI3D === 'undefined') {
        return [];
      }
      const runtimeLayerRender = topVisibleLayer.getRenderer();
      const camera3D = runtimeLayerRender.getCamera3D();
      if (!camera3D) {
        return [];
      }
      this._setRayFromCursor(this._tempRay, camera3D, topVisibleLayer);
      return gdjs.Pixi3DTools.raycastMeshes(this._tempRay, objects, true);
    }

    // TODO: Cache the result for the frame
    private _getClosestIntersectionUnderCursor(
      options: {
        excludedObjects?: Array<gdjs.RuntimeObject>;
        ignoreUnselectableInstances?: boolean;
      } = {}
    ): gdjs.Pixi3DTools.RaycastMeshHit | null {
      const { excludedObjects, ignoreUnselectableInstances } = options;
      const closestHit = this._getClosestIntersection({
        getRay: (camera3D, _world3DContainer, runtimeLayer) => {
          this._setRayFromCursor(this._tempRay, camera3D, runtimeLayer);
          return { ray: this._tempRay, maxDistance: Infinity };
        },
        excludedObjects,
        // Unselectable instances are skipped when picking an object, so that
        // objects behind them can be selected.
        isRuntimeObjectIgnored: ignoreUnselectableInstances
          ? (runtimeObject) =>
              !!runtimeObject && !this._isInstanceSelectable(runtimeObject)
          : undefined,
      });
      return closestHit ? closestHit.intersect : null;
    }

    /**
     * Find the closest visible 3D mesh hit by a ray, in all the visible
     * layers.
     * @returns The intersection, with its distance and point in the scene
     * units, and the instance it belongs to (if any).
     */
    private _getClosestIntersection({
      getRay,
      excludedObjects,
      isRuntimeObjectIgnored,
    }: {
      getRay: (
        camera3D: PIXI3D.Camera3D,
        world3DContainer: PIXI3D.Container3D,
        runtimeLayer: gdjs.RuntimeLayer
      ) => { ray: PIXI3D.Ray; maxDistance: float };
      excludedObjects?: Array<gdjs.RuntimeObject>;
      isRuntimeObjectIgnored?: (
        runtimeObject: gdjs.RuntimeObject | null
      ) => boolean;
    }): {
      intersect: gdjs.Pixi3DTools.RaycastMeshHit;
      runtimeObject: gdjs.RuntimeObject | null;
    } | null {
      const currentScene = this._currentScene;
      if (!currentScene || typeof PIXI3D === 'undefined') return null;

      const excludedSet = new Set<gdjs.RuntimeObject>(excludedObjects || []);

      let closestHit: {
        intersect: gdjs.Pixi3DTools.RaycastMeshHit;
        runtimeObject: gdjs.RuntimeObject | null;
      } | null = null;
      const worldScale = currentScene.getRenderer3DWorldScale();
      const layerNames: Array<string> = [];
      currentScene.getAllLayerNames(layerNames);
      layerNames.forEach((layerName) => {
        const runtimeLayer = currentScene.getLayer(layerName);
        if (!runtimeLayer.isVisible()) return;
        const runtimeLayerRender = runtimeLayer.getRenderer();
        const camera3D = runtimeLayerRender.getCamera3D();
        const world3DContainer = runtimeLayerRender.get3DRendererObject();
        if (!camera3D || !world3DContainer) return;

        const { ray, maxDistance } = getRay(
          camera3D,
          world3DContainer,
          runtimeLayer
        );
        const pickableRoots: PIXI3D.Container3D[] = [];
        for (const child of world3DContainer.children) {
          if (
            !(child as Container3DWithRuntimeObject)._isGdjsEditorHelper &&
            child.visible
          ) {
            pickableRoots.push(child);
          }
        }
        const intersects = gdjs.Pixi3DTools.raycastMeshes(
          ray,
          pickableRoots,
          true
        );

        for (const intersect of intersects) {
          if (intersect.distance > maxDistance) break;
          if (!this._isContainer3DVisible(intersect.object)) continue;
          if (isEditorHelperNode(intersect.object)) continue;
          const runtimeObject = this._getObject3D(intersect.object);
          if (runtimeObject && excludedSet.has(runtimeObject)) continue;
          if (isRuntimeObjectIgnored && isRuntimeObjectIgnored(runtimeObject)) {
            continue;
          }

          intersect.distance *= worldScale;
          intersect.point.x *= worldScale;
          intersect.point.y *= worldScale;
          intersect.point.z *= worldScale;
          if (
            !closestHit ||
            intersect.distance < closestHit.intersect.distance
          ) {
            closestHit = { intersect, runtimeObject };
          }
          break;
        }
      });

      return closestHit;
    }

    /**
     * Find, for each ray, the first instance it hits, as shown in the editor:
     * the 3D meshes, or the hitboxes of the 2D objects.
     */
    raycast(request: InGameEditorRaycastRequest): {
      editedLocation: InGameEditorEditedLocation | null;
      hits: Array<InGameEditorRaycastHit | null>;
    } {
      const editedInstanceContainer = this.getEditedInstanceContainer();
      if (!this._currentScene || !editedInstanceContainer) {
        return { editedLocation: null, hits: request.rays.map(() => null) };
      }
      this._currentScene._updateObjectsForInGameEditor();
      this._currentScene._updateObjectsPreRender();
      const includedObjectNames = request.includedObjectNames
        ? new Set(request.includedObjectNames)
        : null;
      const excludedObjectNames = new Set(request.excludedObjectNames);
      const excludedInstanceUuids = new Set(request.excludedInstanceUuids);
      const isFilteredOut = (runtimeObject: gdjs.RuntimeObject): boolean =>
        (!!includedObjectNames &&
          !includedObjectNames.has(runtimeObject.getName())) ||
        excludedObjectNames.has(runtimeObject.getName()) ||
        (!!runtimeObject.persistentUuid &&
          excludedInstanceUuids.has(runtimeObject.persistentUuid));
      const isRuntimeObjectIgnored = (
        runtimeObject: gdjs.RuntimeObject | null,
        ray: InGameEditorRay
      ): boolean =>
        !runtimeObject ||
        isFilteredOut(runtimeObject) ||
        (!!ray.excludedInstanceUuid &&
          runtimeObject.persistentUuid === ray.excludedInstanceUuid);

      if (request.mode === '2d') {
        return {
          editedLocation: this._editedLocation,
          hits: request.rays.map((ray) =>
            this._raycast2D(
              ray,
              editedInstanceContainer,
              isRuntimeObjectIgnored
            )
          ),
        };
      }
      return {
        editedLocation: this._editedLocation,
        hits: this._raycast3D(request.rays, isRuntimeObjectIgnored),
      };
    }

    private _raycast3D(
      rays: Array<InGameEditorRay>,
      isRuntimeObjectIgnored: (
        runtimeObject: gdjs.RuntimeObject | null,
        ray: InGameEditorRay
      ) => boolean
    ): Array<InGameEditorRaycastHit | null> {
      const currentScene = this._currentScene;
      if (!currentScene || typeof PIXI3D === 'undefined') {
        return rays.map(() => null);
      }

      const inverseWorldScale = currentScene.getRenderer3DInverseWorldScale();
      const from = new PIXI3D.Vector3();
      const to = new PIXI3D.Vector3();
      return rays.map((ray) => {
        const closestHit = this._getClosestIntersection({
          getRay: () => {
            from.set(
              ray.from[0] * inverseWorldScale,
              -ray.from[1] * inverseWorldScale,
              ray.from[2] * inverseWorldScale
            );
            to.set(
              ray.to[0] * inverseWorldScale,
              -ray.to[1] * inverseWorldScale,
              ray.to[2] * inverseWorldScale
            );
            const length = from.distanceTo(to);
            this._tempRay.origin.copyFrom(from);
            this._tempRay.direction
              .copyFrom(to)
              .subtract(from)
              .divideScalar(length || 1);
            return { ray: this._tempRay, maxDistance: length };
          },
          isRuntimeObjectIgnored: (runtimeObject) =>
            isRuntimeObjectIgnored(runtimeObject, ray),
        });
        if (!closestHit || !closestHit.runtimeObject) return null;
        const { intersect, runtimeObject } = closestHit;
        return {
          x: intersect.point.x,
          y: -intersect.point.y,
          z: intersect.point.z,
          objectName: runtimeObject.getName(),
          instanceUuid: runtimeObject.persistentUuid,
        };
      });
    }

    /**
     * @returns The Z of the highest surface at X and Y between `z - distance`
     * and `z + distance`, or `z` if there is none.
     */
    private _getSurfaceZNear(
      x: float,
      y: float,
      z: float,
      distance: float,
      excludedObject: gdjs.RuntimeObject
    ): float {
      const [hit] = this._raycast3D(
        [{ from: [x, y, z + distance], to: [x, y, z - distance] }],
        (runtimeObject) => !runtimeObject || runtimeObject === excludedObject
      );
      return hit ? hit.z : z;
    }

    private _raycast2D(
      ray: InGameEditorRay,
      editedInstanceContainer: gdjs.RuntimeInstanceContainer,
      isRuntimeObjectIgnored: (
        runtimeObject: gdjs.RuntimeObject | null,
        ray: InGameEditorRay
      ) => boolean
    ): InGameEditorRaycastHit | null {
      const [fromX, fromY] = ray.from;
      const [toX, toY] = ray.to;
      let closestHit: InGameEditorRaycastHit | null = null;
      let closestSquaredDistance = Number.MAX_VALUE;
      for (const object of editedInstanceContainer.getAdhocListOfAllInstances()) {
        if (
          is3D(object) ||
          object.isHidden() ||
          !editedInstanceContainer.getLayer(object.getLayer()).isVisible() ||
          isRuntimeObjectIgnored(object, ray)
        ) {
          continue;
        }
        const result = object.raycastTest(fromX, fromY, toX, toY, true);
        if (result.collision && result.closeSqDist < closestSquaredDistance) {
          closestSquaredDistance = result.closeSqDist;
          closestHit = {
            x: result.closeX,
            y: result.closeY,
            z: 0,
            objectName: object.getName(),
            instanceUuid: object.persistentUuid,
          };
        }
      }
      return closestHit;
    }

    _getCursorIn3D(
      excludedObjects?: Array<gdjs.RuntimeObject>
    ): Point3D | null {
      const closestIntersect = this._getClosestIntersectionUnderCursor({
        excludedObjects,
      });
      if (closestIntersect) {
        return [
          closestIntersect.point.x,
          -closestIntersect.point.y,
          closestIntersect.point.z,
        ];
      }
      const projectedCursor = this._getProjectedCursor();
      if (!projectedCursor) {
        return null;
      }
      return [projectedCursor[0], projectedCursor[1], 0];
    }

    private _getNormalizedScreenX(x: float): float {
      return (x / this._runtimeGame.getGameResolutionWidth()) * 2 - 1;
    }

    private _getNormalizedScreenY(y: float): float {
      return -(y / this._runtimeGame.getGameResolutionHeight()) * 2 + 1;
    }

    private _getUnormalizedScreenX(x: float): float {
      return ((x + 1) / 2) * this._runtimeGame.getGameResolutionWidth();
    }

    private _getUnormalizedScreenY(y: float): float {
      return ((-y + 1) / 2) * this._runtimeGame.getGameResolutionHeight();
    }

    private _getUnormalizedScreenPoint(point: FloatPoint): FloatPoint {
      point[0] = this._getUnormalizedScreenX(point[0]);
      point[1] = this._getUnormalizedScreenY(point[1]);
      return point;
    }

    getObjectUnderCursor(): gdjs.RuntimeObject | null {
      const closestIntersect = this._getClosestIntersectionUnderCursor({
        ignoreUnselectableInstances: true,
      });
      if (!closestIntersect) {
        if (this.getEditorMode() === '3d-editor') return null;
        const editedInstanceContainer = this.getEditedInstanceContainer();
        if (!editedInstanceContainer) {
          return null;
        }
        const cursor = this._getCursorIn3D();
        if (!cursor || cursor[2] !== 0) {
          return null;
        }
        let topObject2D: gdjs.RuntimeObject | null = null;
        let topVisibleLayer: gdjs.RuntimeLayer | null = null;
        let topLayerIndex = 0;
        for (const object of editedInstanceContainer.getAdhocListOfAllInstances()) {
          if (is3D(object) || !cursorOnObject(object)) {
            continue;
          }
          const layer = editedInstanceContainer.getLayer(object.getLayer());
          if (!layer.isVisible()) continue;
          const layerIndex =
            editedInstanceContainer._orderedLayers.indexOf(layer);
          if (
            !topObject2D ||
            layerIndex > topLayerIndex ||
            (layer === topVisibleLayer &&
              object.getZOrder() > topObject2D.getZOrder())
          ) {
            topObject2D = object;
            topVisibleLayer = layer;
            topLayerIndex = layerIndex;
          }
        }
        return topObject2D;
      }
      return this._getObject3D(closestIntersect.object);
    }

    private _getObject3D(
      initialNode: PIXI3D.Container3D
    ): gdjs.RuntimeObject | null {
      const editedInstanceContainer = this.getEditedInstanceContainer();
      if (!editedInstanceContainer) return null;

      let node: Container3DWithRuntimeObject | null = initialNode;
      while (node) {
        const runtimeObject: gdjs.RuntimeObject | null =
          node.gdjsRuntimeObject || null;
        if (runtimeObject) {
          let rootRuntimeObject = runtimeObject;
          while (
            rootRuntimeObject.getInstanceContainer() instanceof
              gdjs.CustomRuntimeObjectInstanceContainer &&
            rootRuntimeObject.getInstanceContainer() !== editedInstanceContainer
          ) {
            rootRuntimeObject = (
              rootRuntimeObject.getInstanceContainer() as gdjs.CustomRuntimeObjectInstanceContainer
            ).getOwner();
          }
          return rootRuntimeObject;
        }
        node = node.parent || null;
      }
      return null;
    }

    getCameraState(): EditorCameraState {
      return this._getEditorCamera().getCameraState();
    }

    restoreCameraState(editorCamera3D: EditorCameraState) {
      this._getEditorCamera().restoreCameraState(editorCamera3D);
    }

    getZoomFactor(): number {
      const currentScene = this.getCurrentScene();
      if (!currentScene) {
        return 1;
      }
      const topVisibleLayer = this.getTopVisibleLayer();
      if (!topVisibleLayer) {
        return 1;
      }
      const game = this.getRuntimeGame();
      let cameraCenter: FloatPoint | null = [
        game.getGameResolutionWidth() / 2,
        game.getGameResolutionHeight() / 2,
      ];
      cameraCenter = this._getProjectedPoint(cameraCenter);
      // Allow a stable grid divisions count when orbitting the camera in 3D.
      const cameraZ = topVisibleLayer.getCameraZ(null);
      const cameraDistance = cameraCenter
        ? Math.hypot(
            topVisibleLayer.getCameraX() - cameraCenter[0],
            topVisibleLayer.getCameraY() - cameraCenter[1],
            cameraZ
          )
        : Math.abs(cameraZ);
      return Math.min(
        Number.MAX_SAFE_INTEGER,
        (0.5 * topVisibleLayer.getHeight()) /
          (cameraDistance *
            Math.tan(
              0.5 * gdjs.toRad(topVisibleLayer.getCamera3DFieldOfView())
            ))
      );
    }

    getCameraCenterFor2D(): FloatPoint | null {
      const game = this.getRuntimeGame();
      let cameraCenter: FloatPoint | null = [
        game.getGameResolutionWidth() / 2,
        game.getGameResolutionHeight() / 2,
      ];
      return this._getProjectedPoint(cameraCenter);
    }

    private _handleTransformControlsMode() {
      const inputManager = this._runtimeGame.getInputManager();
      if (
        this._shortcuts.wasJustPressed(
          inputManager,
          'IN_GAME_EDITOR_TRANSLATE_MODE'
        )
      ) {
        this._selectionControls.setTransformControlsMode('translate');
      } else if (
        this._shortcuts.wasJustPressed(
          inputManager,
          'IN_GAME_EDITOR_ROTATE_MODE'
        )
      ) {
        this._selectionControls.setTransformControlsMode('rotate');
      } else if (
        this._shortcuts.wasJustPressed(
          inputManager,
          'IN_GAME_EDITOR_SCALE_MODE'
        )
      ) {
        this._selectionControls.setTransformControlsMode('scale');
      }
    }

    updateTargetFramerate(elapsedTime: float) {
      const inputManager = this._runtimeGame.getInputManager();
      if (
        this._cameraNavigation?.mode === 'pilot' ||
        inputManager.anyKeyPressed() ||
        inputManager.anyMouseButtonPressed() ||
        inputManager.getAllTouchIdentifiers().length > 0 ||
        inputManager.getMouseWheelDelta() !== 0 ||
        inputManager.getMouseWheelDeltaX() !== 0 ||
        inputManager.getMouseWheelDeltaZ() !== 0
      ) {
        this._timeSinceLastInteraction = 0;
      }
      if (this._draggedNewObject) {
        this._timeSinceLastInteraction = 0;
      }
      this._timeSinceLastInteraction += elapsedTime;

      // Adapt the framerate to avoid consuming too much CPU when the editor is not visible
      // or not interacted with.
      if (!this._isVisible) {
        this._runtimeGame.setMaximumFps(0.3);
      } else {
        if (this._timeSinceLastInteraction > 1000) {
          this._runtimeGame.setMaximumFps(10);
        } else {
          this._runtimeGame.setMaximumFps(60);
        }
      }
    }

    // TODO Shouldit alsocheck `isCapturedLeftMouseButtonPressed`?
    isMouseLeftButtonJustPressed() {
      const inputManager = this._runtimeGame.getInputManager();
      return (
        !this._wasMouseLeftButtonPressed && inputManager.isMouseButtonPressed(0)
      );
    }

    updateAndRender() {
      if (!this._unregisterContextLostListener) {
        this._setupWebGLContextLostListener();
      }
      this.setCursorIcon('');
      if (this._cameraNavigation && this._stepCameraNavigation()) return;

      const topVisibleLayer = this.getTopVisibleLayer();
      this._hasTopVisibleLayerChanged =
        this._lastTopVisibleLayer !== topVisibleLayer;
      this._lastTopVisibleLayer = topVisibleLayer;

      const objectUnderCursor: gdjs.RuntimeObject | null =
        this.getObjectUnderCursor();

      this._runtimeGame.getSoundManager().muteEverything('in-game-editor');

      const inputManager = this._runtimeGame.getInputManager();

      // Ensure we don't keep keys considered as pressed if the editor is blurred.
      if (!hasWindowFocus && this._windowHadFocus) {
        inputManager.releaseAllPressedKeys();
      }
      this._windowHadFocus = hasWindowFocus;

      // Update the state of the mouse/cursor for this frame.
      const mouseLeftButtonJustPressed = this.isMouseLeftButtonJustPressed();
      const mouseRightButtonJustPressed =
        !this._wasMouseRightButtonPressed &&
        inputManager.isMouseButtonPressed(1);
      const mouseMiddleButtonJustPressed =
        !this._wasMouseMiddleButtonPressed &&
        inputManager.isMouseButtonPressed(2);
      if (mouseLeftButtonJustPressed || mouseRightButtonJustPressed) {
        this._pressedOriginalCursorX = inputManager.getCursorX();
        this._pressedOriginalCursorY = inputManager.getCursorY();
      }
      if (mouseRightButtonJustPressed) {
        this._pressedRightButtonTime = Date.now();
      }
      if (mouseMiddleButtonJustPressed) {
        this._pressedMiddleButtonTime = Date.now();
      }

      // Note: don't add more logic here. Instead, create a new method
      // to handle what you need, possibly with a dedicated class to abstract it.

      if (!this._selectionControls.isShown()) {
        this._isTransformControlsHovered = false;
      } else if (
        this._previousCursorX !== inputManager.getMouseX() ||
        this._previousCursorY !== inputManager.getMouseY()
      ) {
        this._isTransformControlsHovered = this._selectionControls.isHovered();
      }

      this._capturedLeftMouseButton.update(inputManager);
      if (this._cameraHelpers?.dragging) this._isLeftMouseButtonCaptured = true;
      this._handleTransformControlsMode();
      this._handleCameraMovement();
      if (!this._isSelectionHidden) {
        this._selectionControls.step();
      }
      this._updateSelectionBox();
      this._handleSelection({ objectUnderCursor });
      this._updateSelectionOutline({ objectUnderCursor });
      this._updateHiddenInstanceMarkers();
      // Custom objects only update their position at the end of the frame
      // because they don't override position setters like built-in objects do.
      // Since the instance position is not yet set when `onCreated` is called,
      // they will be at (0; 0; 0) during the 1st step.
      // When they are selected and `switchToSceneOrVariant` has just been
      // called, it avoid to put the control at (0; 0; 0).
      if (!this._isFirstFrame && !this._isSelectionHidden) {
        this._selectionControls.update();
      }
      this._updateInnerAreaOutline();
      this._updateWindowMaskOutline();
      this._handleContextMenu();
      this._handleShortcuts();

      const domElementContainer = this._runtimeGame
        .getRenderer()
        .getDomElementContainer();
      if (domElementContainer) {
        this._toolbar.render(domElementContainer, !!this._cameraHelpers?.selectedId && !this.getSelectedObjects().length);
      }

      // Prepare state of the mouse/cursor for the next frame.
      this._wasMouseLeftButtonPressed = inputManager.isMouseButtonPressed(0);
      this._wasMouseRightButtonPressed = inputManager.isMouseButtonPressed(1);
      this._wasMouseMiddleButtonPressed = inputManager.isMouseButtonPressed(2);
      this._previousCursorX = inputManager.getMouseX();
      this._previousCursorY = inputManager.getMouseY();
      // Tools capture the button again at each frame if they still need it.
      this._isLeftMouseButtonCaptured = false;
      this._isCustomEditorCapturingInputs = false;

      if (this._currentScene) {
        this._currentScene._updateObjectsForInGameEditor();
        for (let i = 0; i < gdjs.callbacksInGameEditorPostStep.length; ++i) {
          try {
            gdjs.callbacksInGameEditorPostStep[i](this);
          } catch (error) {
            this._runtimeGame.reportInGameEditorExtensionError(error, {
              phase: 'editorCallback',
            });
          }
        }
        this._updateWorldGrid(this._currentScene);
        this._updateCameraHelpers(this._currentScene, domElementContainer);
        this._currentScene.render({ spatialOnly: this.getEditorMode() === '3d-editor' });
      }
      this._renderExtensionToolbars(domElementContainer);

      this._isFirstFrame = false;
    }

    enterCameraNavigation(id: string, mode: gdjs.CameraNavigationMode,
      labels: gdjs.CameraNavigationLabels = {look:'Look through', pilot:'Pilot', apply:'Apply', cancel:'Cancel', exit:'Exit'}): boolean {
      const scene = this._currentScene;
      const data = scene?.getSceneCameras().get(id);
      const renderer = this._runtimeGame.getRenderer();
      const canvas = renderer.getCanvas();
      const parent = renderer.getDomElementContainer();
      if (!scene || !data || !canvas || !parent || this.getEditorMode() !== '3d-editor' ||
        (mode !== 'look' && mode !== 'pilot') ||
        (mode === 'pilot' && this._cameraHelperSettings?.locked.includes(id))) return false;
      this.exitCameraNavigation(false);
      this._bindNavigation(scene);
      if (!this._navigation) return false;
      this._wasSelectionHidden = this._isSelectionHidden;
      this.setSelectionVisible(false);
      this._detachWorldGrid();
      this._cameraHelpers?.dispose();
      this._cameraHelpers = null;
      this._hiddenInstanceMarkers.forEach(marker => marker.visible = false);
      this._toolbar.setHidden(true);
      this._renderExtensionToolbars(null);
      this._cameraNavigation = new gdjs.CameraNavigation3D(scene, data, mode, parent, canvas, labels,
        apply => this.exitCameraNavigation(apply));
      return true;
    }

    private _stepCameraNavigation(): boolean {
      const session = this._cameraNavigation;
      const scene = this._currentScene;
      const navigation = this._navigation;
      if (!session || !scene || !navigation ||
        scene.getRenderer().getSceneView3D() !== navigation.world ||
        scene.getSceneCameras().get(session.data.persistentUuid) !== session.data) {
        this.exitCameraNavigation(false);
        return false;
      }
      const settings = this._cameraHelperSettings;
      session.step(this._visibleScreenArea, settings?.width || this._runtimeGame.getOriginalWidth(),
        settings?.height || this._runtimeGame.getOriginalHeight());
      navigation.world.bindOutput(navigation.camera, session.pose);
      scene._updateObjectsForInGameEditor();
      scene.render({ spatialOnly: true });
      return true;
    }

    exitCameraNavigation(apply:boolean) {
      const session = this._cameraNavigation;
      if (!session) return;
      this._cameraNavigation = null;
      const edit = session.finish(apply);
      const scene = this._currentScene;
      if (scene) this._bindNavigation(scene);
      this.setSelectionVisible(!this._wasSelectionHidden);
      this._toolbar.setHidden(false);
      this._hiddenInstanceMarkers.forEach(marker => marker.visible = true);
      this._runtimeGame.getInputManager().releaseAllPressedKeys();
      if (edit && scene?.getSceneCameras().get(session.data.persistentUuid) === session.data &&
          !this._cameraHelperSettings?.locked.includes(session.data.persistentUuid))
        this._runtimeGame._debuggerClient?.sendSceneCameraEdit(session.data.persistentUuid,edit,true);
    }

    setCameraHelpers(settings: gdjs.CameraHelperSettings) {
      if (this._currentScene?.getName() !== settings.scene) return;
      this._cameraHelperSettings = settings;
      const session = this._cameraNavigation;
      if (!session) return;
      const selected = settings.selected || this._currentScene.getActiveSceneCameraId();
      if (
        selected !== session.data.persistentUuid ||
        (session.mode === 'pilot' && settings.locked.includes(selected))
      ) this.exitCameraNavigation(false);
    }

    getCameraTransformMode(): 'translate' | 'rotate' {
      return this._selectionControls.getTransformControlsMode() === 'rotate' ? 'rotate' : 'translate';
    }

    private _updateCameraHelpers(scene: RuntimeScene, parent: HTMLElement | null) {
      const world = scene.getRenderer().getSceneView3D();
      if (!parent || !world || this.getEditorMode() !== '3d-editor' ||
          !scene.getSceneCameras().size || this._cameraHelperSettings?.visible === false) {
        this._cameraHelpers?.dispose();
        this._cameraHelpers = null;
        return;
      }
      const properties = this._runtimeGame.getGameData().properties;
      const settings = this._cameraHelperSettings ??= {
        scene: scene.getName(), selected: '', locked: [], visible: true,
        exact: false, width: properties.windowWidth, height: properties.windowHeight,
      };
      const helpers = this._cameraHelpers ??= new gdjs.CameraHelpers3D(this,scene,parent,settings);
      helpers.update(settings,world);
    }

    /** Camera commands are scoped to this scene, including after a tab change. */
    getNavigationPose(sceneName: string, focusId?: string) {
      const scene = this._currentScene;
      if (!scene || scene.getName() !== sceneName || this.getEditorMode() !== '3d-editor')
        return null;
      if (focusId) {
        const data = scene.getSceneCameras().get(focusId);
        if (!data) return null;
        // Focusing an inactive camera must not create a Pixi camera, switch
        // the output, or depend on whether it was ever rendered.
        const pose = new gdjs.SceneCamera3D(scene, data);
        this._editorCamera.switchToOrbitAroundPosition(pose.x, pose.y, pose.z);
      }
      const state = scene.camera3D;
      return state ? {
        x: state.x, y: state.y, z: state.z,
        rotationX: gdjs.toDegrees(state.tilt.x),
        rotationY: gdjs.toDegrees(state.tilt.y),
        rotationZ: state.rotation,
      } : null;
    }

    _getEditorCamera(): EditorCamera {
      return this._editorCamera;
    }
  }

  class Toolbar {
    private _renderedElements: {
      container: HTMLElement;
      moveButton: HTMLButtonElement;
      rotateButton: HTMLButtonElement;
      scaleButton: HTMLButtonElement;
      freeCameraButton: HTMLButtonElement;
      orbitCameraButton: HTMLButtonElement;
    } | null = null;
    private _parent: HTMLElement | null = null;
    private _getTransformControlsMode: () => 'translate' | 'rotate' | 'scale';
    private _setTransformControlsMode: (
      mode: 'translate' | 'rotate' | 'scale'
    ) => void;
    private _focusOnSelection: () => void;
    private _switchToFreeCamera: () => void;
    private _switchToOrbitCamera: () => void;
    private _isFreeCamera: () => boolean;
    private _getSvgIconUrl: (iconName: string) => string;
    private _hasSelectionControlsShown: () => boolean;
    private _getEditorMode: () => '3d-editor' | '2d-editor';

    private addOrUpdateToolbarStyle() {
      const id = 'InGameEditor-Toolbar-Style';

      let styleElement = document.getElementById(id);
      if (!styleElement) {
        styleElement = document.createElement('style');
        styleElement.id = 'InGameEditor-Toolbar-Style';
        document.head.appendChild(styleElement);
      }

      styleElement.textContent = `
        .InGameEditor-Toolbar-Centering-Container {
          position: fixed;
          left: var(--in-game-editor-visible-area-left, 0%);
          right: var(--in-game-editor-visible-area-right, 0%);
          top: var(--in-game-editor-visible-area-top, 0%);
          display: flex;
          flex-direction: row;
          align-items: center;
          justify-content: center;
          pointer-events: none;

          transition: transform 0.1s ease-in-out;
        }
        .InGameEditor-Extension-Toolbars-Container {
          position: fixed;
          left: var(--in-game-editor-visible-area-left, 0%);
          right: var(--in-game-editor-visible-area-right, 0%);
          top: calc(var(--in-game-editor-visible-area-top, 0%) + 36px);
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 4px;
          pointer-events: none;
        }
        .InGameEditor-Toolbar-Container {
          position: relative;
          pointer-events: all;
          display: flex;
          flex-direction: row;
          flex-wrap: wrap;
          align-items: center;
          justify-content: center;
          max-width: calc(100% - 16px);
          box-sizing: border-box;
          top: 2px;
          border-radius: 3px;
          padding: 4px;
          gap: 6px;
        }
        .InGameEditor-Toolbar-Group {
          display: flex;
          flex-direction: row;
          flex-wrap: wrap;
          align-items: center;
          justify-content: center;
          gap: 6px;
        }
        .InGameEditor-Toolbar-Container-Background {
          position: absolute;
          inset: 0;
          background-color: var(--in-game-editor-theme-toolbar-background-color);
          opacity: 0.5;
          border-radius: 3px;
          z-index: -1;
        }
        .InGameEditor-Toolbar-Button {
          width: 24px;
          height: 24px;
          border-radius: 4px;
          border: none;
          padding: 0;
          border-width: 0;
          display: flex;
          align-items: center;
          justify-content: center;

          background-color: transparent;
        }
        .InGameEditor-Toolbar-Button-Icon {
          width: 20px;
          height: 20px;
          display:inline-block;
          background-color: var(--in-game-editor-theme-text-color-primary);
        }
        .InGameEditor-Toolbar-Button:hover:not(.InGameEditor-Toolbar-Button-Active):not(.InGameEditor-Toolbar-Button-Disabled) {
          background-color: rgba(255, 255, 255, 0.08);
        }
        .InGameEditor-Toolbar-Button-Active {
          background-color: var(--in-game-editor-theme-icon-button-selected-background-color);
        }
        .InGameEditor-Toolbar-Button-Active .InGameEditor-Toolbar-Button-Icon {
          background-color: var(--in-game-editor-theme-icon-button-selected-color);
        }
        .InGameEditor-Toolbar-Divider {
          width: 1px;
          height: 24px;
          background-color: var(--in-game-editor-theme-toolbar-separator-color);
        }
        .InGameEditor-Toolbar-Button-Color {
          width: 16px;
          height: 16px;
          border-radius: 50%;
        }
        .InGameEditor-Toolbar-Slider-Container {
          display: flex;
          align-items: center;
          gap: 4px;
        }
        .InGameEditor-Toolbar-Slider-Container .InGameEditor-Toolbar-Button-Icon {
          width: 16px;
          height: 16px;
        }
        .InGameEditor-Toolbar-Slider {
          width: 80px;
          accent-color: var(--in-game-editor-theme-icon-button-selected-background-color);
        }
        .InGameEditor-Toolbar-Color {
          width: 24px;
          height: 24px;
          padding: 0;
          border: none;
          border-radius: 4px;
          background-color: transparent;
          cursor: pointer;
        }
        .InGameEditor-Toolbar-Color::-webkit-color-swatch-wrapper {
          padding: 3px;
        }
        .InGameEditor-Toolbar-Color::-webkit-color-swatch {
          border: 1px solid var(--in-game-editor-theme-toolbar-separator-color);
          border-radius: 50%;
        }
        .InGameEditor-Toolbar-Color::-moz-color-swatch {
          border: 1px solid var(--in-game-editor-theme-toolbar-separator-color);
          border-radius: 50%;
        }
      `;
    }

    constructor({
      getTransformControlsMode,
      setTransformControlsMode,
      focusOnSelection,
      switchToFreeCamera,
      switchToOrbitCamera,
      isFreeCamera,
      getSvgIconUrl,
      hasSelectionControlsShown,
      getEditorMode,
    }: {
      getTransformControlsMode: () => 'translate' | 'rotate' | 'scale';
      setTransformControlsMode: (
        mode: 'translate' | 'rotate' | 'scale'
      ) => void;
      focusOnSelection: () => void;
      switchToFreeCamera: () => void;
      switchToOrbitCamera: () => void;
      isFreeCamera: () => boolean;
      getSvgIconUrl: (iconName: string) => string;
      hasSelectionControlsShown: () => boolean;
      getEditorMode: () => '3d-editor' | '2d-editor';
    }) {
      this._getTransformControlsMode = getTransformControlsMode;
      this._setTransformControlsMode = setTransformControlsMode;
      this._focusOnSelection = focusOnSelection;
      this._switchToFreeCamera = switchToFreeCamera;
      this._switchToOrbitCamera = switchToOrbitCamera;
      this._isFreeCamera = isFreeCamera;
      this._getSvgIconUrl = getSvgIconUrl;
      this._hasSelectionControlsShown = hasSelectionControlsShown;
      this._getEditorMode = getEditorMode;

      this.addOrUpdateToolbarStyle();
    }

    setHidden(hidden: boolean) {
      if (this._renderedElements) this._renderedElements.container.style.visibility = hidden ? 'hidden' : '';
    }

    render(parent: HTMLElement, cameraSelected = false) {
      if (this._renderedElements && this._parent !== parent) {
        this._renderedElements.container.remove();
        this._renderedElements = null;
      }
      this._parent = parent;

      const makeIcon = ({ svgIconUrl }: { svgIconUrl: string }) => (
        <span
          class="InGameEditor-Toolbar-Button-Icon"
          style={{
            '-webkit-mask': `url('${svgIconUrl}') center/contain no-repeat`,
            mask: `url('${svgIconUrl}') center/contain no-repeat`,
          }}
        ></span>
      );

      if (!this._renderedElements) {
        const container = (
          <div class="InGameEditor-Toolbar-Centering-Container">
            <div class="InGameEditor-Toolbar-Container">
              <div class="InGameEditor-Toolbar-Container-Background" />
              <button
                class="InGameEditor-Toolbar-Button"
                id="free-camera-button"
                onClick={this._switchToFreeCamera}
                title="Free camera mode"
              >
                {makeIcon({
                  svgIconUrl: this._getSvgIconUrl(
                    'InGameEditor-FreeCameraIcon'
                  ),
                })}
              </button>
              <button
                class="InGameEditor-Toolbar-Button"
                id="orbit-camera-button"
                onClick={this._switchToOrbitCamera}
                title="Orbit camera mode"
              >
                {makeIcon({
                  svgIconUrl: this._getSvgIconUrl(
                    'InGameEditor-OrbitCameraIcon'
                  ),
                })}
              </button>
              <div class="InGameEditor-Toolbar-Divider" />
              <button
                class="InGameEditor-Toolbar-Button"
                id="move-button"
                onClick={() => this._setTransformControlsMode('translate')}
                title="Move (translate) selection (1)"
              >
                {makeIcon({
                  svgIconUrl: this._getSvgIconUrl('InGameEditor-MoveIcon'),
                })}
              </button>
              <button
                class="InGameEditor-Toolbar-Button"
                id="rotate-button"
                onClick={() => this._setTransformControlsMode('rotate')}
                title="Rotate selection (2)"
              >
                {makeIcon({
                  svgIconUrl: this._getSvgIconUrl('InGameEditor-RotateIcon'),
                })}
              </button>
              <button
                class="InGameEditor-Toolbar-Button"
                id="scale-button"
                onClick={() => this._setTransformControlsMode('scale')}
                title="Resize selection (3)"
              >
                {makeIcon({
                  svgIconUrl: this._getSvgIconUrl('InGameEditor-ResizeIcon'),
                })}
              </button>
              <div class="InGameEditor-Toolbar-Divider" />
              <button
                class="InGameEditor-Toolbar-Button"
                id="focus-button"
                onClick={this._focusOnSelection}
                title="Focus on selection (F)"
              >
                {makeIcon({
                  svgIconUrl: this._getSvgIconUrl('InGameEditor-FocusIcon'),
                })}
              </button>
            </div>
          </div>
        );
        this._parent.appendChild(container);

        this._renderedElements = {
          container,
          moveButton: container.querySelector('#move-button')!,
          rotateButton: container.querySelector('#rotate-button')!,
          scaleButton: container.querySelector('#scale-button')!,
          freeCameraButton: container.querySelector('#free-camera-button')!,
          orbitCameraButton: container.querySelector('#orbit-camera-button')!,
        };
      }

      const displayed =
        (cameraSelected || this._hasSelectionControlsShown()) &&
        this._getEditorMode() !== '2d-editor';

      this._renderedElements.container.tabIndex = displayed ? 0 : -1;
      this._renderedElements.container.style.transform = displayed
        ? 'translateY(0)'
        : 'translateY(-50px)';

      this._renderedElements.scaleButton.style.display = cameraSelected ? 'none' : '';
      const requestedMode = this._getTransformControlsMode();
      const transformControlsMode = cameraSelected && requestedMode === 'scale' ? 'translate' : requestedMode;
      this._renderedElements.freeCameraButton.classList.toggle(
        'InGameEditor-Toolbar-Button-Active',
        this._isFreeCamera()
      );
      this._renderedElements.orbitCameraButton.classList.toggle(
        'InGameEditor-Toolbar-Button-Active',
        !this._isFreeCamera()
      );
      this._renderedElements.moveButton.classList.toggle(
        'InGameEditor-Toolbar-Button-Active',
        transformControlsMode === 'translate'
      );
      this._renderedElements.rotateButton.classList.toggle(
        'InGameEditor-Toolbar-Button-Active',
        transformControlsMode === 'rotate'
      );
      this._renderedElements.scaleButton.classList.toggle(
        'InGameEditor-Toolbar-Button-Active',
        transformControlsMode === 'scale'
      );
    }
  }

  /**
   * Show an icon (drawn with the color of texts), a color, or nothing.
   */
  const updateToolbarIcon = (
    element: HTMLElement,
    iconUrl: string | undefined,
    color?: string
  ) => {
    const mask =
      iconUrl && !color ? `url('${iconUrl}') center/contain no-repeat` : '';
    element.className = color
      ? 'InGameEditor-Toolbar-Button-Color'
      : 'InGameEditor-Toolbar-Button-Icon';
    element.style.display = iconUrl || color ? '' : 'none';
    element.style.backgroundColor = color || '';
    element.style.setProperty('-webkit-mask', mask);
    element.style.setProperty('mask', mask);
  };

  /**
   * A toolbar of an extension, below the editor toolbar.
   */
  class ExtensionToolbar {
    private _container: HTMLElement | null = null;
    private _itemElements: Array<HTMLElement> = [];
    private _items: Array<InGameEditorToolbarItem> = [];
    private _itemsLayout = '';
    private _onInteraction: () => void;
    private _onItemError: (error: unknown) => void;

    constructor(
      onInteraction: () => void,
      onItemError: (error: unknown) => void
    ) {
      this._onInteraction = onInteraction;
      this._onItemError = onItemError;
    }

    render(
      parent: HTMLElement,
      items: Array<InGameEditorToolbarItem>,
      toolbarIndex: integer
    ) {
      this._items = items;
      const itemsLayout = items.map((item) => item.type + item.id).join(',');
      let container = this._container;
      if (
        !container ||
        container.parentElement !== parent ||
        itemsLayout !== this._itemsLayout
      ) {
        this.remove();
        this._itemsLayout = itemsLayout;
        container = this._createContainer(items);
        this._container = container;
      }
      if (parent.children[toolbarIndex] !== container) {
        parent.insertBefore(container, parent.children[toolbarIndex] || null);
      }

      items.forEach((item, index) => {
        const element = this._itemElements[index];
        if (item.type === 'button') {
          element.title = item.tooltip;
          element.classList.toggle(
            'InGameEditor-Toolbar-Button-Active',
            !!item.isActive
          );
          updateToolbarIcon(
            element.firstElementChild as HTMLElement,
            item.iconUrl,
            item.color
          );
        } else if (item.type === 'slider') {
          element.title = item.tooltip;
          updateToolbarIcon(
            element.firstElementChild as HTMLElement,
            item.iconUrl
          );
          const slider = element.lastElementChild as HTMLInputElement;
          slider.min = '' + item.min;
          slider.max = '' + item.max;
          if (document.activeElement !== slider) {
            slider.value = '' + item.value;
          }
        } else if (item.type === 'color') {
          const colorInput = element as HTMLInputElement;
          colorInput.title = item.tooltip;
          if (document.activeElement !== colorInput) {
            colorInput.value = item.value;
          }
        }
      });
    }

    private _createContainer(
      items: Array<InGameEditorToolbarItem>
    ): HTMLElement {
      this._itemElements = items.map((item, index) =>
        this._createItemElement(item, index)
      );
      // Items between dividers stay on the same row.
      const groupsAndDividers: Array<HTMLElement> = [];
      let group: HTMLElement | null = null;
      items.forEach((item, index) => {
        const element = this._itemElements[index];
        if (item.type === 'divider') {
          groupsAndDividers.push(element);
          group = null;
          return;
        }
        if (!group) {
          group = document.createElement('div');
          group.className = 'InGameEditor-Toolbar-Group';
          groupsAndDividers.push(group);
        }
        group.appendChild(element);
      });
      return (
        <div class="InGameEditor-Toolbar-Container">
          <div class="InGameEditor-Toolbar-Container-Background" />
          {groupsAndDividers}
        </div>
      );
    }

    private _createItemElement(
      item: InGameEditorToolbarItem,
      index: integer
    ): HTMLElement {
      if (item.type === 'divider') {
        return <div class="InGameEditor-Toolbar-Divider" />;
      }
      if (item.type === 'color') {
        const colorInput = document.createElement('input');
        colorInput.type = 'color';
        colorInput.className = 'InGameEditor-Toolbar-Color';
        colorInput.addEventListener('input', () => {
          this._onInteraction();
          const currentItem = this._items[index];
          if (currentItem.type === 'color') {
            try {
              currentItem.onChange(colorInput.value);
            } catch (error) {
              this._onItemError(error);
            }
          }
        });
        // A focused element would receive the keyboard shortcuts of the editor.
        colorInput.addEventListener('change', () => colorInput.blur());
        return colorInput;
      }
      if (item.type === 'slider') {
        const slider = document.createElement('input');
        slider.type = 'range';
        slider.className = 'InGameEditor-Toolbar-Slider';
        slider.step = 'any';
        slider.addEventListener('input', () => {
          this._onInteraction();
          const currentItem = this._items[index];
          if (currentItem.type === 'slider') {
            try {
              currentItem.onChange(Number(slider.value));
            } catch (error) {
              this._onItemError(error);
            }
          }
        });
        // A focused element would receive the keyboard shortcuts of the editor.
        slider.addEventListener('pointerup', () => slider.blur());
        return (
          <div class="InGameEditor-Toolbar-Slider-Container">
            <span />
            {slider}
          </div>
        );
      }
      const button = (
        <button
          class="InGameEditor-Toolbar-Button"
          onClick={() => {
            this._onInteraction();
            const currentItem = this._items[index];
            if (currentItem.type === 'button') {
              try {
                currentItem.onClick();
              } catch (error) {
                this._onItemError(error);
              }
            }
          }}
        >
          <span />
        </button>
      );
      button.addEventListener('mousedown', (event) => event.preventDefault());
      return button;
    }

    remove() {
      if (this._container) this._container.remove();
      this._container = null;
    }
  }

  class EditorGrid {
    editor: gdjs.InGameEditor;
    gridMesh: PIXI3D.Mesh3D;
    gridGeometry: PIXI3D.Geometry3D;
    gridMaterial: PIXI3D.FlatMaterial;
    isVisible = true;
    normal: 'Z' | 'Y' | 'X' = 'Z';
    position = new (
      typeof PIXI3D !== 'undefined' ? PIXI3D.Vector3 : class {}
    )() as PIXI3D.Vector3;
    divisionsCount = 10;
    editorMode: '3d-editor' | '2d-editor' = '2d-editor';

    rotationSnapDegrees = ROTATION_SNAP_DEGREES;
    scaleSnapPercent = 0;
    isForcefullyHidden = true;
    gridWidth: float = 32;
    gridHeight: float = 32;
    gridDepth: float = 32;
    gridOffsetX: float = 0;
    gridOffsetY: float = 0;
    gridOffsetZ: float = 0;
    gridColor: integer = 0;
    gridAlpha: float = 1;
    isSnappingEnabledByDefault = false;
    gridType: 'rectangular' | 'isometric' = 'rectangular';
    parentContainer3D: PIXI3D.Container3D | null = null;

    constructor(editor: gdjs.InGameEditor) {
      this.editor = editor;
      this.gridGeometry = new PIXI3D.Geometry3D({
        positions: new Float32Array([0, 0, 0, 1, 0, 0]),
        topology: 'line-list',
      });
      this.gridMaterial = new PIXI3D.FlatMaterial({
        baseColor: 0xffffff,
        alpha: 1,
        alphaMode: 'blend',
        fog: false,
        doubleSided: true,
      });
      this.gridMaterial.state.depthMask = false;
      this.gridMesh = new PIXI3D.Mesh3D({
        geometry: this.gridGeometry,
        material: this.gridMaterial,
        castShadow: false,
        receiveShadow: false,
      });
      tagEditorHelper(this.gridMesh);
    }

    setSettings(instancesEditorSettings: InstancesEditorSettings): void {
      this.rotationSnapDegrees = instancesEditorSettings.rotationSnapDegrees ?? ROTATION_SNAP_DEGREES;
      this.scaleSnapPercent = instancesEditorSettings.scaleSnapPercent ?? 0;
      this.isForcefullyHidden = !instancesEditorSettings.grid;
      this.gridWidth = instancesEditorSettings.gridWidth || 32;
      this.gridHeight = instancesEditorSettings.gridHeight || 32;
      this.gridDepth =
        instancesEditorSettings.gridDepth === undefined
          ? 32
          : instancesEditorSettings.gridDepth;
      this.gridOffsetX = instancesEditorSettings.gridOffsetX || 0;
      this.gridOffsetY = instancesEditorSettings.gridOffsetY || 0;
      this.gridOffsetZ = instancesEditorSettings.gridOffsetZ || 0;
      this.gridColor = instancesEditorSettings.gridColor;
      this.gridAlpha = instancesEditorSettings.gridAlpha;
      this.isSnappingEnabledByDefault = instancesEditorSettings.snap;
      this.gridType = instancesEditorSettings.gridType;
      this.divisionsCount = 10;
      this.editorMode = instancesEditorSettings.editorMode || '2d-editor';
      this.rebuildGrid();
    }

    setDivisionsCount(divisionsCount: integer): void {
      // Make sure there is a line at the center.
      divisionsCount = Math.ceil(divisionsCount / 2) * 2;
      if (this.divisionsCount === divisionsCount) {
        return;
      }
      this.divisionsCount = divisionsCount;
      this.rebuildGrid();
    }

    private rebuildGrid(): void {
      const n = Math.max(2, this.divisionsCount);
      const half = n / 2;
      const positions = new Float32Array((n + 1) * 4 * 3);
      let idx = 0;
      for (let i = 0; i <= n; i++) {
        const k = -half + i;
        // Line along X
        positions[idx++] = -half;
        positions[idx++] = 0;
        positions[idx++] = k;
        positions[idx++] = half;
        positions[idx++] = 0;
        positions[idx++] = k;
        // Line along Z
        positions[idx++] = k;
        positions[idx++] = 0;
        positions[idx++] = -half;
        positions[idx++] = k;
        positions[idx++] = 0;
        positions[idx++] = half;
      }
      this.gridMesh.removeFromParent();
      this.gridGeometry.destroy();
      this.gridGeometry = new PIXI3D.Geometry3D({
        positions,
        topology: 'line-list',
      });
      this.gridMaterial.baseColor = this.gridColor;
      this.gridMaterial.alpha = this.gridAlpha;
      this.gridMaterial.state.depthTest = this.editorMode !== '2d-editor';
      this.gridMesh = new PIXI3D.Mesh3D({
        geometry: this.gridGeometry,
        material: this.gridMaterial,
        castShadow: false,
        receiveShadow: false,
      });
      tagEditorHelper(this.gridMesh);
      this.updateVisibility();
      this.updateLocation();
      if (this.parentContainer3D) {
        this.parentContainer3D.addChild(this.gridMesh);
      }
    }

    private updateLocation() {
      const { gridWidth, gridHeight, gridDepth } = this;
      const { x, y, z } = this.position;
      if (this.normal === 'X') {
        gdjs.Pixi3DTools.setNodeRotationZYX(this.gridMesh, 0, 0, Math.PI / 2);
        this.gridMesh.scale.set(gridWidth, 1, gridDepth || 0);
        this.gridMesh.position.set(x, this.getSnappedY(y), this.getSnappedZ(z));
      } else if (this.normal === 'Y') {
        gdjs.Pixi3DTools.setNodeRotationZYX(this.gridMesh, 0, 0, 0);
        this.gridMesh.scale.set(gridHeight, 1, gridDepth || 0);
        this.gridMesh.position.set(this.getSnappedX(x), y, this.getSnappedZ(z));
      } else {
        gdjs.Pixi3DTools.setNodeRotationZYX(this.gridMesh, Math.PI / 2, 0, 0);
        this.gridMesh.scale.set(gridWidth, 1, gridHeight);
        this.gridMesh.position.set(this.getSnappedX(x), this.getSnappedY(y), z);
      }
    }

    detach(): void {
      this.gridMesh.removeFromParent();
      this.parentContainer3D = null;
    }

    setParentContainer3D(container3D: PIXI3D.Container3D): void {
      this.parentContainer3D = container3D;
      if (this.gridMesh.parent !== container3D) {
        container3D.addChild(this.gridMesh);
      }
    }

    setVisible(isVisible: boolean): void {
      this.isVisible = isVisible;
      this.updateVisibility();
    }

    private updateVisibility(): void {
      this.gridMesh.visible = this.isVisible && !this.isForcefullyHidden;
    }

    setNormal(normal: 'X' | 'Y' | 'Z') {
      this.normal = normal;
      this.updateLocation();
    }

    setPosition(x: float, y: float, z: float): void {
      this.position.set(x, y, z);
      this.updateLocation();
    }

    getSnappedX(x: float): float {
      const { gridWidth, gridOffsetX } = this;
      return snap(x, gridWidth, gridOffsetX);
    }

    getSnappedY(y: float): float {
      const { gridHeight, gridOffsetY } = this;
      return snap(y, gridHeight, gridOffsetY);
    }

    getSnappedZ(z: float): float {
      const { gridDepth, gridOffsetZ } = this;
      return snap(z, gridDepth || 0, gridOffsetZ);
    }

    isSnappingEnabled(
      inputManager: gdjs.InputManager,
      considerAltPressed?: boolean
    ): boolean {
      const altPressed =
        considerAltPressed === undefined
          ? isAltPressed(inputManager)
          : considerAltPressed;
      return this.isSnappingEnabledByDefault !== altPressed;
    }

    roundPositionToGrid(
      pos: [number, number],
      noGridSnap: boolean = false
    ): [number, number] {
      const newPos = pos;

      if (
        !this.isForcefullyHidden &&
        this.isSnappingEnabledByDefault &&
        !noGridSnap
      ) {
        this.roundPosition(
          newPos,
          this.gridWidth,
          this.gridHeight,
          this.gridOffsetX,
          this.gridOffsetY,
          this.gridType
        );
      } else {
        // Without a grid, the position is still rounded to the nearest pixel.
        // The size of the instance (or selection of instances) might not be round,
        // so the magnet corner is still relevant.
        newPos[0] = Math.round(newPos[0]);
        newPos[1] = Math.round(newPos[1]);
      }
      return newPos;
    }

    private roundPosition(
      pos: [number, number],
      gridWidth: number,
      gridHeight: number,
      gridOffsetX: number,
      gridOffsetY: number,
      gridType: string
    ): void {
      if (gridType === 'isometric') {
        if (gridWidth <= 0 || gridHeight <= 0) {
          pos[0] = Math.round(pos[0]);
          pos[1] = Math.round(pos[1]);
          return;
        }
        // Why do we need this?
        // Take a 2x2 squares, put a diamond inside each square,
        // there is a 5th diamond in the center
        // So, half cells are needed, but some are not to be used.
        // It makes a pattern in diagonal like this:
        // o-o-o-
        // -o-o-o
        // o-o-o-
        let cellX = Math.round(((pos[0] - gridOffsetX) * 2) / gridWidth);
        let cellY = Math.round(((pos[1] - gridOffsetY) * 2) / gridHeight);

        if ((((cellX + cellY) % 2) + 2) % 2 === 1) {
          // This cell should not be used, find the nearest one
          const deltaX =
            (pos[0] - ((cellX / 2) * gridWidth + gridOffsetX)) / gridWidth;
          const deltaY =
            (pos[1] - ((cellY / 2) * gridHeight + gridOffsetY)) / gridHeight;

          if (Math.abs(deltaX) > Math.abs(deltaY)) {
            if (deltaX > 0) {
              cellX++;
            } else {
              cellX--;
            }
          } else {
            if (deltaY > 0) {
              cellY++;
            } else {
              cellY--;
            }
          }
        }
        // magnet to the half cell
        pos[0] = (cellX / 2) * gridWidth + gridOffsetX;
        pos[1] = (cellY / 2) * gridHeight + gridOffsetY;
      } else {
        if (gridWidth <= 0) {
          pos[0] = Math.round(pos[0]);
        } else {
          pos[0] =
            Math.round((pos[0] - gridOffsetX) / gridWidth) * gridWidth +
            gridOffsetX;
        }

        if (gridHeight <= 0) {
          pos[1] = Math.round(pos[1]);
        } else {
          pos[1] =
            Math.round((pos[1] - gridOffsetY) / gridHeight) * gridHeight +
            gridOffsetY;
        }
      }
    }

    roundPositionForResizing(pos: [number, number]): void {
      if (this.gridType === 'isometric') {
        // There is no point to align on the isometric grid when resizing.
        // Use half cells to give a bit more of freedom than for positioning.
        return this.roundPosition(
          pos,
          this.gridWidth / 2,
          this.gridHeight / 2,
          this.gridOffsetX,
          this.gridOffsetY,
          'rectangular'
        );
      }
      return this.roundPosition(
        pos,
        this.gridWidth,
        this.gridHeight,
        this.gridOffsetX,
        this.gridOffsetY,
        this.gridType
      );
    }
  }

  /** @category In-Game Editor */
  export type EditorCameraState = {
    camera2D: EditorCameraState2D;
    camera3D: EditorCameraState3D;
  };

  type EditorCameraState3D = {
    cameraMode: 'free' | 'orbit' | '2d-camera';
    positionX: float;
    positionY: float;
    positionZ: float;
    rotationAngle: float;
    elevationAngle: float;
    distance: float;
  };

  type EditorCameraState2D = {
    centerX: float;
    centerY: float;
    zoom: float;
  };

  class EditorCamera implements CameraControl {
    editor: gdjs.InGameEditor;
    orbitCameraControl: OrbitCameraControl;
    freeCameraControl: FreeCameraControl;
    cameraControl2D: CameraControl2D;
    private _hasChanged = false;
    private _hadChanged = false;

    constructor(editor: gdjs.InGameEditor) {
      this.editor = editor;
      this.orbitCameraControl = new OrbitCameraControl(this);
      this.freeCameraControl = new FreeCameraControl(this);
      this.cameraControl2D = new CameraControl2D(this);
      this.orbitCameraControl.setEnabled(false);
    }

    getRotationAngle(): number {
      return this.getActiveCamera().getRotationAngle();
    }

    getElevationAngle(): number {
      return this.getActiveCamera().getElevationAngle();
    }

    isFreeCamera(): boolean {
      return this.freeCameraControl.isEnabled();
    }

    private getActiveCamera() {
      return this.editor.getEditorMode() === '3d-editor'
        ? this.isFreeCamera()
          ? this.freeCameraControl
          : this.orbitCameraControl
        : this.cameraControl2D;
    }

    centerViewOnObject(object: gdjs.RuntimeObject): void {
      if (this.editor.getEditorMode() === '3d-editor') {
        this.switchToOrbitAroundPosition(
          object.getCenterXInScene(),
          object.getCenterYInScene(),
          is3D(object) ? object.getUnrotatedAABBMinZ() : 0
        );
      } else {
        const aabb: AABB3D = { min: [0, 0, 0], max: [0, 0, 0] };
        getInstanceAABB(object, aabb);
        this.cameraControl2D.cameraCenterX = (aabb.min[0] + aabb.max[0]) / 2;
        this.cameraControl2D.cameraCenterY = (aabb.min[1] + aabb.max[1]) / 2;
      }
      this.onHasCameraChanged();
    }

    switchToOrbitAroundPosition(
      targetX: float,
      targetY: float,
      targetZ: float
    ): void {
      this.orbitCameraControl.target.x = targetX;
      this.orbitCameraControl.target.y = targetY;
      this.orbitCameraControl.target.z = targetZ;
      if (this.freeCameraControl.isEnabled()) {
        this.orbitCameraControl.rotationAngle =
          this.freeCameraControl.rotationAngle;
        this.orbitCameraControl.elevationAngle =
          this.freeCameraControl.elevationAngle;
      }
      this.orbitCameraControl.setEnabled(true);
      this.freeCameraControl.setEnabled(false);
      this.onHasCameraChanged();
    }

    switchToOrbitAroundZ0(maxDistance: number): void {
      if (this.freeCameraControl.isEnabled()) {
        // Match orientation and orbit from the current free camera position.
        this.orbitCameraControl.rotationAngle =
          this.freeCameraControl.rotationAngle;
        this.orbitCameraControl.elevationAngle =
          this.freeCameraControl.elevationAngle;
        this.orbitCameraControl.orbitFromPositionAroundZ0(
          this.freeCameraControl.position.x,
          this.freeCameraControl.position.y,
          this.freeCameraControl.position.z,
          maxDistance
        );
      }

      this.orbitCameraControl.setEnabled(true);
      this.freeCameraControl.setEnabled(false);
      this.onHasCameraChanged();
    }

    switchToFreeCamera(): void {
      this.orbitCameraControl.setEnabled(false);
      this.freeCameraControl.setEnabled(true);

      this.freeCameraControl.position.x = this.orbitCameraControl.getCameraX();
      this.freeCameraControl.position.y = this.orbitCameraControl.getCameraY();
      this.freeCameraControl.position.z = this.orbitCameraControl.getCameraZ();
      this.freeCameraControl.rotationAngle =
        this.orbitCameraControl.rotationAngle;
      this.freeCameraControl.elevationAngle =
        this.orbitCameraControl.elevationAngle;
      this.onHasCameraChanged();
    }

    resetRotationToTopDown(): void {
      this.orbitCameraControl.resetRotationToTopDown();
      this.freeCameraControl.resetRotationToTopDown();
      this.onHasCameraChanged();
    }

    /**
     * Move the camera, keeping its orientation, so that the AABB of the objects
     * fits in the given area of the screen (e.g. the space between the editor panels).
     *
     * @param objects The objects to frame.
     * @param screenArea The area where to frame the objects, in ratios of the screen size.
     * @param margin The ratio of the screen area size kept empty on each side.
     */
    frameObjectsInScreenArea(
      objects: Array<RuntimeObject>,
      screenArea: ScreenArea,
      margin: float
    ): void {
      if (objects.length === 0) return;
      let minX = Number.MAX_VALUE;
      let minY = Number.MAX_VALUE;
      let minZ = Number.MAX_VALUE;
      let maxX = -Number.MAX_VALUE;
      let maxY = -Number.MAX_VALUE;
      let maxZ = -Number.MAX_VALUE;
      for (const object of objects) {
        const aabb = object.getAABB();
        minX = Math.min(minX, aabb.min[0]);
        minY = Math.min(minY, aabb.min[1]);
        minZ = Math.min(minZ, is3D(object) ? object.getUnrotatedAABBMinZ() : 0);
        maxX = Math.max(maxX, aabb.max[0]);
        maxY = Math.max(maxY, aabb.max[1]);
        maxZ = Math.max(maxZ, is3D(object) ? object.getUnrotatedAABBMaxZ() : 0);
      }
      const centerX = (minX + maxX) / 2;
      const centerY = (minY + maxY) / 2;
      const centerZ = (minZ + maxZ) / 2;

      // Keep the orientation of the camera that is currently used.
      const activeCamera = this.getActiveCamera();
      const yaw = gdjs.toRad(activeCamera.getRotationAngle() + 90);
      const elevation = gdjs.toRad(activeCamera.getElevationAngle());
      const forward: Point3D = [
        -Math.cos(yaw) * Math.cos(elevation),
        -Math.sin(yaw) * Math.cos(elevation),
        -Math.sin(elevation),
      ];
      const right: Point3D = [Math.sin(yaw), -Math.cos(yaw), 0];
      // up = forward x right
      const up: Point3D = [
        forward[1] * right[2] - forward[2] * right[1],
        forward[2] * right[0] - forward[0] * right[2],
        forward[0] * right[1] - forward[1] * right[0],
      ];

      // Express the AABB corners in the camera basis, relatively to the AABB center.
      const cornersRight: Array<float> = [];
      const cornersUp: Array<float> = [];
      const cornersDepth: Array<float> = [];
      for (const cornerX of [minX, maxX]) {
        for (const cornerY of [minY, maxY]) {
          for (const cornerZ of [minZ, maxZ]) {
            const deltaX = cornerX - centerX;
            const deltaY = cornerY - centerY;
            const deltaZ = cornerZ - centerZ;
            cornersRight.push(
              deltaX * right[0] + deltaY * right[1] + deltaZ * right[2]
            );
            cornersUp.push(deltaX * up[0] + deltaY * up[1] + deltaZ * up[2]);
            cornersDepth.push(
              deltaX * forward[0] + deltaY * forward[1] + deltaZ * forward[2]
            );
          }
        }
      }

      // The screen area in normalized device coordinates (y going up), with the margin.
      const areaWidth = screenArea.maxX - screenArea.minX;
      const areaHeight = screenArea.maxY - screenArea.minY;
      if (areaWidth <= 0 || areaHeight <= 0) return;
      const ndcLeft = 2 * (screenArea.minX + margin * areaWidth) - 1;
      const ndcRight = 2 * (screenArea.maxX - margin * areaWidth) - 1;
      const ndcTop = 1 - 2 * (screenArea.minY + margin * areaHeight);
      const ndcBottom = 1 - 2 * (screenArea.maxY - margin * areaHeight);

      const runtimeGame = this.editor.getRuntimeGame();
      const aspectRatio =
        runtimeGame.getGameResolutionWidth() /
        runtimeGame.getGameResolutionHeight();
      const tanHalfVerticalFov = Math.tan(0.5 * gdjs.toRad(editorCameraFov));
      const tanHalfHorizontalFov = tanHalfVerticalFov * aspectRatio;

      // For a camera distance, the range of camera offsets (along one screen axis)
      // that keeps every corner inside [ndcMin, ndcMax], or null if there is none.
      const getOffsetRange = (
        distance: float,
        cornerOffsets: Array<float>,
        tanHalfFov: float,
        ndcMin: float,
        ndcMax: float
      ): [float, float] | null => {
        let offsetMin = -Number.MAX_VALUE;
        let offsetMax = Number.MAX_VALUE;
        for (let index = 0; index < cornerOffsets.length; index++) {
          const halfExtent = (distance + cornersDepth[index]) * tanHalfFov;
          offsetMin = Math.max(
            offsetMin,
            cornerOffsets[index] - ndcMax * halfExtent
          );
          offsetMax = Math.min(
            offsetMax,
            cornerOffsets[index] - ndcMin * halfExtent
          );
        }
        return offsetMin <= offsetMax ? [offsetMin, offsetMax] : null;
      };
      const getOffsetRanges = (distance: float) => {
        const rightRange = getOffsetRange(
          distance,
          cornersRight,
          tanHalfHorizontalFov,
          ndcLeft,
          ndcRight
        );
        const upRange = getOffsetRange(
          distance,
          cornersUp,
          tanHalfVerticalFov,
          ndcBottom,
          ndcTop
        );
        return rightRange && upRange ? { rightRange, upRange } : null;
      };

      // Find the smallest distance for which the corners fit (the fitting is monotonic).
      const minimumDistance = 10;
      let nearDistance = Math.max(
        minimumDistance,
        -Math.min(...cornersDepth) + minimumDistance
      );
      let farDistance = nearDistance;
      while (!getOffsetRanges(farDistance) && farDistance < 1e9) {
        nearDistance = farDistance;
        farDistance *= 2;
      }
      for (let iteration = 0; iteration < 40; iteration++) {
        const middleDistance = (nearDistance + farDistance) / 2;
        if (getOffsetRanges(middleDistance)) {
          farDistance = middleDistance;
        } else {
          nearDistance = middleDistance;
        }
      }
      const offsetRanges = getOffsetRanges(farDistance);
      if (!offsetRanges) return;
      const rightOffset =
        (offsetRanges.rightRange[0] + offsetRanges.rightRange[1]) / 2;
      const upOffset = (offsetRanges.upRange[0] + offsetRanges.upRange[1]) / 2;

      this.switchToOrbitAroundPosition(
        centerX + rightOffset * right[0] + upOffset * up[0],
        centerY + rightOffset * right[1] + upOffset * up[1],
        centerZ + rightOffset * right[2] + upOffset * up[2]
      );
      this.orbitCameraControl.distance = farDistance;
      this.onHasCameraChanged();
    }

    step(): void {
      this._handlePointerLock();

      const runtimeGame = this.editor.getRuntimeGame();
      const inputManager = runtimeGame.getInputManager();

      const touchIds = getCurrentTouchIdentifiers(inputManager);
      const touchCount = touchIds.length;

      // Always allow to use Space+click to switch to free camera and pan.
      // Display a grab cursor to indicate that.
      this.editor.setCursorIcon('');
      if (isSpacePressed(inputManager)) {
        this.editor.setCursorIcon('grab');

        // Switch to pan if space + left click is used.
        if (inputManager.isMouseButtonPressed(0) && !this.isFreeCamera()) {
          this.switchToFreeCamera();
        }
      }
      // Also switch to pan if shift + wheel click is used.
      if (
        isShiftPressed(inputManager) &&
        inputManager.isMouseButtonPressed(2) &&
        !this.isFreeCamera()
      ) {
        this.switchToFreeCamera();
      }
      // Shift to orbit if just mouse wheel click is used
      if (
        !isShiftPressed(inputManager) &&
        inputManager.isMouseButtonPressed(2) &&
        this.isFreeCamera()
      ) {
        const maxDistance = 4000; // Large enough to orbit quickly on most parts of a level.
        this.switchToOrbitAroundZ0(maxDistance);
      }
      // With touches, 2 touches will always pan/zoom the camera with the free camera.
      if (touchCount === 2 && !this.isFreeCamera()) {
        this.switchToFreeCamera();
      }
      // With touches, 3 touches will orbit around the point "in front of the camera".
      if (
        (touchCount === 3 ||
          this.editor
            .getShortcuts()
            .isPressed(inputManager, 'IN_GAME_EDITOR_ORBIT_CAMERA')) &&
        this.isFreeCamera()
      ) {
        const maxDistance = 4000; // Large enough to orbit quickly on most parts of a level.
        this.switchToOrbitAroundZ0(maxDistance);
      }

      if (this.editor.getEditorMode() === '3d-editor') {
        this.orbitCameraControl.step();
        this.freeCameraControl.step();
      } else {
        this.cameraControl2D.step();
      }

      if (this._hadChanged && !this._hasChanged) {
        this._sendCameraState();
      }
      this._hadChanged = this._hasChanged;
      this._hasChanged = false;
    }

    private _handlePointerLock() {
      const runtimeGame = this.editor.getRuntimeGame();
      const renderer = runtimeGame.getRenderer();

      if (this.editor.getEditorMode() === '2d-editor') {
        if (renderer.isPointerLocked()) {
          renderer.exitPointerLock('in-game-editor');
        }
        return;
      }
      const inputManager = runtimeGame.getInputManager();
      const isRightButtonPressed = inputManager.isMouseButtonPressed(1);
      const isMiddleButtonPressed = inputManager.isMouseButtonPressed(2);

      // Request pointer lock when right or middle button is pressed,
      // but only after the delay to ensure it's not a click.
      if (
        (isRightButtonPressed &&
          Date.now() - this.editor._pressedRightButtonTime >
            pressAndReleaseForClickDuration) ||
        (isMiddleButtonPressed &&
          Date.now() - this.editor._pressedMiddleButtonTime >
            pressAndReleaseForClickDuration)
      ) {
        renderer.requestPointerLock('in-game-editor');
      }

      // Exit pointer lock as soon as we can.
      if (!isRightButtonPressed && !isMiddleButtonPressed) {
        if (renderer.isPointerLocked()) {
          renderer.exitPointerLock('in-game-editor');
        }
      }
    }

    onHasCameraChanged() {
      this._hasChanged = true;
    }

    updateCamera(currentScene: RuntimeScene, layer: RuntimeLayer): void {
      this.getActiveCamera().updateCamera(currentScene, layer);
    }

    zoomBy(zoomInFactor: float): void {
      this.getActiveCamera().zoomBy(zoomInFactor);
      this.onHasCameraChanged();
    }

    setTopDownAndZoom(zoom: float, shouldApplyToAllEditorMode = false): void {
      if (
        this.editor.getEditorMode() === '3d-editor' ||
        shouldApplyToAllEditorMode
      ) {
        const distance = this._getCameraZFromZoom(zoom);
        this.switchToOrbitAroundPosition(
          this.getAnchorX(),
          this.getAnchorY(),
          0
        );
        this.resetRotationToTopDown();
        this.orbitCameraControl.distance = distance;
      }
      if (
        this.editor.getEditorMode() === '2d-editor' ||
        shouldApplyToAllEditorMode
      ) {
        this.cameraControl2D.cameraZoom = zoom;
      }
      this.onHasCameraChanged();
    }

    setTopDownAndCenter(
      x: float,
      y: float,
      z: float,
      shouldApplyToAllEditorMode = false
    ): void {
      if (
        this.editor.getEditorMode() === '3d-editor' ||
        shouldApplyToAllEditorMode
      ) {
        this.switchToOrbitAroundPosition(x, y, z);
        this.resetRotationToTopDown();
      }
      if (
        this.editor.getEditorMode() === '2d-editor' ||
        shouldApplyToAllEditorMode
      ) {
        this.cameraControl2D.cameraCenterX = x;
        this.cameraControl2D.cameraCenterY = y;
      }
    }

    getAnchorX(): float {
      return this.getActiveCamera().getAnchorX();
    }
    getAnchorY(): float {
      return this.getActiveCamera().getAnchorY();
    }
    getAnchorZ(): float {
      return this.getActiveCamera().getAnchorZ();
    }

    zoomToInitialPosition(visibleScreenArea: {
      minX: number;
      minY: number;
      maxX: number;
      maxY: number;
    }) {
      const runtimeGame = this.editor.getRuntimeGame();
      this.zoomToFitArea(
        {
          minX: 0,
          minY: 0,
          minZ: 0,
          maxX: runtimeGame.getOriginalWidth(),
          maxY: runtimeGame.getOriginalHeight(),
          maxZ: 0,
        },
        visibleScreenArea,
        0.1
      );
    }

    zoomToFitObjects(
      objects: Array<RuntimeObject>,
      visibleScreenArea: {
        minX: number;
        minY: number;
        maxX: number;
        maxY: number;
      },
      margin: float
    ) {
      if (objects.length === 0) {
        const runtimeGame = this.editor.getRuntimeGame();
        this.zoomToFitArea(
          {
            minX: 0,
            minY: 0,
            minZ: 0,
            maxX: runtimeGame.getOriginalWidth(),
            maxY: runtimeGame.getOriginalHeight(),
            maxZ: 0,
          },
          visibleScreenArea,
          0.1
        );
      }
      let minX = Number.MAX_VALUE;
      let minY = Number.MAX_VALUE;
      let minZ = Number.MAX_VALUE;
      let maxX = Number.MIN_VALUE;
      let maxY = Number.MIN_VALUE;
      let maxZ = Number.MIN_VALUE;
      for (const object of objects) {
        const aabb = object.getAABB();
        minX = Math.min(minX, aabb.min[0]);
        minY = Math.min(minY, aabb.min[1]);
        minZ = Math.min(minZ, is3D(object) ? object.getUnrotatedAABBMinZ() : 0);
        maxX = Math.max(maxX, aabb.max[0]);
        maxY = Math.max(maxY, aabb.max[1]);
        maxZ = Math.max(maxZ, is3D(object) ? object.getUnrotatedAABBMaxZ() : 0);
      }
      this.zoomToFitArea(
        {
          minX,
          minY,
          minZ,
          maxX,
          maxY,
          maxZ,
        },
        visibleScreenArea,
        margin
      );
    }

    zoomToFitArea(
      sceneArea: {
        minX: number;
        minY: number;
        minZ: number;
        maxX: number;
        maxY: number;
        maxZ: number;
      },
      visibleScreenArea: {
        minX: number;
        minY: number;
        maxX: number;
        maxY: number;
      },
      margin: float,
      shouldApplyToAllEditorMode = false
    ) {
      const sceneAreaWidth = sceneArea.maxX - sceneArea.minX;
      const sceneAreaHeight = sceneArea.maxY - sceneArea.minY;

      const runtimeGame = this.editor.getRuntimeGame();
      const renderedWidth = runtimeGame.getGameResolutionWidth();
      const renderedHeight = runtimeGame.getGameResolutionHeight();
      const editorWidth =
        (visibleScreenArea.maxX - visibleScreenArea.minX) * renderedWidth;
      const editorHeight =
        (visibleScreenArea.maxY - visibleScreenArea.minY) * renderedHeight;
      const isContentWider =
        editorWidth * sceneAreaHeight < sceneAreaWidth * editorHeight;
      const zoom =
        (1 - 2 * margin) *
        (isContentWider
          ? editorWidth / sceneAreaWidth
          : editorHeight / sceneAreaHeight);

      const sceneAreaCenterX = (sceneArea.maxX + sceneArea.minX) / 2;
      const sceneAreaCenterY = (sceneArea.maxY + sceneArea.minY) / 2;

      this.setTopDownAndCenter(
        sceneAreaCenterX,
        sceneAreaCenterY,
        sceneArea.minZ,
        shouldApplyToAllEditorMode
      );
      this.setTopDownAndZoom(zoom, shouldApplyToAllEditorMode);
      this.onHasCameraChanged();
    }

    /**
     * Get the camera center Z position.
     *
     * @param zoom The camera zoom.
     * @return The z position of the camera
     */
    _getCameraZFromZoom = (zoom: float): float => {
      const runtimeGame = this.editor.getRuntimeGame();
      // Set the camera so that it displays the whole PixiJS plane, as if it was a 2D rendering.
      // The Z position is computed by taking the half height of the displayed rendering,
      // and using the angle of the triangle defined by the field of view to compute the length
      // of the triangle defining the distance between the camera and the rendering plane.
      return (
        (0.5 * runtimeGame.getGameResolutionHeight()) /
        zoom /
        Math.tan(0.5 * gdjs.toRad(editorCameraFov))
      );
    };

    getCameraState(): EditorCameraState {
      return {
        camera3D: (this.isFreeCamera()
          ? this.freeCameraControl
          : this.orbitCameraControl
        )._getCameraState(),
        camera2D: this.cameraControl2D._getCameraState(),
      };
    }

    restoreCameraState(cameraState: EditorCameraState) {
      this.cameraControl2D._restoreCameraState(cameraState.camera2D);
      if (cameraState.camera3D.cameraMode === 'free') {
        this.orbitCameraControl.setEnabled(false);
        this.freeCameraControl.setEnabled(true);
        this.freeCameraControl._restoreCameraState(cameraState.camera3D);
      } else {
        this.freeCameraControl.setEnabled(false);
        this.orbitCameraControl.setEnabled(true);
        this.orbitCameraControl._restoreCameraState(cameraState.camera3D);
      }
      this.onHasCameraChanged();
    }

    private _sendCameraState() {
      const runtimeGame = this.editor.getRuntimeGame();
      const debuggerClient = runtimeGame._debuggerClient;
      if (!debuggerClient) return;
      debuggerClient.sendCameraState(this.getCameraState());
    }
  }

  interface CameraControl {
    step(): void;
    updateCamera(currentScene: RuntimeScene, layer: RuntimeLayer): void;
    zoomBy(zoomInFactor: float): void;
    resetRotationToTopDown(): void;
    getAnchorX(): float;
    getAnchorY(): float;
    getAnchorZ(): float;
    getRotationAngle(): float;
    getElevationAngle(): float;
  }

  class OrbitCameraControl implements CameraControl {
    private _editorCamera: EditorCamera;
    target: PIXI3D.Vector3 = new (
      typeof PIXI3D !== 'undefined' ? PIXI3D.Vector3 : class {}
    )() as PIXI3D.Vector3;
    rotationAngle: float = 0;
    elevationAngle: float = 90;
    distance: float = 800;
    private _isEnabled: boolean = true;

    private _lastCursorX: float = 0;
    private _lastCursorY: float = 0;
    private _wasMouseRightButtonPressed = false;
    private _wasMouseMiddleButtonPressed = false;

    private _gestureActiveTouchIds: Array<integer> = [];
    private _gestureLastCentroidX: float = 0;
    private _gestureLastCentroidY: float = 0;

    constructor(editorCamera: EditorCamera) {
      this._editorCamera = editorCamera;
    }

    getRotationAngle(): number {
      return this.rotationAngle;
    }

    getElevationAngle(): number {
      return this.elevationAngle;
    }

    isEnabled(): boolean {
      return this._isEnabled;
    }

    setEnabled(isEnabled: boolean): void {
      this._isEnabled = isEnabled;
      this._editorCamera.onHasCameraChanged();
    }

    step(): void {
      const runtimeGame = this._editorCamera.editor.getRuntimeGame();
      const inputManager = runtimeGame.getInputManager();
      const renderer = runtimeGame.getRenderer();
      const isRightButtonPressed = inputManager.isMouseButtonPressed(1);
      const isMiddleButtonPressed = inputManager.isMouseButtonPressed(2);

      if (this._isEnabled) {
        // Right click: rotate the camera.
        // Middle click: also rotate the camera.
        if (
          (isRightButtonPressed &&
            // The camera should not move the 1st frame
            this._wasMouseRightButtonPressed) ||
          (isMiddleButtonPressed &&
            // The camera should not move the 1st frame
            this._wasMouseMiddleButtonPressed)
        ) {
          // Use movement deltas when pointer is locked, otherwise use cursor position delta
          const xDelta = renderer.isPointerLocked()
            ? inputManager.getMouseMovementX()
            : inputManager.getCursorX() - this._lastCursorX;
          const yDelta = renderer.isPointerLocked()
            ? inputManager.getMouseMovementY()
            : inputManager.getCursorY() - this._lastCursorY;

          const rotationSpeed = 0.2;
          this.rotationAngle += xDelta * rotationSpeed;
          this.elevationAngle += yDelta * rotationSpeed;
          this._editorCamera.onHasCameraChanged();
        }

        // Mouse wheel: movement on the plane or forward/backward movement.
        const wheelDeltaY = inputManager.getMouseWheelDelta();
        if (wheelDeltaY !== 0 && shouldZoom(inputManager)) {
          this.distance = Math.max(
            10,
            this.distance * Math.pow(2, -wheelDeltaY / 512)
          );
          this._editorCamera.onHasCameraChanged();
        }

        // Movement with keyboard: zoom in/out.
        if (isControlOrCmdPressed(inputManager)) {
          if (inputManager.wasKeyJustPressed(EQUAL_KEY)) {
            this.zoomBy(zoomInFactor);
          } else if (inputManager.wasKeyJustPressed(MINUS_KEY)) {
            this.zoomBy(zoomOutFactor);
          }
        }

        // Touch gestures
        const touchIds = getCurrentTouchIdentifiers(inputManager);
        const touchCount = touchIds.length;

        if (touchCount === 0) {
          this._gestureActiveTouchIds = [];
        } else if (!areSameTouchesSet(this._gestureActiveTouchIds, touchIds)) {
          // Start or reinitialize gesture tracking
          this._gestureActiveTouchIds = touchIds.slice();
          if (touchCount === 3) {
            const centroid3 = getTouchesCentroid(inputManager);
            this._gestureLastCentroidX = centroid3.x;
            this._gestureLastCentroidY = centroid3.y;
          }
        } else {
          // Process ongoing gesture
          if (touchCount === 3) {
            // Three-finger rotation:
            // - adjust elevation angle from vertical movement of centroid
            // - adjust rotation angle from horizontal movement of centroid
            const centroid3 = getTouchesCentroid(inputManager);
            const dx3 = centroid3.x - this._gestureLastCentroidX;
            const dy3 = centroid3.y - this._gestureLastCentroidY;
            if (dx3 !== 0) {
              const tiltSpeed = 0.2;
              this.rotationAngle += dx3 * tiltSpeed;
              this._editorCamera.onHasCameraChanged();
            }
            if (dy3 !== 0) {
              const tiltSpeed = 0.2;
              this.elevationAngle += dy3 * tiltSpeed;
              if (this.elevationAngle < -45) this.elevationAngle = -45;
              if (this.elevationAngle > 175) this.elevationAngle = 175;
              this._editorCamera.onHasCameraChanged();
            }
            this._gestureLastCentroidX = centroid3.x;
            this._gestureLastCentroidY = centroid3.y;
          }
        }
      } else {
        // Reset gesture tracking when camera control is disabled.
        this._gestureActiveTouchIds = [];
      }

      this._wasMouseRightButtonPressed = isRightButtonPressed;
      this._wasMouseMiddleButtonPressed = isMiddleButtonPressed;
      this._lastCursorX = inputManager.getCursorX();
      this._lastCursorY = inputManager.getCursorY();
    }

    getAnchorX(): float {
      return this.target.x;
    }

    getAnchorY(): float {
      return this.target.y;
    }

    getAnchorZ(): float {
      return this.target.z;
    }

    private _getCameraForwardVector(): Point3D {
      // Camera forward (from camera toward where it looks), unit length.
      const cosYaw = Math.cos(gdjs.toRad(this.rotationAngle + 90));
      const sinYaw = Math.sin(gdjs.toRad(this.rotationAngle + 90));
      const cosEl = Math.cos(gdjs.toRad(this.elevationAngle));
      const sinEl = Math.sin(gdjs.toRad(this.elevationAngle));

      const fwdX = -cosYaw * cosEl;
      const fwdY = -sinYaw * cosEl;
      const fwdZ = -sinEl;

      return [fwdX, fwdY, fwdZ];
    }

    getCameraX(): float {
      const [fwdX, ,] = this._getCameraForwardVector();
      return this.target.x - this.distance * fwdX;
    }

    getCameraY(): float {
      const [, fwdY] = this._getCameraForwardVector();
      return this.target.y - this.distance * fwdY;
    }

    getCameraZ(): float {
      const [, , fwdZ] = this._getCameraForwardVector();
      return this.target.z - this.distance * fwdZ;
    }

    orbitFromPositionAroundZ0(
      x: float,
      y: float,
      z: float,
      targetMaxDistance: float
    ): void {
      const [fwdX, fwdY, fwdZ] = this._getCameraForwardVector();

      // Intersect ray P(t) = camera position + t * forward with plane z = 0:
      // z + t*fwdZ = 0 => t = -z / fwdZ
      let tPlane: number | null = null;
      if (Math.abs(fwdZ) > 1e-6) {
        const t = -z / fwdZ;
        // Only keep intersections "in front" of the camera
        if (t > 0) tPlane = t;
      }

      // Choose distance along the ray:
      // - If there is a valid intersection within targetMaxDistance, use it
      // - Otherwise, clamp to targetMaxDistance
      const distance =
        tPlane !== null && tPlane <= targetMaxDistance
          ? tPlane
          : targetMaxDistance;

      // Target point = point ahead of camera along forward by distance
      this.target.x = x + fwdX * distance;
      this.target.y = y + fwdY * distance;
      this.target.z = z + fwdZ * distance;

      // Distance so that orbit camera stays exactly at the specified position
      this.distance = distance;
    }

    updateCamera(currentScene: RuntimeScene, layer: RuntimeLayer): void {
      const layerName = layer.getName();
      layer.setCameraX(this.getCameraX());
      layer.setCameraY(this.getCameraY());
      setCameraZ(currentScene, this.getCameraZ(), layerName, 0);
      setCameraRotationX(currentScene, 90 - this.elevationAngle, layerName, 0);
      setCameraRotationY(currentScene, 0, layerName, 0);
      layer.setCameraRotation(this.rotationAngle);
    }

    zoomBy(zoomFactor: float): void {
      // The distance is proportional to the inverse of the zoom.
      this.distance /= zoomFactor;
      this._editorCamera.onHasCameraChanged();
    }

    resetRotationToTopDown(): void {
      this.rotationAngle = 0;
      this.elevationAngle = 90;
      this._editorCamera.onHasCameraChanged();
    }

    _getCameraState(): EditorCameraState3D {
      return {
        cameraMode: 'orbit',
        positionX: this.target.x,
        positionY: this.target.y,
        positionZ: this.target.z,
        rotationAngle: this.rotationAngle,
        elevationAngle: this.elevationAngle,
        distance: this.distance,
      };
    }

    _restoreCameraState(cameraState: EditorCameraState3D): void {
      if (cameraState.cameraMode !== 'orbit') {
        return;
      }
      this.target.x = cameraState.positionX;
      this.target.y = cameraState.positionY;
      this.target.z = cameraState.positionZ;
      this.rotationAngle = cameraState.rotationAngle;
      this.elevationAngle = cameraState.elevationAngle;
      this.distance = cameraState.distance;
      this._editorCamera.onHasCameraChanged();
    }
  }

  class FreeCameraControl implements CameraControl {
    private _editorCamera: EditorCamera;
    position: PIXI3D.Vector3 = new (
      typeof PIXI3D !== 'undefined' ? PIXI3D.Vector3 : class {}
    )() as PIXI3D.Vector3;
    rotationAngle: float = 0;
    elevationAngle: float = 30;
    private _isEnabled: boolean = true;
    private _rotationMatrix: PIXI3D.Matrix4 = new (
      typeof PIXI3D !== 'undefined' ? PIXI3D.Matrix4 : class {}
    )() as PIXI3D.Matrix4;

    private _lastCursorX: float = 0;
    private _lastCursorY: float = 0;
    private _wasMouseRightButtonPressed = false;

    // Touch gesture state
    private _gestureActiveTouchIds: Array<integer> = [];
    private _gestureLastCentroidX: float = 0;
    private _gestureLastCentroidY: float = 0;
    private _gestureLastDistance: float = 0;

    constructor(editorCamera: EditorCamera) {
      this._editorCamera = editorCamera;
    }

    getRotationAngle(): number {
      return this.rotationAngle;
    }

    getElevationAngle(): number {
      return this.elevationAngle;
    }

    isEnabled(): boolean {
      return this._isEnabled;
    }

    setEnabled(isEnabled: boolean): void {
      this._isEnabled = isEnabled;
      this._editorCamera.onHasCameraChanged();
    }

    step(): void {
      const runtimeGame = this._editorCamera.editor.getRuntimeGame();
      const inputManager = runtimeGame.getInputManager();
      const renderer = runtimeGame.getRenderer();
      const isRightButtonPressed = inputManager.isMouseButtonPressed(1);
      if (this._isEnabled) {
        const { right, up, forward } = this.getCameraVectors();

        const moveCameraByVector = (vector: PIXI3D.Vector3, scale: number) => {
          this.position.x += vector.x * scale;
          this.position.y += vector.y * scale;
          this.position.z += vector.z * scale;
          this._editorCamera.onHasCameraChanged();
        };

        // Mouse wheel: movement on the plane or forward/backward movement.
        const wheelDeltaY = inputManager.getMouseWheelDelta();
        const wheelDeltaX = inputManager.getMouseWheelDeltaX();
        if (wheelDeltaY !== 0 && shouldZoom(inputManager)) {
          moveCameraByVector(forward, wheelDeltaY);
        } else if (
          wheelDeltaY !== 0 &&
          shouldScrollHorizontally(inputManager)
        ) {
          moveCameraByVector(right, wheelDeltaY / 5);
        } else if (wheelDeltaX !== 0 || wheelDeltaY !== 0) {
          moveCameraByVector(up, wheelDeltaY / 5);
          moveCameraByVector(right, wheelDeltaX / 5);
        }

        // Touch gestures
        const touchIds = getCurrentTouchIdentifiers(inputManager);
        const touchCount = touchIds.length;

        if (touchCount === 0) {
          this._gestureActiveTouchIds = [];
        } else if (!areSameTouchesSet(this._gestureActiveTouchIds, touchIds)) {
          // Start or reinitialize gesture tracking
          this._gestureActiveTouchIds = touchIds.slice();
          if (touchCount === 2) {
            const centroid = getTouchesCentroid(inputManager);
            this._gestureLastCentroidX = centroid.x;
            this._gestureLastCentroidY = centroid.y;
            this._gestureLastDistance = getTouchesDistance(inputManager);
          }
        } else {
          // Process ongoing gesture
          if (touchCount === 2) {
            // Pan: move on the camera plane by centroid delta
            const centroid = getTouchesCentroid(inputManager);
            const dx = (centroid.x - this._gestureLastCentroidX) * 5;
            const dy = (centroid.y - this._gestureLastCentroidY) * 5;
            if (dx !== 0 || dy !== 0) {
              moveCameraByVector(up, dy);
              moveCameraByVector(right, -dx);
              this._gestureLastCentroidX = centroid.x;
              this._gestureLastCentroidY = centroid.y;
            }

            // Pinch: zoom forward/backward based on distance delta
            const dist = getTouchesDistance(inputManager);
            const pinchDelta = (dist - this._gestureLastDistance) * 10;
            if (pinchDelta !== 0) {
              moveCameraByVector(forward, pinchDelta);
              this._gestureLastDistance = dist;
            }
          }
        }

        // Movement with the keyboard:
        // Either arrow keys (move in the camera plane) or the customizable
        // shortcuts (by default WASD for a "FPS move" + Q/E for up/down).
        // Shift makes the camera move faster.
        const moveSpeed = isShiftPressed(inputManager) ? 48 : 6;

        if (
          !isControlOrCmdPressed(inputManager) &&
          !isAltPressed(inputManager)
        ) {
          if (inputManager.isKeyPressed(LEFT_KEY)) {
            moveCameraByVector(right, -moveSpeed);
          }
          if (inputManager.isKeyPressed(RIGHT_KEY)) {
            moveCameraByVector(right, moveSpeed);
          }
          if (inputManager.isKeyPressed(UP_KEY)) {
            moveCameraByVector(up, moveSpeed);
          }
          if (inputManager.isKeyPressed(DOWN_KEY)) {
            moveCameraByVector(up, -moveSpeed);
          }
        }

        const shortcuts = this._editorCamera.editor.getShortcuts();
        const isMoveCameraShortcutPressed = (commandName: string) =>
          shortcuts.isPressed(inputManager, commandName, true);
        // Forward/back
        if (isMoveCameraShortcutPressed('IN_GAME_EDITOR_MOVE_CAMERA_FORWARD')) {
          moveCameraByVector(forward, moveSpeed);
        }
        if (
          isMoveCameraShortcutPressed('IN_GAME_EDITOR_MOVE_CAMERA_BACKWARD')
        ) {
          moveCameraByVector(forward, -moveSpeed);
        }

        // Left/right (strafe)
        if (isMoveCameraShortcutPressed('IN_GAME_EDITOR_MOVE_CAMERA_LEFT')) {
          moveCameraByVector(right, -moveSpeed);
        }
        if (isMoveCameraShortcutPressed('IN_GAME_EDITOR_MOVE_CAMERA_RIGHT')) {
          moveCameraByVector(right, moveSpeed);
        }

        // Up/down
        if (isMoveCameraShortcutPressed('IN_GAME_EDITOR_MOVE_CAMERA_DOWN')) {
          moveCameraByVector(up, -moveSpeed);
        }
        if (isMoveCameraShortcutPressed('IN_GAME_EDITOR_MOVE_CAMERA_UP')) {
          moveCameraByVector(up, moveSpeed);
        }

        // Movement with keyboard: zoom in/out.
        if (isControlOrCmdPressed(inputManager)) {
          if (inputManager.wasKeyJustPressed(EQUAL_KEY)) {
            this.zoomBy(zoomInFactor);
          } else if (inputManager.wasKeyJustPressed(MINUS_KEY)) {
            this.zoomBy(zoomOutFactor);
          }
        }

        // Space + click: move the camera on its plane.
        // Shift + Wheel click: same.
        if (
          (isSpacePressed(inputManager) &&
            inputManager.isMouseButtonPressed(0)) ||
          (isShiftPressed(inputManager) && inputManager.isMouseButtonPressed(2))
        ) {
          // Use movement deltas when pointer is locked, otherwise use cursor position delta
          const xDelta = renderer.isPointerLocked()
            ? inputManager.getMouseMovementX()
            : inputManager.getCursorX() - this._lastCursorX;
          const yDelta = renderer.isPointerLocked()
            ? inputManager.getMouseMovementY()
            : inputManager.getCursorY() - this._lastCursorY;
          moveCameraByVector(up, yDelta);
          moveCameraByVector(right, -xDelta);
        }

        // Right click: rotate the camera.
        if (
          isRightButtonPressed &&
          // The camera should not move the 1st frame
          this._wasMouseRightButtonPressed
        ) {
          // Use movement deltas when pointer is locked, otherwise use cursor position delta
          const xDelta = renderer.isPointerLocked()
            ? inputManager.getMouseMovementX()
            : inputManager.getCursorX() - this._lastCursorX;
          const yDelta = renderer.isPointerLocked()
            ? inputManager.getMouseMovementY()
            : inputManager.getCursorY() - this._lastCursorY;

          const rotationSpeed = 0.2;
          this.rotationAngle += xDelta * rotationSpeed;
          this.elevationAngle += yDelta * rotationSpeed;
          this._editorCamera.onHasCameraChanged();
        }
      } else {
        // Reset gesture tracking when camera control is disabled.
        this._gestureActiveTouchIds = [];
      }
      this._wasMouseRightButtonPressed = isRightButtonPressed;
      this._lastCursorX = inputManager.getCursorX();
      this._lastCursorY = inputManager.getCursorY();
    }

    moveForward(distanceDelta: number) {
      const { forward } = this.getCameraVectors();

      const moveCameraByVector = (vector: PIXI3D.Vector3, scale: number) => {
        this.position.x += vector.x * scale;
        this.position.y += vector.y * scale;
        this.position.z += vector.z * scale;
        this._editorCamera.onHasCameraChanged();
      };

      moveCameraByVector(forward, distanceDelta);
    }

    updateCamera(currentScene: RuntimeScene, layer: RuntimeLayer): void {
      const layerName = layer.getName();
      layer.setCameraX(this.position.x);
      layer.setCameraY(this.position.y);
      setCameraZ(currentScene, this.position.z, layerName, 0);
      setCameraRotationX(currentScene, 90 - this.elevationAngle, layerName, 0);
      setCameraRotationY(currentScene, 0, layerName, 0);
      layer.setCameraRotation(this.rotationAngle);
    }

    private getCameraVectors() {
      gdjs.Pixi3DTools.makeRotationMatrixFromEulerZYX(
        gdjs.toRad(90 - this.elevationAngle),
        0,
        gdjs.toRad(this.rotationAngle),
        this._rotationMatrix
      );
      const elements = this._rotationMatrix.elements;

      // Local right axis in world space:
      const right = new PIXI3D.Vector3(elements[0], elements[1], elements[2]);
      // Local forward axis in world space (note we take the negative of that column).
      const forward = new PIXI3D.Vector3(
        elements[8],
        elements[9],
        -elements[10]
      );

      // Local up axis in world space: orthogonal to both right and forward.
      const up = new PIXI3D.Vector3().copyFrom(forward).cross(right);

      right.normalize();
      up.normalize();
      forward.normalize();

      return { right, up, forward };
    }

    getAnchorX(): float {
      return this.position.x;
    }

    getAnchorY(): float {
      return this.position.y;
    }

    getAnchorZ(): float {
      return this.position.z;
    }

    zoomBy(zoomInFactor: float): void {
      this.moveForward(zoomInFactor > 1 ? 200 : -200);
      this._editorCamera.onHasCameraChanged();
    }

    resetRotationToTopDown(): void {
      this.rotationAngle = 0;
      this.elevationAngle = 90;
      this._editorCamera.onHasCameraChanged();
    }

    _getCameraState(): EditorCameraState3D {
      return {
        cameraMode: 'free',
        positionX: this.position.x,
        positionY: this.position.y,
        positionZ: this.position.z,
        rotationAngle: this.rotationAngle,
        elevationAngle: this.elevationAngle,
        distance: 0,
      };
    }

    _restoreCameraState(cameraState: EditorCameraState3D): void {
      if (cameraState.cameraMode !== 'free') {
        return;
      }
      this.position.x = cameraState.positionX;
      this.position.y = cameraState.positionY;
      this.position.z = cameraState.positionZ;
      this.rotationAngle = cameraState.rotationAngle;
      this.elevationAngle = cameraState.elevationAngle;
      this._editorCamera.onHasCameraChanged();
    }
  }

  class CameraControl2D implements CameraControl {
    private _editorCamera: EditorCamera;
    private _isEnabled: boolean = true;
    cameraCenterX: float = 0;
    cameraCenterY: float = 0;
    cameraZoom: float = 1;

    private _lastCursorX: float = 0;
    private _lastCursorY: float = 0;

    // Touch gesture state
    private _gestureActiveTouchIds: Array<integer> = [];
    private _gestureLastCentroidX: float = 0;
    private _gestureLastCentroidY: float = 0;
    private _gestureLastDistance: float = 0;

    constructor(editorCamera: EditorCamera) {
      this._editorCamera = editorCamera;
    }

    getRotationAngle(): number {
      return 0;
    }

    getElevationAngle(): number {
      return 90;
    }

    isEnabled(): boolean {
      return this._isEnabled;
    }

    setEnabled(isEnabled: boolean): void {
      this._isEnabled = isEnabled;
      this._editorCamera.onHasCameraChanged();
    }

    step(): void {
      const runtimeGame = this._editorCamera.editor.getRuntimeGame();
      const inputManager = runtimeGame.getInputManager();
      const isLeftButtonPressed = inputManager.isMouseButtonPressed(0);
      const isMiddleButtonPressed = inputManager.isMouseButtonPressed(2);
      const currentScene = this._editorCamera.editor.getCurrentScene();
      if (!currentScene) {
        return;
      }
      const cursorX = gdjs.evtTools.input.getCursorX(currentScene, '', 0);
      const cursorY = gdjs.evtTools.input.getCursorY(currentScene, '', 0);

      if (this._isEnabled) {
        // Drag the camera.
        if (
          isMiddleButtonPressed ||
          (isSpacePressed(inputManager) && isLeftButtonPressed)
        ) {
          this.cameraCenterX -= cursorX - this._lastCursorX;
          this.cameraCenterY -= cursorY - this._lastCursorY;
          this._editorCamera.onHasCameraChanged();
          this._editorCamera.editor.setCursorIcon('grab');
        }
        if (isSpacePressed(inputManager)) {
          this._editorCamera.editor.setCursorIcon('grab');
          this._editorCamera.editor.captureLeftMouseButton();
        }

        // Mouse wheel: zoom and sroll.
        const wheelDeltaY = inputManager.getMouseWheelDelta();
        const wheelDeltaX = inputManager.getMouseWheelDeltaX();
        if (wheelDeltaY !== 0 && shouldZoom(inputManager)) {
          this.zoomOnCursorBy(Math.pow(2, Math.sign(wheelDeltaY) / 8));
          this._editorCamera.onHasCameraChanged();
        } else if (
          wheelDeltaY !== 0 &&
          shouldScrollHorizontally(inputManager)
        ) {
          this.cameraCenterX -= wheelDeltaY / this.cameraZoom;
        } else if (wheelDeltaX !== 0 || wheelDeltaY !== 0) {
          this.cameraCenterX -= wheelDeltaX / this.cameraZoom;
          this.cameraCenterY -= wheelDeltaY / this.cameraZoom;
        }

        // Movement with keyboard: zoom in/out.
        if (isControlOrCmdPressed(inputManager)) {
          if (inputManager.wasKeyJustPressed(EQUAL_KEY)) {
            this.zoomBy(zoomInFactor);
          } else if (inputManager.wasKeyJustPressed(MINUS_KEY)) {
            this.zoomBy(zoomOutFactor);
          }
        }

        // TODO Handle touch controls

        // Touch gestures
        const touchIds = getCurrentTouchIdentifiers(inputManager);
        const touchCount = touchIds.length;

        if (touchCount === 0) {
          this._gestureActiveTouchIds = [];
        } else if (!areSameTouchesSet(this._gestureActiveTouchIds, touchIds)) {
          // Start or reinitialize gesture tracking
          this._gestureActiveTouchIds = touchIds.slice();
          if (touchCount === 2) {
            const centroid = getTouchesCentroid(inputManager);
            this._gestureLastCentroidX = centroid.x;
            this._gestureLastCentroidY = centroid.y;
            this._gestureLastDistance = getTouchesDistance(inputManager);
          }
        } else {
          // Process ongoing gesture
          if (touchCount === 2) {
            // Pan: move on the camera plane by centroid delta
            const centroid = getTouchesCentroid(inputManager);

            this.cameraCenterX -=
              (centroid.x - this._gestureLastCentroidX) / this.cameraZoom;
            this.cameraCenterY -=
              (centroid.y - this._gestureLastCentroidY) / this.cameraZoom;

            this._gestureLastCentroidX = centroid.x;
            this._gestureLastCentroidY = centroid.y;

            // Pinch: zoom forward/backward based on distance delta
            const dist = getTouchesDistance(inputManager);
            if (dist !== 0 && this._gestureLastDistance !== 0) {
              this.cameraZoom *= dist / this._gestureLastDistance;
              this._gestureLastDistance = dist;
            }
          }
        }
      } else {
        // Reset gesture tracking when camera control is disabled.
        this._gestureActiveTouchIds = [];
      }

      // Make sure the camera is up to date before we save the cursor position.
      this._editorCamera.updateCamera(currentScene, currentScene.getLayer(''));
      this._lastCursorX = gdjs.evtTools.input.getCursorX(currentScene, '', 0);
      this._lastCursorY = gdjs.evtTools.input.getCursorY(currentScene, '', 0);
    }

    getAnchorX(): float {
      return this.cameraCenterX;
    }

    getAnchorY(): float {
      return this.cameraCenterY;
    }

    getAnchorZ(): float {
      return 0;
    }

    setCameraZoomFromZ(cameraZ: float): void {
      const currentScene = this._editorCamera.editor.getCurrentScene();
      if (!currentScene) {
        return;
      }
      setCameraZ(currentScene, cameraZ, '', 0);
      this.cameraZoom = currentScene.getLayer('').getCameraZoom();
    }

    /**
     * Zoom and scroll so that the cursor stays on the same position scene-wise.
     */
    private zoomOnCursorBy(zoomFactor: number) {
      const currentScene = this._editorCamera.editor.getCurrentScene();
      if (!currentScene) {
        return;
      }
      const beforeZoomCursorX = gdjs.evtTools.input.getCursorX(
        currentScene,
        '',
        0
      );
      const beforeZoomCursorY = gdjs.evtTools.input.getCursorY(
        currentScene,
        '',
        0
      );

      this.cameraZoom *= zoomFactor;
      currentScene.getLayer('').setCameraZoom(this.cameraZoom);

      const afterZoomCursorX = gdjs.evtTools.input.getCursorX(
        currentScene,
        '',
        0
      );
      const afterZoomCursorY = gdjs.evtTools.input.getCursorY(
        currentScene,
        '',
        0
      );

      // Compensate for the cursor change in position
      this.cameraCenterX += beforeZoomCursorX - afterZoomCursorX;
      this.cameraCenterY += beforeZoomCursorY - afterZoomCursorY;
    }

    updateCamera(currentScene: RuntimeScene, layer: RuntimeLayer): void {
      const layerName = layer.getName();
      layer.setCameraX(this.cameraCenterX);
      layer.setCameraY(this.cameraCenterY);
      layer.setCameraZoom(this.cameraZoom);
      setCameraRotationX(currentScene, 0, layerName, 0);
      setCameraRotationY(currentScene, 0, layerName, 0);
      layer.setCameraRotation(0);
    }

    zoomBy(zoomFactor: float): void {
      this.cameraZoom *= zoomFactor;
      this._editorCamera.onHasCameraChanged();
    }

    resetRotationToTopDown(): void {}

    _getCameraState(): EditorCameraState2D {
      return {
        centerX: this.cameraCenterX,
        centerY: this.cameraCenterY,
        zoom: this.cameraZoom,
      };
    }

    _restoreCameraState(cameraState: EditorCameraState2D): void {
      this.cameraCenterX = cameraState.centerX;
      this.cameraCenterY = cameraState.centerY;
      this.cameraZoom = cameraState.zoom;
      this._editorCamera.onHasCameraChanged();
    }
  }

  const getCameraZ = (
    runtimeScene: RuntimeScene,
    layerName: string,
    cameraIndex: integer
  ): float => {
    return gdjs.scene3d.camera
      ? gdjs.scene3d.camera.getCameraZ(runtimeScene, layerName, cameraIndex)
      : 0;
  };

  const setCameraZ = (
    runtimeScene: RuntimeScene,
    z: float,
    layerName: string,
    cameraIndex: integer
  ) => {
    if (gdjs.scene3d.camera) {
      gdjs.scene3d.camera.setCameraZ(runtimeScene, z, layerName, cameraIndex);
    }
  };

  const setCameraRotationX = (
    runtimeScene: RuntimeScene,
    angle: float,
    layerName: string,
    cameraIndex: integer
  ) => {
    if (gdjs.scene3d.camera) {
      gdjs.scene3d.camera.setCameraRotationX(
        runtimeScene,
        angle,
        layerName,
        cameraIndex
      );
    }
  };

  const setCameraRotationY = (
    runtimeScene: RuntimeScene,
    angle: float,
    layerName: string,
    cameraIndex: integer
  ) => {
    if (gdjs.scene3d.camera) {
      gdjs.scene3d.camera.setCameraRotationY(
        runtimeScene,
        angle,
        layerName,
        cameraIndex
      );
    }
  };

  const temporaryVector3 = new (
    typeof PIXI3D !== 'undefined' ? PIXI3D.Vector3 : class {}
  )() as PIXI3D.Vector3;

  // Shared texture & material for hidden-instance markers.
  let hiddenInstanceMarkerTexture: PIXI.Texture | null = null;
  let hiddenInstanceMarkerMaterial: PIXI3D.FlatMaterial | null = null;
  let hiddenInstanceMarkerTextureLoadStarted = false;

  const getOrLoadHiddenInstanceMarkerMaterial = (
    game: RuntimeGame
  ): PIXI3D.FlatMaterial => {
    if (!hiddenInstanceMarkerMaterial) {
      hiddenInstanceMarkerMaterial = new PIXI3D.FlatMaterial({
        alphaMode: 'mask',
        alphaCutoff: 0.1,
        doubleSided: true,
        fog: false,
      });
    }
    if (!hiddenInstanceMarkerTextureLoadStarted) {
      hiddenInstanceMarkerTextureLoadStarted = true;

      const url = getSvgIconUrl(game, 'InGameEditor-HiddenInstanceIcon');
      if (url) {
        const image = new Image();
        image.crossOrigin = 'anonymous';
        image.onload = () => {
          const size = 128;
          const canvas = document.createElement('canvas');
          canvas.width = size;
          canvas.height = size;
          const context = canvas.getContext('2d');
          if (!context) return;
          context.drawImage(image, 0, 0, size, size);

          hiddenInstanceMarkerTexture = PIXI.Texture.from(canvas);
          if (hiddenInstanceMarkerMaterial) {
            hiddenInstanceMarkerMaterial.textures.baseColor =
              hiddenInstanceMarkerTexture;
          }
          // Make existing markers visible once texture has uploaded.
          hiddenInstanceMarkerLoadCallbacks.forEach((cb) => cb());
          hiddenInstanceMarkerLoadCallbacks.length = 0;
        };
        image.src = url;
      }
    }
    return hiddenInstanceMarkerMaterial;
  };

  const hiddenInstanceMarkerLoadCallbacks: Array<() => void> = [];

  const makeHiddenInstanceMarker = (game: RuntimeGame): PIXI3D.Sprite3D => {
    const material = getOrLoadHiddenInstanceMarkerMaterial(game);
    const marker = new PIXI3D.Sprite3D({
      material,
      billboardMode: 'spherical',
      alphaMode: 'mask',
      alphaCutoff: 0.1,
      pixelSize: 1 / 128,
      castShadow: false,
      receiveShadow: false,
    });
    if (!hiddenInstanceMarkerTexture) {
      marker.visible = false;
      hiddenInstanceMarkerLoadCallbacks.push(() => {
        if (!marker.destroyed) {
          marker.visible = true;
        }
      });
    }
    tagEditorHelper(marker);
    return marker;
  };

  interface ObjectSelectionBoxHelper {
    update(): void;
    setVisible(visible: boolean): void;
    setColor(color: PIXI.ColorSource): void;
  }
  class ObjectSelectionBoxHelper3D implements ObjectSelectionBoxHelper {
    editor: gdjs.InGameEditor;
    object: gdjs.RuntimeObject;
    boxHelper: BoxWireframeHelper3D;
    isVisible: boolean = false;
    private _tempBox: PIXI3D.Box = new (
      typeof PIXI3D !== 'undefined' ? PIXI3D.Box : class {}
    )() as PIXI3D.Box;

    constructor(editor: gdjs.InGameEditor, object: gdjs.RuntimeObject) {
      this.editor = editor;
      this.object = object;
      this.boxHelper = new BoxWireframeHelper3D('#f2a63c', false);
    }

    update(): void {
      const worldScale = this.object
        .getRuntimeScene()
        .getRenderer3DWorldScale();
      const obj3D = this.object.get3DRendererObject();
      if (!obj3D) {
        const aabb: AABB3D = { min: [0, 0, 0], max: [0, 0, 0] };
        getInstanceAABB(this.object, aabb);
        this.boxHelper.setFromMinMax(
          aabb.min[0] - 1,
          aabb.min[1] - 1,
          -0.01,
          aabb.max[0] + 1,
          aabb.max[1] + 1,
          0.01
        );
      } else {
        gdjs.Pixi3DTools.computeWorldBoundingBox(obj3D, this._tempBox, true);
        if (!this._tempBox.isEmpty()) {
          this.boxHelper.setFromMinMax(
            this._tempBox.min.x * worldScale,
            -this._tempBox.max.y * worldScale,
            this._tempBox.min.z * worldScale,
            this._tempBox.max.x * worldScale,
            -this._tempBox.min.y * worldScale,
            this._tempBox.max.z * worldScale
          );
        }
      }
    }

    setVisible(visible: boolean): void {
      if (visible === this.isVisible) {
        return;
      }
      this.isVisible = visible;
      if (visible) {
        const currentScene = this.editor.getCurrentScene();
        if (!currentScene) return;

        const objectLayer = this.editor.getEditorLayer(this.object.getLayer());
        if (!objectLayer) return;

        const world3DContainer = objectLayer
          .getRenderer()
          .get3DRendererObject();
        if (!world3DContainer) return;
        world3DContainer.addChild(this.boxHelper);
      } else {
        this.boxHelper.dispose();
      }
    }

    setColor(color: PIXI.ColorSource): void {
      this.boxHelper.setColor(color);
    }
  }

  class ObjectSelectionBoxHelper2D implements ObjectSelectionBoxHelper {
    editor: gdjs.InGameEditor;
    object: gdjs.RuntimeObject;
    area: gdjs.InGameEditor.ThreeSquare;
    isVisible: boolean = false;

    constructor(editor: gdjs.InGameEditor, object: gdjs.RuntimeObject) {
      this.editor = editor;
      this.object = object;
      this.area = new gdjs.InGameEditor.ThreeSquare(
        0x6868e8,
        0.3,
        0x6868e8,
        0.8
      );
      tagEditorHelper(this.area);
    }

    update(): void {
      const aabb: AABB3D = {
        min: [0, 0, 0],
        max: [0, 0, 0],
      };
      getInstanceAABB(this.object, aabb);
      const minX = aabb.min[0];
      const minY = aabb.min[1];
      const maxX = aabb.max[0];
      const maxY = aabb.max[1];
      this.area.position.x = (minX + maxX) / 2;
      this.area.position.y = (minY + maxY) / 2;
      this.area.scale.x = maxX - minX;
      this.area.scale.y = maxY - minY;
    }

    setVisible(visible: boolean): void {
      if (visible === this.isVisible) {
        return;
      }
      this.isVisible = visible;
      if (visible) {
        const currentScene = this.editor.getCurrentScene();
        if (!currentScene) return;

        const topVisibleLayer = this.editor.getTopVisibleLayer();
        if (!topVisibleLayer) return;

        const world3DContainer = topVisibleLayer
          .getRenderer()
          .get3DRendererObject();
        if (!world3DContainer) return;
        world3DContainer.addChild(this.area);
      } else {
        this.area.removeFromParent();
      }
    }

    setColor(color: PIXI.ColorSource): void {
      this.area.setStrokeColor(color);
      this.area.setFillColor(color);
    }
  }

  interface SelectionControls {
    step(): void;

    getTransformControlsMode(): 'translate' | 'rotate' | 'scale';

    setTransformControlsMode(mode: 'translate' | 'rotate' | 'scale'): void;

    isHovered(): boolean;

    forceUpdate(): void;

    shouldDragSelectedObject(): boolean;

    update(): void;

    remove(): void;

    isShown(): boolean;

    hasActuallyMoved(): boolean;
  }

  class SelectionControls3D implements SelectionControls {
    private editor: InGameEditor;
    object: gdjs.RuntimeObject | null = null;
    dummyTransform: DummyTransform3D = {
      position: new (
        typeof PIXI3D !== 'undefined' ? PIXI3D.Vector3 : class {}
      )() as PIXI3D.Vector3,
      quaternion: new (
        typeof PIXI3D !== 'undefined' ? PIXI3D.Quaternion : class {}
      )() as PIXI3D.Quaternion,
      eulerZYX: [0, 0, 0],
      scale: new (
        typeof PIXI3D !== 'undefined' ? PIXI3D.Vector3 : class {}
      )(1, 1, 1) as PIXI3D.Vector3,
    };
    transformGizmo: TransformGizmo3D | null = null;
    private _transformControlsMode: 'translate' | 'rotate' | 'scale' =
      'translate';
    private _isShown = false;

    private _selectionControlsMovementTotalDelta: SelectionMovement3D | null =
      null;
    private _hasActuallyMoved = false;
    private _wasMovingLastFrame = false;
    private _objectMover: ObjectMover3D;

    _draggedSelectedObject: gdjs.RuntimeObject | null = null;
    private _objectToDuplicateOnDrag: gdjs.RuntimeObject | null = null;
    private _draggedSelectedObjectInitialX: float = 0;
    private _draggedSelectedObjectInitialY: float = 0;
    private _draggedSelectedObjectInitialZ: float = 0;
    private _draggedSelectedObjectTotalDelta: SelectionMovement3D = {
      translationX: 0,
      translationY: 0,
      translationZ: 0,
      rotation: null,
      scaleX: 1,
      scaleY: 1,
      scaleZ: 1,
    };

    constructor(editor: InGameEditor, objectMover: ObjectMover3D) {
      this.editor = editor;
      this._objectMover = objectMover;
    }

    step(): void {
      this._handleSelectedObjectDragging();

      if (
        this._wasMovingLastFrame &&
        !this._selectionControlsMovementTotalDelta
      ) {
        const changeHappened = this._objectMover.endMove();
        this.editor._sendSelectionUpdate({
          hasSelectedObjectBeenModified: changeHappened,
        });
      }

      // Start moving the selection.
      if (
        !this._wasMovingLastFrame &&
        this._selectionControlsMovementTotalDelta
      ) {
        this._objectMover.startMove();
      }

      // Move the selection.
      if (this._selectionControlsMovementTotalDelta) {
        this._objectMover.move(
          this.editor.getSelectedObjects() as Array<gdjs.RuntimeObject>,
          this._selectionControlsMovementTotalDelta
        );
      }

      this._wasMovingLastFrame = !!this._selectionControlsMovementTotalDelta;
      if (!this._selectionControlsMovementTotalDelta) {
        this._hasActuallyMoved = false;
      }
    }

    getTransformControlsMode(): 'translate' | 'rotate' | 'scale' {
      return this._transformControlsMode;
    }

    setTransformControlsMode(mode: 'translate' | 'rotate' | 'scale'): void {
      this._transformControlsMode = mode;
      if (!this._isShown || !this.transformGizmo) {
        return;
      }
      this.transformGizmo.mode = mode;

      const lastEditableSelectedObject = this.editor.getLastSelectedObject({
        ignoreIf: (object) =>
          this.editor.isInstanceLocked(object) ||
          this.editor.isInstanceSealed(object),
      });
      if (lastEditableSelectedObject) {
        this._updateDummyLocation(
          this.dummyTransform,
          lastEditableSelectedObject
        );
        this.transformGizmo.syncTransform();
      }
    }

    isHovered(): boolean {
      return !!this.transformGizmo && !!this.transformGizmo.axis;
    }

    forceUpdate(): void {
      if (this.transformGizmo && this.transformGizmo.dragging) {
        return;
      }
      if (this._isShown) {
        this.remove();
      }
      this.update();
    }

    shouldDragSelectedObject(): boolean {
      const inputManager = this.editor.getRuntimeGame().getInputManager();
      return (
        !this.editor.isLeftMouseButtonCaptured() &&
        isControlOrCmdPressed(inputManager) &&
        (!this.isShown() ||
          !this.transformGizmo ||
          !this.transformGizmo.dragging)
      );
    }

    update(): void {
      const inputManager = this.editor.getRuntimeGame().getInputManager();
      const currentScene = this.editor.getCurrentScene();
      if (!currentScene) return;

      const touchIds = getCurrentTouchIdentifiers(inputManager);
      const hasMultipleTouches = touchIds.length >= 2;

      // Selection controls are shown on the last object that can be manipulated
      // (and if none, selection controls are not shown).
      const lastEditableSelectedObject = this.editor.getLastSelectedObject({
        ignoreIf: (object) =>
          this.editor.isInstanceLocked(object) ||
          this.editor.isInstanceSealed(object),
      });

      // Space or multiple touches will hide the selection controls as they are
      // used to move the camera.
      const shouldHideSelectionControls =
        isSpacePressed(inputManager) ||
        hasMultipleTouches ||
        this.editor.isLeftMouseButtonCaptured();

      // Remove the selection controls if the last selected object has changed
      // or if nothing movable is selected.
      if (
        this._isShown &&
        (!lastEditableSelectedObject ||
          (lastEditableSelectedObject &&
            this.object !== lastEditableSelectedObject) ||
          this.shouldDragSelectedObject() ||
          shouldHideSelectionControls)
      ) {
        this.remove();
      }

      // Create the selection controls on the last object that can be manipulated.
      if (
        lastEditableSelectedObject &&
        !this._isShown &&
        !this.shouldDragSelectedObject() &&
        !shouldHideSelectionControls &&
        lastEditableSelectedObject.get3DRendererObject()
      ) {
        const cameraLayer = this.editor._getCameraLayer(
          lastEditableSelectedObject.getLayer()
        );
        if (cameraLayer) {
          const runtimeLayerRender = cameraLayer
            ? cameraLayer.getRenderer()
            : null;
          const camera3D = runtimeLayerRender
            ? runtimeLayerRender.getCamera3D()
            : null;
          const view3D = runtimeLayerRender
            ? runtimeLayerRender.getView3D()
            : null;
          if (camera3D && view3D) {
            const worldScale = currentScene.getRenderer3DWorldScale();
            const inverseWorldScale =
              currentScene.getRenderer3DInverseWorldScale();
            const transformGizmo = new TransformGizmo3D(
              camera3D,
              this.editor.getRuntimeGame().getRenderer().getCanvas() ||
                undefined,
              worldScale,
              inverseWorldScale
            );
            transformGizmo.mode = this._transformControlsMode;

            this._updateDummyLocation(
              this.dummyTransform,
              lastEditableSelectedObject
            );
            transformGizmo.attach(this.dummyTransform);
            view3D.root.addChild(transformGizmo.getHelper());

            let initialObjectX = 0;
            let initialObjectY = 0;
            let initialObjectZ = 0;
            let initialObjectWidth = 0;
            let initialObjectHeight = 0;
            let initialObjectDepth = 0;
            const initialDummyPosition = new PIXI3D.Vector3();
            const initialDummyQuaternion = new PIXI3D.Quaternion();
            const invertedInitialDummyQuaternion = new PIXI3D.Quaternion();
            const selectionRotation: SelectionRotation = {
              quaternion: new PIXI3D.Quaternion(),
              pivot: [0, 0, 0],
            };
            const initialDummyScale = new PIXI3D.Vector3(1, 1, 1);
            const scaleDragWorldQuaternion = new PIXI3D.Quaternion();
            const scaleDragLocalStart = new PIXI3D.Vector3();
            const scaleDragLocalEnd = new PIXI3D.Vector3();
            const syncInitialTransform = () => {
              this._updateDummyLocation(
                this.dummyTransform,
                lastEditableSelectedObject
              );
              transformGizmo.syncTransform();
              initialObjectX = lastEditableSelectedObject.getX();
              initialObjectY = lastEditableSelectedObject.getY();
              initialObjectZ = is3D(lastEditableSelectedObject)
                ? lastEditableSelectedObject.getZ()
                : 0;
              initialObjectWidth = lastEditableSelectedObject.getWidth();
              initialObjectHeight = lastEditableSelectedObject.getHeight();
              initialObjectDepth = is3D(lastEditableSelectedObject)
                ? lastEditableSelectedObject.getDepth()
                : 0;
              initialDummyPosition.copyFrom(this.dummyTransform.position);
              initialDummyQuaternion.copyFrom(this.dummyTransform.quaternion);
              initialDummyScale.copyFrom(this.dummyTransform.scale);
            };
            syncInitialTransform();
            transformGizmo.addEventListener('change', () => {
              if (!transformGizmo.dragging) {
                this._selectionControlsMovementTotalDelta = null;
                syncInitialTransform();
                return;
              }

              const editorGrid = this.editor.getEditorGrid();
              const isTranslating = this._transformControlsMode === 'translate';
              const isRotating = this._transformControlsMode === 'rotate';
              const isScaling = this._transformControlsMode === 'scale';
              let translationX = isTranslating
                ? this.dummyTransform.position.x - initialDummyPosition.x
                : 0;
              let translationY = isTranslating
                ? this.dummyTransform.position.y - initialDummyPosition.y
                : 0;
              let translationZ = isTranslating
                ? this.dummyTransform.position.z - initialDummyPosition.z
                : 0;
              if (
                isTranslating &&
                transformGizmo.axis
              ) {
                if (transformGizmo.axis === 'XYZ') {
                  let isIntersectionFound = false;
                  let intersectionX: float = 0;
                  let intersectionY: float = 0;
                  let intersectionZ: float = 0;
                  if (is3D(lastEditableSelectedObject)) {
                    const cursor = this.editor._getCursorIn3D(
                      this.editor.getSelectedObjects() as Array<RuntimeObject>
                    );
                    if (cursor) {
                      isIntersectionFound = true;
                      [intersectionX, intersectionY, intersectionZ] = cursor;
                    }
                  } else {
                    const projectedCursor = this.editor._getProjectedCursor();
                    if (projectedCursor) {
                      isIntersectionFound = true;
                      [intersectionX, intersectionY] = projectedCursor;
                    }
                  }
                  if (isIntersectionFound) {
                    translationX = intersectionX - initialObjectX;
                    translationY = intersectionY - initialObjectY;
                    translationZ = intersectionZ - initialObjectZ;
                  } else {
                    translationX = 0;
                    translationY = 0;
                    translationZ = 0;
                  }
                }
                const isMovingOnX = transformGizmo.axis.includes('X');
                const isMovingOnY = transformGizmo.axis.includes('Y');
                const isMovingOnZ = transformGizmo.axis.includes('Z');
                if (editorGrid.isSnappingEnabled(inputManager)) {
                  if (isMovingOnX) {
                    translationX =
                      editorGrid.getSnappedX(initialObjectX + translationX) -
                      initialObjectX;
                  }
                  if (isMovingOnY) {
                    translationY =
                      editorGrid.getSnappedY(initialObjectY + translationY) -
                      initialObjectY;
                  }
                  if (isMovingOnZ) {
                    translationZ =
                      editorGrid.getSnappedZ(initialObjectZ + translationZ) -
                      initialObjectZ;
                  }
                }
              }
              const scaleDamping =
                transformGizmo.axis && transformGizmo.axis.length === 1
                  ? 1
                  : 0.2;
              let scaleX =
                isScaling && initialDummyScale.x !== 0
                  ? 1 +
                    (this.dummyTransform.scale.x / initialDummyScale.x - 1) *
                      scaleDamping
                  : 1;
              let scaleY =
                isScaling && initialDummyScale.y !== 0
                  ? 1 +
                    (this.dummyTransform.scale.y / initialDummyScale.y - 1) *
                      scaleDamping
                  : 1;
              let scaleZ =
                isScaling && initialDummyScale.z !== 0
                  ? 1 +
                    (this.dummyTransform.scale.z / initialDummyScale.z - 1) *
                      scaleDamping
                  : 1;
              if (
                isScaling &&
                transformGizmo.axis &&
                editorGrid.isSnappingEnabled(inputManager)
              ) {
                if (editorGrid.scaleSnapPercent > 0) {
                  const step = editorGrid.scaleSnapPercent / 100;
                  const quantize = (value: number) => Math.max(0.001, snap(value, step, 1));
                  if (transformGizmo.axis.includes('X')) scaleX = quantize(scaleX);
                  if (transformGizmo.axis.includes('Y')) scaleY = quantize(scaleY);
                  if (transformGizmo.axis.includes('Z')) scaleZ = quantize(scaleZ);
                } else {
                  const { pointStart, pointEnd } = transformGizmo;
                  scaleDragWorldQuaternion
                    .copyFrom(transformGizmo.getHelper().quaternion)
                    .inverse();
                  scaleDragLocalStart
                    .copyFrom(pointStart)
                    .applyQuaternion(scaleDragWorldQuaternion)
                    .multiplyScalar(worldScale);
                  scaleDragLocalEnd
                    .copyFrom(pointEnd)
                    .applyQuaternion(scaleDragWorldQuaternion)
                    .multiplyScalar(worldScale);
                  const getSizeDelta = (start: float, end: float) =>
                    (end - start) * (start < 0 ? -1 : 1);
                  const uniformSizeDelta =
                    (pointEnd.magnitude() - pointStart.magnitude()) * worldScale;
                  const isUniform = transformGizmo.axis === 'XYZ';

                  const getSnappedScaleX = () =>
                    getScaleSnappedOnGrid(
                      initialObjectX,
                      initialObjectWidth,
                      isUniform
                        ? uniformSizeDelta
                        : getSizeDelta(
                            scaleDragLocalStart.x,
                            scaleDragLocalEnd.x
                          ),
                      editorGrid.gridWidth,
                      (x) => editorGrid.getSnappedX(x)
                    );
                  const getSnappedScaleY = () =>
                    getScaleSnappedOnGrid(
                      initialObjectY,
                      initialObjectHeight,
                      isUniform
                        ? uniformSizeDelta
                        : getSizeDelta(
                            scaleDragLocalStart.y,
                            scaleDragLocalEnd.y
                          ),
                      editorGrid.gridHeight,
                      (y) => editorGrid.getSnappedY(y)
                    );
                  const getSnappedScaleZ = () =>
                    getScaleSnappedOnGrid(
                      initialObjectZ,
                      initialObjectDepth,
                      isUniform
                        ? uniformSizeDelta
                        : getSizeDelta(
                            scaleDragLocalStart.z,
                            scaleDragLocalEnd.z
                          ),
                      editorGrid.gridDepth,
                      (z) => editorGrid.getSnappedZ(z)
                    );
                  if (isUniform) {
                    const uniformScale =
                      initialObjectWidth >= initialObjectHeight &&
                      initialObjectWidth >= initialObjectDepth
                        ? getSnappedScaleX()
                        : initialObjectHeight >= initialObjectDepth
                          ? getSnappedScaleY()
                          : getSnappedScaleZ();
                    scaleX = uniformScale;
                    scaleY = uniformScale;
                    scaleZ = uniformScale;
                  } else {
                    if (transformGizmo.axis.includes('X')) {
                      scaleX = getSnappedScaleX();
                    }
                    if (transformGizmo.axis.includes('Y')) {
                      scaleY = getSnappedScaleY();
                    }
                    if (transformGizmo.axis.includes('Z')) {
                      scaleZ = getSnappedScaleZ();
                    }
                  }
                }
              }
              let rotation: SelectionRotation | null = null;
              if (
                isRotating &&
                !this.dummyTransform.quaternion.equals(initialDummyQuaternion)
              ) {
                const { quaternion, pivot } = selectionRotation;
                invertedInitialDummyQuaternion
                  .copyFrom(initialDummyQuaternion)
                  .inverse();
                this.dummyTransform.quaternion.multiply(
                  invertedInitialDummyQuaternion,
                  quaternion
                );
                pivot[0] = this.dummyTransform.position.x;
                pivot[1] = this.dummyTransform.position.y;
                pivot[2] = this.dummyTransform.position.z;
                rotation = selectionRotation;
              }
              this._selectionControlsMovementTotalDelta = {
                translationX,
                translationY,
                translationZ,
                rotation,
                scaleX,
                scaleY,
                scaleZ,
              };

              this._hasActuallyMoved =
                this._hasActuallyMoved ||
                !this.dummyTransform.position.equals(initialDummyPosition) ||
                !this.dummyTransform.quaternion.equals(
                  initialDummyQuaternion
                ) ||
                !this.dummyTransform.scale.equals(initialDummyScale);
            });

            this.object = lastEditableSelectedObject;
            this.transformGizmo = transformGizmo;
            this._isShown = true;
          }
        }
      }

      if (
        lastEditableSelectedObject &&
        this._isShown &&
        this.transformGizmo &&
        !this.editor._draggedNewObject &&
        !this._draggedSelectedObject
      ) {
        if (!this.transformGizmo.dragging) {
          this._updateDummyLocation(
            this.dummyTransform,
            lastEditableSelectedObject
          );
          this.transformGizmo.syncTransform();
        }

        // Update the rotation snap.
        const shouldSnap =
          this._transformControlsMode === 'rotate' &&
          isAltPressed(inputManager);
        const rotationSnap = shouldSnap
          ? gdjs.toRad(this.editor.getEditorGrid().rotationSnapDegrees)
          : null;

        this.transformGizmo.setRotationSnap(rotationSnap);

        // Update the grid.
        const editorGrid = this.editor.getEditorGrid();
        const axis = this.transformGizmo.axis;
        if (axis) {
          const isMovingOnX = axis.includes('X');
          const isMovingOnY = axis.includes('Y');
          const isMovingOnZ = axis.includes('Z');
          let gridNormal: 'X' | 'Y' | 'Z' = 'Z';
          if (isMovingOnZ) {
            if (!isMovingOnX && !isMovingOnY) {
              const cameraRotation = Math.abs(
                gdjs.evtTools.common.angleDifference(
                  this.editor._getEditorCamera().getRotationAngle(),
                  0
                )
              );
              if (cameraRotation <= 45 || cameraRotation > 135) {
                gridNormal = 'Y';
              } else {
                gridNormal = 'X';
              }
            } else if (!isMovingOnX) {
              gridNormal = 'X';
            } else if (!isMovingOnY) {
              gridNormal = 'Y';
            }
          }
          editorGrid.setNormal(gridNormal);
        }
        editorGrid.setPosition(
          lastEditableSelectedObject.getX(),
          lastEditableSelectedObject.getY(),
          is3D(lastEditableSelectedObject)
            ? lastEditableSelectedObject.getZ()
            : 0
        );
        const cameraLayer = this.editor._getCameraLayer(
          lastEditableSelectedObject.getLayer()
        );
        const world3DContainer = cameraLayer
          ? cameraLayer.getRenderer().get3DRendererObject()
          : null;
        if (world3DContainer) {
          editorGrid.setParentContainer3D(world3DContainer);
        }
        editorGrid.setVisible(
          this._transformControlsMode === 'translate' ||
            this._transformControlsMode === 'scale'
        );
      }
    }

    remove(): void {
      if (!this._isShown || !this.transformGizmo) {
        return;
      }
      this.transformGizmo.detach();
      this.transformGizmo.dispose();
      this.transformGizmo = null;
      this.editor.getEditorGrid().setVisible(false);
      this._isShown = false;
    }

    isShown(): boolean {
      return this._isShown;
    }

    private _updateDummyLocation(
      dummyTransform: DummyTransform3D,
      lastEditableSelectedObject: gdjs.RuntimeObject
    ) {
      const obj3D = lastEditableSelectedObject.get3DRendererObject();
      if (!obj3D) return;
      const rx = is3D(lastEditableSelectedObject)
        ? gdjs.toRad(lastEditableSelectedObject.getRotationX())
        : 0;
      const ry = is3D(lastEditableSelectedObject)
        ? gdjs.toRad(lastEditableSelectedObject.getRotationY())
        : 0;
      const rz = gdjs.toRad(lastEditableSelectedObject.getAngle());
      dummyTransform.eulerZYX = [rx, ry, rz];
      gdjs.Pixi3DTools.setQuaternionFromEulerZYX(
        dummyTransform.quaternion,
        rx,
        ry,
        rz
      );
      dummyTransform.scale.copyFrom(obj3D.scale);
      if (this._transformControlsMode === 'rotate') {
        this._updateDummyRotationPivot(
          dummyTransform,
          lastEditableSelectedObject
        );
      } else {
        dummyTransform.position.set(
          lastEditableSelectedObject.getX(),
          lastEditableSelectedObject.getY(),
          is3D(lastEditableSelectedObject)
            ? lastEditableSelectedObject.getZ()
            : 0
        );
      }
    }

    private _updateDummyRotationPivot(
      dummyTransform: DummyTransform3D,
      lastEditableSelectedObject: gdjs.RuntimeObject
    ) {
      const rotationPivot = this._getSelectionRotationPivot();
      if (rotationPivot) {
        dummyTransform.position.set(
          rotationPivot[0],
          rotationPivot[1],
          rotationPivot[2]
        );
      } else {
        dummyTransform.position.set(
          lastEditableSelectedObject.getCenterXInScene(),
          lastEditableSelectedObject.getCenterYInScene(),
          is3D(lastEditableSelectedObject)
            ? lastEditableSelectedObject.getCenterZInScene()
            : 0
        );
      }
    }

    /**
     * The center of the movable 3D objects of the selection, in scene
     * coordinates (or null if none).
     */
    private _getSelectionRotationPivot(): Point3D | null {
      const aabb = this.editor.getSelectionAABB({
        ignoreIf: (object) => this.editor.isInstanceLocked(object),
      });
      if (!aabb) return null;
      return [
        (aabb.min[0] + aabb.max[0]) / 2,
        (aabb.min[1] + aabb.max[1]) / 2,
        (aabb.min[2] + aabb.max[2]) / 2,
      ];
    }

    hasActuallyMoved(): boolean {
      return this._hasActuallyMoved;
    }

    private _handleSelectedObjectDragging(): void {
      const inputManager = this.editor.getRuntimeGame().getInputManager();

      // Always check first if we should end an existing drag.
      if (
        this._draggedSelectedObject &&
        (inputManager.isMouseButtonReleased(0) ||
          !this.shouldDragSelectedObject())
      ) {
        this._draggedSelectedObject = null;
        const changeHappened = this._objectMover.endMove();
        this.editor._sendSelectionUpdate({
          hasSelectedObjectBeenModified: changeHappened,
        });
      }

      if (
        !inputManager.isMouseButtonPressed(0) ||
        !this.shouldDragSelectedObject()
      ) {
        this._objectToDuplicateOnDrag = null;
      }

      // Inspect then if a drag should be started or continued.
      if (!this.shouldDragSelectedObject()) {
        // We can early return as the rest is not applicable (we've already checked
        // if a drag should be ended).
        return;
      }
      if (!this.editor.getCurrentScene()) return;
      const editedInstanceContainer = this.editor.getEditedInstanceContainer();
      if (!editedInstanceContainer) return;

      if (
        inputManager.isMouseButtonPressed(0) &&
        !this._draggedSelectedObject
      ) {
        if (!this._objectToDuplicateOnDrag) {
          const objectUnderCursor = this.editor.getObjectUnderCursor();
          if (
            objectUnderCursor &&
            this.editor.getSelectedObjects().includes(objectUnderCursor)
          ) {
            this._objectToDuplicateOnDrag = objectUnderCursor;
          }
        }
        // Only duplicate once the cursor has moved, to avoid silently
        // stacking a copy on the original with a Ctrl+click.
        if (
          this._objectToDuplicateOnDrag &&
          !this.editor._hasCursorStayedStillWhilePressed({ toleranceRadius: 3 })
        ) {
          const object = this.editor._duplicateSelectedObjects(
            this._objectToDuplicateOnDrag
          );
          this._objectToDuplicateOnDrag = null;
          if (!object) {
            return;
          }
          this._draggedSelectedObject = object;
          this._draggedSelectedObjectInitialX = object.getX();
          this._draggedSelectedObjectInitialY = object.getY();
          this._draggedSelectedObjectInitialZ = is3D(object)
            ? object.getZ()
            : 0;
          this._objectMover.startMove();
        }
      }

      // Continue an existing drag.
      if (!this._draggedSelectedObject) {
        return;
      }

      let isIntersectionFound = false;
      let intersectionX: float = 0;
      let intersectionY: float = 0;
      let intersectionZ: float = 0;
      if (is3D(this._draggedSelectedObject)) {
        const cursor = this.editor._getCursorIn3D(
          this.editor.getSelectedObjects() as Array<gdjs.RuntimeObject>
        );
        if (cursor) {
          isIntersectionFound = true;
          [intersectionX, intersectionY, intersectionZ] = cursor;
        }
      } else {
        const projectedCursor = this.editor._getProjectedCursor();
        if (projectedCursor) {
          isIntersectionFound = true;
          [intersectionX, intersectionY] = projectedCursor;
        }
      }
      const editorGrid = this.editor.getEditorGrid();
      if (isIntersectionFound) {
        editorGrid.setNormal('Z');
        editorGrid.setPosition(intersectionX, intersectionY, intersectionZ);
        const cameraLayer = this.editor._getCameraLayer(
          this._draggedSelectedObject.getLayer()
        );
        const world3DContainer = cameraLayer
          ? cameraLayer.getRenderer().get3DRendererObject()
          : null;
        if (world3DContainer) {
          editorGrid.setParentContainer3D(world3DContainer);
        }
        editorGrid.setVisible(true);
        if (editorGrid.isSnappingEnabled(inputManager)) {
          intersectionX = editorGrid.getSnappedX(intersectionX);
          intersectionY = editorGrid.getSnappedY(intersectionY);
        }
        this._draggedSelectedObjectTotalDelta.translationX =
          intersectionX - this._draggedSelectedObjectInitialX;
        this._draggedSelectedObjectTotalDelta.translationY =
          intersectionY - this._draggedSelectedObjectInitialY;
        this._draggedSelectedObjectTotalDelta.translationZ =
          intersectionZ - this._draggedSelectedObjectInitialZ;
      } else {
        this._draggedSelectedObjectTotalDelta.translationX = 0;
        this._draggedSelectedObjectTotalDelta.translationY = 0;
        this._draggedSelectedObjectTotalDelta.translationZ = 0;
      }
      this._objectMover.move(
        this.editor.getSelectedObjects() as Array<gdjs.RuntimeObject>,
        this._draggedSelectedObjectTotalDelta
      );
    }
  }

  class SelectionControls2D implements SelectionControls {
    private editor: InGameEditor;
    private _isShown = false;
    private selectionHandle: SelectionHandle2D;
    private _objectMover: ObjectMover2D;
    private wasLeftKeyPressed = false;
    private wasRightKeyPressed = false;
    private wasUpKeyPressed = false;
    private wasDownKeyPressed = false;
    private oldDirectionX = 0;
    private oldDirectionY = 0;
    private translationX = 0;
    private translationY = 0;
    private movingFrames = 0;

    constructor(editor: InGameEditor, objectMover2D: ObjectMover2D) {
      this.editor = editor;
      this._objectMover = objectMover2D;
      this.selectionHandle = new SelectionHandle2D(objectMover2D);
    }

    step() {
      this.selectionHandle.step(this.editor);
    }

    getTransformControlsMode(): 'scale' | 'translate' | 'rotate' {
      return 'translate';
    }

    setTransformControlsMode(mode: 'scale' | 'translate' | 'rotate'): void {}

    isHovered(): boolean {
      return (
        this.selectionHandle.isHovered || this.selectionHandle.state !== 'idle'
      );
    }

    forceUpdate(): void {
      if (this._isShown) {
        this.remove();
      }
      this.update();
    }

    shouldDragSelectedObject(): boolean {
      const inputManager = this.editor.getRuntimeGame().getInputManager();
      return (
        !this.editor.isLeftMouseButtonCaptured() &&
        isControlOrCmdPressed(inputManager) &&
        this.selectionHandle.state === 'idle'
      );
    }

    update(): void {
      const currentScene = this.editor.getCurrentScene();
      if (!currentScene) {
        return;
      }
      const topVisibleLayer = this.editor.getTopVisibleLayer();
      if (!topVisibleLayer) {
        return;
      }
      const runtimeLayerRender = topVisibleLayer
        ? topVisibleLayer.getRenderer()
        : null;
      const camera3D = runtimeLayerRender
        ? runtimeLayerRender.getCamera3D()
        : null;
      const world3DContainer = runtimeLayerRender
        ? runtimeLayerRender.get3DRendererObject()
        : null;
      if (!camera3D || !world3DContainer) {
        return;
      }

      this.updateGrid();

      const selectedObjects = this.editor.getSelectedObjects();
      if (selectedObjects.length === 0) {
        this.remove();
        return;
      }
      world3DContainer.addChild(this.selectionHandle);
      this._isShown = true;

      this.handleArrowKeys();
    }

    private handleArrowKeys() {
      const runtimeGame = this.editor.getRuntimeGame();
      const inputManager = runtimeGame.getInputManager();

      let directionX = this.oldDirectionX;
      let directionY = this.oldDirectionY;
      if (inputManager.isKeyPressed(LEFT_KEY) && !this.wasLeftKeyPressed) {
        directionX = -1;
      }
      if (inputManager.isKeyPressed(RIGHT_KEY) && !this.wasRightKeyPressed) {
        directionX = 1;
      }
      if (
        (!inputManager.isKeyPressed(LEFT_KEY) && this.oldDirectionX === -1) ||
        (!inputManager.isKeyPressed(RIGHT_KEY) && this.oldDirectionX === 1)
      ) {
        directionX = 0;
      }
      if (inputManager.isKeyPressed(UP_KEY) && !this.wasUpKeyPressed) {
        directionY = -1;
      }
      if (inputManager.isKeyPressed(DOWN_KEY) && !this.wasDownKeyPressed) {
        directionY = 1;
      }
      if (
        (!inputManager.isKeyPressed(UP_KEY) && this.oldDirectionY === -1) ||
        (!inputManager.isKeyPressed(DOWN_KEY) && this.oldDirectionY === 1)
      ) {
        directionY = 0;
      }
      const isMoving = directionX || directionY;
      const wasMoving = this.oldDirectionX || this.oldDirectionY;
      if (isMoving && !wasMoving) {
        this._objectMover.startMove();
        this.translationX = 0;
        this.translationY = 0;
        this.movingFrames = 0;
      }
      if (isMoving) {
        // Allow to move step by step
        if (this.movingFrames === 0 || this.movingFrames > 12) {
          const speed = isShiftPressed(inputManager) ? 5 : 1;
          this.translationX += directionX * speed;
          this.translationY += directionY * speed;
          this._objectMover.translate(
            this.editor.getSelectedObjects() as Array<gdjs.RuntimeObject>,
            this.translationX,
            this.translationY
          );
        }
        this.movingFrames++;
      }
      if (!isMoving && wasMoving) {
        const changeHappened = this._objectMover.endMove();
        this.editor._sendSelectionUpdate({
          hasSelectedObjectBeenModified: changeHappened,
        });
        this.translationX = 0;
        this.translationY = 0;
        this.movingFrames = 0;
      }
      this.wasLeftKeyPressed = inputManager.isKeyPressed(LEFT_KEY);
      this.wasRightKeyPressed = inputManager.isKeyPressed(RIGHT_KEY);
      this.wasUpKeyPressed = inputManager.isKeyPressed(UP_KEY);
      this.wasDownKeyPressed = inputManager.isKeyPressed(DOWN_KEY);
      this.oldDirectionX = directionX;
      this.oldDirectionY = directionY;
    }

    updateGrid(): void {
      const currentScene = this.editor.getCurrentScene();
      if (!currentScene) {
        return;
      }
      const topVisibleLayer = this.editor.getTopVisibleLayer();
      if (!topVisibleLayer) {
        return;
      }
      const runtimeLayerRender = topVisibleLayer
        ? topVisibleLayer.getRenderer()
        : null;
      const world3DContainer = runtimeLayerRender
        ? runtimeLayerRender.get3DRendererObject()
        : null;
      if (!world3DContainer) {
        return;
      }

      const editorGrid = this.editor.getEditorGrid();
      editorGrid.setNormal('Z');
      const game = this.editor.getRuntimeGame();
      const cameraCenter = this.editor.getCameraCenterFor2D();
      if (cameraCenter) {
        editorGrid.setPosition(cameraCenter[0], cameraCenter[1], 0);
      }
      editorGrid.setParentContainer3D(world3DContainer);
      editorGrid.setVisible(true);
      const zoomFactor = this.editor.getZoomFactor();
      editorGrid.setDivisionsCount(
        Math.floor(
          Math.max(
            game.getGameResolutionWidth() /
              (editorGrid.gridHeight * zoomFactor),
            game.getGameResolutionHeight() / (editorGrid.gridWidth * zoomFactor)
          )
        ) + 1
      );
    }

    remove(): void {
      if (!this._isShown) {
        return;
      }
      this.selectionHandle.removeFromParent();
      this._isShown = false;
    }

    isShown(): boolean {
      return this._isShown;
    }

    hasActuallyMoved(): boolean {
      return this.selectionHandle.hasActuallyMoved();
    }
  }

  const selectionStyleForMouse = {
    bigButtonSize: 10,
    smallButtonSize: 8,
    buttonPadding: 5,
    hitAreaPadding: 5,
  };

  const selectionStyleForTouch = {
    bigButtonSize: 14,
    smallButtonSize: 12,
    buttonPadding: 5,
    hitAreaPadding: 12,
  };

  enum ButtonLocation {
    Right = 1,
    Bottom = 2,
    Top = 4,
    Left = 8,
    TopLeft = Top | Left,
    TopRight = Top | Right,
    BottomRight = Bottom | Right,
    BottomLeft = Bottom | Left,
    Rotation = 16,
  }

  const buttonLocations = [
    ButtonLocation.Right,
    ButtonLocation.Bottom,
    ButtonLocation.Top,
    ButtonLocation.Left,
    ButtonLocation.TopLeft,
    ButtonLocation.TopRight,
    ButtonLocation.BottomRight,
    ButtonLocation.BottomLeft,
  ];

  const areAnyInstancesNotStraight = (objects: gdjs.RuntimeObject[]) => {
    for (const object of objects) {
      if (object.getAngle() % 90 !== 0) {
        return true;
      }
    }
    return false;
  };

  class SelectionHandle2D extends PIXI3D.Container3D {
    buttons: Array<gdjs.InGameEditor.ThreeSquare> = [];
    rotationButton: ThreeCircle;
    _isGdjsEditorHelper = true;

    state: 'idle' | 'resizing' | 'panning' | 'rotating' = 'idle';
    draggedButtonLocation: ButtonLocation | null = null;
    initialSelectionAABB: AABB3D = { min: [0, 0, 0], max: [0, 0, 0] };
    initialCursorPosition: FloatPoint = [0, 0];

    private _hasActuallyMoved = false;
    private _objectMover: ObjectMover2D;
    hasDuplicatedSelection = false;
    isHovered = false;

    constructor(objectMover: ObjectMover2D) {
      super();
      this._objectMover = objectMover;

      for (const buttonLocation of buttonLocations) {
        const button = new gdjs.InGameEditor.ThreeSquare(
          0xffffff,
          1,
          0x6868e8,
          1
        );
        this.buttons[buttonLocation] = button;
        this.addChild(button);
      }
      this.rotationButton = new ThreeCircle(0xffffff, 1, 0x6868e8, 1);
      this.addChild(this.rotationButton);
      tagEditorHelper(this);
    }

    private update(
      aabb: AABB3D,
      camera3D: PIXI3D.Camera3D,
      layer: gdjs.RuntimeLayer,
      canvasHeight: float
    ) {
      const selectionStyle = checkHasTouchScreen()
        ? selectionStyleForTouch
        : selectionStyleForMouse;

      const minX = aabb.min[0];
      const minY = aabb.min[1];
      const maxX = aabb.max[0];
      const maxY = aabb.max[1];
      const centerX = (minX + maxX) / 2;
      const centerY = (minY + maxY) / 2;

      this.buttons[ButtonLocation.TopLeft].position.x = minX;
      this.buttons[ButtonLocation.TopLeft].position.y = minY;
      this.buttons[ButtonLocation.TopRight].position.x = maxX;
      this.buttons[ButtonLocation.TopRight].position.y = minY;
      this.buttons[ButtonLocation.BottomRight].position.x = maxX;
      this.buttons[ButtonLocation.BottomRight].position.y = maxY;
      this.buttons[ButtonLocation.BottomLeft].position.x = minX;
      this.buttons[ButtonLocation.BottomLeft].position.y = maxY;

      this.buttons[ButtonLocation.Top].position.x = centerX;
      this.buttons[ButtonLocation.Top].position.y = minY;
      this.buttons[ButtonLocation.Right].position.x = maxX;
      this.buttons[ButtonLocation.Right].position.y = centerY;
      this.buttons[ButtonLocation.Bottom].position.x = centerX;
      this.buttons[ButtonLocation.Bottom].position.y = maxY;
      this.buttons[ButtonLocation.Left].position.x = minX;
      this.buttons[ButtonLocation.Left].position.y = centerY;

      this.rotationButton.position.x = centerX;
      this.rotationButton.position.y = minY;

      const inverseWorldScale = layer
        .getRuntimeScene()
        .getRenderer3DInverseWorldScale();
      const aspect = layer.getWidth() / Math.max(1, layer.getHeight());
      let cameraFactor: float;
      const cameraForward = new PIXI3D.Vector3(0, 0, -1);
      const cameraToObject = new PIXI3D.Vector3();
      if (camera3D.mode !== 'orthographic') {
        cameraForward.applyQuaternion(camera3D.quaternion);
        cameraFactor =
          (196 * Math.tan((camera3D.fov * Math.PI) / 360)) /
          ((camera3D.zoom || 1) * canvasHeight);
      } else {
        cameraFactor =
          (2 * camera3D.orthographicSize) /
          Math.max(0.01, aspect) /
          (camera3D.zoom || 1);
      }
      const camRx = -gdjs.toRad(layer.getCameraRotationX());
      const camRy = gdjs.toRad(layer.getCameraRotationY());
      const camRz = gdjs.toRad(layer.getCameraRotation());
      for (const buttonLocation of buttonLocations) {
        const button = this.buttons[buttonLocation];

        let factor = cameraFactor;
        if (camera3D.mode !== 'orthographic') {
          cameraToObject
            .set(
              button.position.x * inverseWorldScale,
              -button.position.y * inverseWorldScale,
              0
            )
            .subtract(camera3D.position);
          factor = cameraFactor * cameraToObject.dot(cameraForward);
        }

        gdjs.Pixi3DTools.setNodeRotationZYX(button, camRx, camRy, camRz);

        const isCorner =
          (buttonLocation & (ButtonLocation.Left | ButtonLocation.Right)) > 0 &&
          (buttonLocation & (ButtonLocation.Top | ButtonLocation.Bottom)) > 0;
        const size = isCorner
          ? selectionStyle.bigButtonSize
          : selectionStyle.smallButtonSize;
        const scale = size * factor;
        button.scale.set(scale, scale, 1);

        const unitX =
          buttonLocation & ButtonLocation.Left
            ? -1
            : buttonLocation & ButtonLocation.Right
              ? 1
              : 0;
        const unitY =
          buttonLocation & ButtonLocation.Top
            ? -1
            : buttonLocation & ButtonLocation.Bottom
              ? 1
              : 0;
        const margin = selectionStyle.buttonPadding;
        button.position.x += unitX * (size / 2 + margin) * factor;
        button.position.y += unitY * (size / 2 + margin) * factor;
      }
      {
        const button = this.rotationButton;

        let factor = cameraFactor;
        if (camera3D.mode !== 'orthographic') {
          cameraToObject
            .set(
              button.position.x * inverseWorldScale,
              -button.position.y * inverseWorldScale,
              0
            )
            .subtract(camera3D.position);
          factor = cameraFactor * cameraToObject.dot(cameraForward);
        }

        gdjs.Pixi3DTools.setNodeRotationZYX(button, camRx, camRy, camRz);

        const size = selectionStyle.smallButtonSize;
        const scale = size * factor;
        button.scale.set(scale, scale, 1);

        const unitX = 0;
        const unitY = -1;
        const margin = selectionStyle.smallButtonSize * 4;
        button.position.x += unitX * (size / 2 + margin) * factor;
        button.position.y += unitY * (size / 2 + margin) * factor;
      }
    }

    step(editor: InGameEditor) {
      const currentScene = editor.getCurrentScene();
      if (!currentScene) {
        return;
      }
      const topVisibleLayer = editor.getTopVisibleLayer();
      if (!topVisibleLayer) {
        return;
      }
      const runtimeLayerRender = topVisibleLayer.getRenderer();
      const camera3D = runtimeLayerRender.getCamera3D();
      const world3DContainer = runtimeLayerRender.get3DRendererObject();
      if (!camera3D || !world3DContainer) {
        return;
      }
      {
        const selectionAABB = editor.getSelectionAABB();
        if (selectionAABB) {
          this.update(
            selectionAABB,
            camera3D,
            topVisibleLayer,
            editor.getRuntimeGame().getGameResolutionHeight()
          );
        }
      }

      const inputManager = editor.getRuntimeGame().getInputManager();
      const isLeftButtonPressed = inputManager.isMouseButtonPressed(0);

      let hoverredButtonLocation: ButtonLocation | null = null;
      let isRotationButtonHovered = false;
      let isAreaHovered = false;
      if (this.state === 'idle') {
        if (editor.getSelectedObjects().length > 0) {
          const buttonLocation = this._getButtonUnderCursor(editor);
          if (buttonLocation === ButtonLocation.Rotation) {
            isRotationButtonHovered = true;
            editor.setCursorIcon(
              `url("${getSvgIconUrl(editor.getRuntimeGame(), 'InGameEditor-rotate24_black')}"),auto`
            );
          } else if (buttonLocation !== null) {
            hoverredButtonLocation = buttonLocation;
            const isVertical =
              (buttonLocation &
                (ButtonLocation.Left | ButtonLocation.Right)) ===
              0;
            const isHorizontal =
              (buttonLocation &
                (ButtonLocation.Top | ButtonLocation.Bottom)) ===
              0;
            editor.setCursorIcon(
              isVertical
                ? 'ns-resize'
                : isHorizontal
                  ? 'ew-resize'
                  : !!(buttonLocation & ButtonLocation.Top) ===
                      !!(buttonLocation & ButtonLocation.Left)
                    ? 'nwse-resize'
                    : 'nesw-resize'
            );
          }
        }
        if (!hoverredButtonLocation && !isRotationButtonHovered) {
          const objectUnderCursor = editor.getObjectUnderCursor();
          if (objectUnderCursor) {
            // Allow to grab objects that are not selected.
            if (
              editor.isMouseLeftButtonJustPressed() &&
              !editor.isLeftMouseButtonCaptured() &&
              !isShiftPressed(inputManager) &&
              !editor.getSelectedObjects().includes(objectUnderCursor)
            ) {
              editor._selection.clear();
              editor._selection.add(objectUnderCursor);
            }
            isAreaHovered = true;
          }
        }
      }
      this.isHovered = !!hoverredButtonLocation || isRotationButtonHovered;
      const selectedObjects = editor.getSelectedObjects();
      if (selectedObjects.length === 0) {
        return;
      }

      if (!isLeftButtonPressed || editor.isLeftMouseButtonCaptured()) {
        if (this.state === 'idle') {
          return;
        }
        const changeHappened = this._objectMover.endMove();
        editor._sendSelectionUpdate({
          hasSelectedObjectBeenModified: changeHappened,
        });

        this.state = 'idle';
        this.draggedButtonLocation = null;
        this._hasActuallyMoved = false;
        return;
      }

      if (
        editor.isMouseLeftButtonJustPressed() &&
        !editor.isLeftMouseButtonCaptured()
      ) {
        this.state = 'idle';
        this.draggedButtonLocation = null;
        this._hasActuallyMoved = false;
        const selectionAABB = editor.getSelectionAABB();
        if (!selectionAABB) {
          return;
        }
        if (hoverredButtonLocation) {
          this.state = 'resizing';
          this.draggedButtonLocation = hoverredButtonLocation;
        } else if (isRotationButtonHovered) {
          this.state = 'rotating';
        } else if (isAreaHovered) {
          this.state = 'panning';
          this.hasDuplicatedSelection = false;
        }
        if (this.state !== 'idle') {
          this.initialCursorPosition[0] = gdjs.evtTools.input.getCursorX(
            currentScene,
            '',
            0
          );
          this.initialCursorPosition[1] = gdjs.evtTools.input.getCursorY(
            currentScene,
            '',
            0
          );
          this.initialSelectionAABB.min[0] = selectionAABB.min[0];
          this.initialSelectionAABB.min[1] = selectionAABB.min[1];
          this.initialSelectionAABB.max[0] = selectionAABB.max[0];
          this.initialSelectionAABB.max[1] = selectionAABB.max[1];
          this._objectMover.startMove();
        }
      }

      if (this.state === 'idle') {
        return;
      }
      editor.captureLeftMouseButton();
      const editorGrid = editor.getEditorGrid();
      if (this.state === 'panning') {
        // Only duplicate once the cursor has moved, to avoid silently
        // stacking a copy on the original with a Ctrl+click.
        if (
          isControlOrCmdPressed(inputManager) &&
          !this.hasDuplicatedSelection &&
          !editor._hasCursorStayedStillWhilePressed({ toleranceRadius: 3 })
        ) {
          editor._duplicateSelectedObjects();
          this.hasDuplicatedSelection = true;
        }

        const cursorX = gdjs.evtTools.input.getCursorX(currentScene, '', 0);
        const cursorY = gdjs.evtTools.input.getCursorY(currentScene, '', 0);
        const initialCursorX = this.initialCursorPosition[0];
        const initialCursorY = this.initialCursorPosition[1];

        let translationX = cursorX - initialCursorX;
        let translationY = cursorY - initialCursorY;

        this._hasActuallyMoved =
          this._hasActuallyMoved || translationX !== 0 || translationY !== 0;

        if (this._hasActuallyMoved) {
          if (editorGrid.isSnappingEnabled(inputManager)) {
            const initialSelectionLeft = this.initialSelectionAABB.min[0];
            const initialSelectionRight = this.initialSelectionAABB.max[0];
            const initialSelectionTop = this.initialSelectionAABB.min[1];
            const initialSelectionBottom = this.initialSelectionAABB.max[1];
            const initialSelectionCenterX =
              (initialSelectionLeft + initialSelectionRight) / 2;
            const initialSelectionCenterY =
              (initialSelectionTop + initialSelectionBottom) / 2;
            const magnetLeft = initialCursorX < initialSelectionCenterX;
            const magnetTop = initialCursorY < initialSelectionCenterY;

            const initialMagnetX = magnetLeft
              ? initialSelectionLeft
              : initialSelectionRight;
            const initialMagnetY = magnetTop
              ? initialSelectionTop
              : initialSelectionBottom;
            const magnetPosition: FloatPoint = [0, 0];
            magnetPosition[0] = initialMagnetX + translationX;
            magnetPosition[1] = initialMagnetY + translationY;
            editorGrid.roundPositionToGrid(
              magnetPosition,
              !editorGrid.isSnappingEnabled(inputManager)
            );
            translationX = magnetPosition[0] - initialMagnetX;
            translationY = magnetPosition[1] - initialMagnetY;
          }

          this._objectMover.translate(
            editor.getSelectedObjects() as Array<gdjs.RuntimeObject>,
            translationX,
            translationY
          );
        }
      } else if (this.state === 'resizing') {
        if (!this.draggedButtonLocation) {
          return;
        }
        const oldAABB = this.initialSelectionAABB;
        const newAABB: AABB3D = { min: [0, 0, 0], max: [0, 0, 0] };
        newAABB.min[0] = oldAABB.min[0];
        newAABB.min[1] = oldAABB.min[1];
        newAABB.max[0] = oldAABB.max[0];
        newAABB.max[1] = oldAABB.max[1];
        let totalDeltaX = 0;
        let totalDeltaY = 0;
        const cursorX = gdjs.evtTools.input.getCursorX(currentScene, '', 0);
        const cursorY = gdjs.evtTools.input.getCursorY(currentScene, '', 0);
        if (this.draggedButtonLocation & ButtonLocation.Left) {
          totalDeltaX = cursorX - this.initialCursorPosition[0];
          newAABB.min[0] = oldAABB.min[0] + totalDeltaX;
        } else if (this.draggedButtonLocation & ButtonLocation.Right) {
          totalDeltaX = cursorX - this.initialCursorPosition[0];
          newAABB.max[0] = oldAABB.max[0] + totalDeltaX;
        }
        if (this.draggedButtonLocation & ButtonLocation.Top) {
          totalDeltaY = cursorY - this.initialCursorPosition[1];
          newAABB.min[1] = oldAABB.min[1] + totalDeltaY;
        } else if (this.draggedButtonLocation & ButtonLocation.Bottom) {
          totalDeltaY = cursorY - this.initialCursorPosition[1];
          newAABB.max[1] = oldAABB.max[1] + totalDeltaY;
        }

        const grabbingRelativeX =
          this.draggedButtonLocation & ButtonLocation.Left
            ? 0
            : this.draggedButtonLocation & ButtonLocation.Right
              ? 1
              : 0.5;
        const grabbingRelativeY =
          this.draggedButtonLocation & ButtonLocation.Top
            ? 0
            : this.draggedButtonLocation & ButtonLocation.Bottom
              ? 1
              : 0.5;

        const initialSelectionAABB = this.initialSelectionAABB;
        const initialSelectionWidth =
          initialSelectionAABB.max[0] - initialSelectionAABB.min[0];
        const initialSelectionHeight =
          initialSelectionAABB.max[1] - initialSelectionAABB.min[1];
        const initialSelectionDepth =
          initialSelectionAABB.max[2] - initialSelectionAABB.min[2];

        // Round the grabbed handle position on the grid.
        const initialGrabbingX =
          initialSelectionAABB.min[0] +
          initialSelectionWidth * grabbingRelativeX;
        const initialGrabbingY =
          initialSelectionAABB.min[1] +
          initialSelectionHeight * grabbingRelativeY;
        let grabbingPositionX = initialGrabbingX + totalDeltaX;
        let grabbingPositionY = initialGrabbingY + totalDeltaY;

        if (editorGrid.isSnappingEnabled(inputManager)) {
          const grabbingPosition: FloatPoint = [
            grabbingPositionX,
            grabbingPositionY,
          ];
          editorGrid.roundPositionForResizing(grabbingPosition);
          grabbingPositionX = grabbingPosition[0];
          grabbingPositionY = grabbingPosition[1];
        } else {
          // Without a grid, the position is still rounded to the nearest pixel.
          grabbingPositionX = Math.round(grabbingPositionX);
          grabbingPositionY = Math.round(grabbingPositionY);
        }
        let roundedTotalDeltaX = grabbingPositionX - initialGrabbingX;
        let roundedTotalDeltaY = grabbingPositionY - initialGrabbingY;

        const canMoveOnX =
          (this.draggedButtonLocation &
            (ButtonLocation.Left | ButtonLocation.Right)) !==
          0;
        const canMoveOnY =
          (this.draggedButtonLocation &
            (ButtonLocation.Top | ButtonLocation.Bottom)) !==
          0;
        if (!canMoveOnX) {
          roundedTotalDeltaX = 0;
        }
        if (!canMoveOnY) {
          roundedTotalDeltaY = 0;
        }

        const isLeft = this.draggedButtonLocation & ButtonLocation.Left;
        const isTop = this.draggedButtonLocation & ButtonLocation.Top;

        // Flip the deltas to end up in the nominal case of a bottom-right grabbed node.
        // Because a negative deltaX on the left grabbing handle will make the width greater
        // as a positive deltaX on the right grabbing handle would do.
        const flippedTotalDeltaX = isLeft
          ? -roundedTotalDeltaX
          : roundedTotalDeltaX;
        const flippedTotalDeltaY = isTop
          ? -roundedTotalDeltaY
          : roundedTotalDeltaY;

        let scaleX =
          initialSelectionWidth !== 0
            ? (initialSelectionWidth + flippedTotalDeltaX) /
              initialSelectionWidth
            : flippedTotalDeltaX;
        let scaleY =
          initialSelectionHeight !== 0
            ? (initialSelectionHeight + flippedTotalDeltaY) /
              initialSelectionHeight
            : flippedTotalDeltaY;
        let scaleZ = 1;

        const hasRotatedInstance = areAnyInstancesNotStraight(
          editor.getSelectedObjects() as Array<gdjs.RuntimeObject>
        );
        const proportional = isShiftPressed(inputManager);

        // Applying a rotation then a scaling can result to
        // an affine transformation with a shear transformation - which we don't want.
        // If any instance is rotated, we keep the aspect ratio (i.e: force proportional resizing)
        // to ensure a transformation without any shear.
        if (proportional || hasRotatedInstance) {
          // Choose the axis where the selection is the biggest.
          // That way the cursor is always on one edge.
          if (
            !canMoveOnY ||
            (canMoveOnX &&
              flippedTotalDeltaX * initialSelectionHeight >
                flippedTotalDeltaY * initialSelectionWidth)
          ) {
            scaleY = scaleX;
            scaleZ = scaleX;
          } else {
            scaleX = scaleY;
            scaleZ = scaleY;
          }
        }

        // No negative scale because instances can't be mirrored.
        // Make the minimal selection size to 1 to avoid absorption.
        // If size is already 0, use a minimum scale to avoid negative scales.
        scaleX = Math.max(
          initialSelectionWidth !== 0 ? 1 / initialSelectionWidth : 0.00001,
          scaleX
        );
        scaleY = Math.max(
          initialSelectionHeight !== 0 ? 1 / initialSelectionHeight : 0.00001,
          scaleY
        );
        scaleZ = Math.max(
          initialSelectionDepth !== 0 ? 1 / initialSelectionDepth : 0.00001,
          scaleZ
        );

        const fixedPointX =
          initialSelectionAABB.max[0] -
          grabbingRelativeX * initialSelectionWidth;
        const fixedPointY =
          initialSelectionAABB.max[1] -
          grabbingRelativeY * initialSelectionHeight;

        this._hasActuallyMoved =
          this._hasActuallyMoved || scaleX !== 1 || scaleY !== 1;
        this._objectMover.resize(
          editor.getSelectedObjects() as Array<gdjs.RuntimeObject>,
          scaleX,
          scaleY,
          scaleZ,
          fixedPointX,
          fixedPointY
        );
      } else if (this.state === 'rotating') {
        const cursorX = gdjs.evtTools.input.getCursorX(currentScene, '', 0);
        const cursorY = gdjs.evtTools.input.getCursorY(currentScene, '', 0);

        const deltaX = cursorX - this.initialCursorPosition[0];
        const initialSelectionHeight =
          this.initialSelectionAABB.max[1] - this.initialSelectionAABB.min[1];
        const initialSelectionCenterX =
          (this.initialSelectionAABB.min[0] +
            this.initialSelectionAABB.max[0]) /
          2;
        const initialSelectionCenterY =
          (this.initialSelectionAABB.min[1] +
            this.initialSelectionAABB.max[1]) /
          2;
        // Because the button is on top, consider the initial rotation vector to
        // be directed to the top.
        const deltaY =
          cursorY - this.initialCursorPosition[1] - initialSelectionHeight / 2;

        // The grabbable handle for rotation is on top.
        // Initially, totalDelta = (0 , selectionAABB.height() / 2)
        // (see the affectation of totalDeltaY in the rotateBy method).
        // So the initial angle given by atan2 is -90.
        // 90 is added to start with a angle delta of 0.
        const angle = (Math.atan2(deltaY, deltaX) * 180) / Math.PI + 90;

        this._hasActuallyMoved = this._hasActuallyMoved || angle !== 0;
        this._objectMover.rotate(
          editor.getSelectedObjects() as Array<gdjs.RuntimeObject>,
          angle,
          initialSelectionCenterX,
          initialSelectionCenterY
        );
      }
      {
        const selectionAABB = editor.getSelectionAABB();
        if (!selectionAABB) {
          return;
        }
        this.update(
          selectionAABB,
          camera3D,
          topVisibleLayer,
          editor.getRuntimeGame().getGameResolutionHeight()
        );
      }
    }

    private _getButtonUnderCursor(
      editor: gdjs.InGameEditor
    ): ButtonLocation | null {
      const intersects = editor._raycastFromCursorOnTopLayer(this.children);
      for (const intersect of intersects) {
        for (const buttonLocation of buttonLocations) {
          const button = this.buttons[buttonLocation];

          if (intersect.object.parent === button) {
            return buttonLocation;
          }
        }
        if (intersect.object.parent === this.rotationButton) {
          return ButtonLocation.Rotation;
        }
      }
      return null;
    }

    hasActuallyMoved(): boolean {
      return this._hasActuallyMoved;
    }
  }

  export namespace InGameEditor {
    export class ThreeSquare extends PIXI3D.Container3D {
      private contourLine: PIXI3D.Mesh3D | null = null;
      private contourMaterial: PIXI3D.FlatMaterial | null = null;
      private fillMesh: PIXI3D.Mesh3D | null = null;
      private fillMaterial: PIXI3D.FlatMaterial | null = null;

      constructor(
        fillColor: PIXI.ColorSource | null,
        fillOpacity: number,
        strokeColor: PIXI.ColorSource | null,
        strokeOpacity: number
      ) {
        super();

        if (fillColor !== null && fillColor !== undefined) {
          this.fillMesh = this.getOrCreateFillMesh(fillColor, fillOpacity);
        }
        if (strokeColor !== null && strokeColor !== undefined) {
          this.contourLine = this.getOrCreateCountourLine(
            strokeColor,
            strokeOpacity
          );
        }
      }

      private getOrCreateFillMesh(
        fillColor: PIXI.ColorSource | null = null,
        fillOpacity: float = 0
      ): PIXI3D.Mesh3D {
        if (this.fillMesh) {
          return this.fillMesh;
        }
        const material = new PIXI3D.FlatMaterial({
          baseColor:
            fillColor !== null && fillColor !== undefined
              ? fillColor
              : 0xffffff,
          alpha: fillOpacity,
          alphaMode: 'blend',
          fog: false,
          doubleSided: true,
        });
        material.state.depthTest = false;
        material.state.depthMask = false;
        this.fillMaterial = material;
        const fillMesh = new PIXI3D.Mesh3D({
          geometry: new PIXI3D.PlaneGeometry({ width: 1, height: 1 }),
          material,
          castShadow: false,
          receiveShadow: false,
        });
        this.addChild(fillMesh);
        return fillMesh;
      }

      private getOrCreateCountourLine(
        strokeColor: PIXI.ColorSource | null = null,
        strokeOpacity: float = 0
      ): PIXI3D.Mesh3D {
        if (this.contourLine) {
          return this.contourLine;
        }
        const indices = new Uint16Array([0, 1, 1, 2, 2, 3, 3, 0]);
        const positions = new Float32Array([
          -0.5, -0.5, 0,
          0.5, -0.5, 0,
          0.5, 0.5, 0,
          -0.5, 0.5, 0,
        ]);

        const geometry = new PIXI3D.Geometry3D({
          positions,
          indices,
          topology: 'line-list',
        });
        const material = new PIXI3D.FlatMaterial({
          baseColor:
            strokeColor !== null && strokeColor !== undefined
              ? strokeColor
              : 0xffffff,
          alpha: strokeOpacity,
          alphaMode: 'blend',
          fog: false,
          doubleSided: true,
        });
        material.state.depthTest = false;
        material.state.depthMask = false;
        this.contourMaterial = material;

        const contourLine = new PIXI3D.Mesh3D({
          geometry,
          material,
          castShadow: false,
          receiveShadow: false,
        });
        this.addChild(contourLine);
        return contourLine;
      }

      setStrokeColor(strokeColor: PIXI.ColorSource | null): void {
        if (!strokeColor && strokeColor !== 0) {
          if (this.contourLine) {
            this.contourLine.geometry.destroy();
            if (this.contourMaterial) this.contourMaterial.destroy();
            this.contourLine.removeFromParent();
            this.contourLine = null;
            this.contourMaterial = null;
          }
          return;
        }
        this.getOrCreateCountourLine();
        if (this.contourMaterial) {
          this.contourMaterial.baseColor = strokeColor;
        }
      }

      setStrokeOpacity(strokeOpacity: float): void {
        this.getOrCreateCountourLine();
        if (this.contourMaterial) {
          this.contourMaterial.alpha = strokeOpacity;
        }
      }

      setFillColor(fillColor: PIXI.ColorSource | null): void {
        if (!fillColor && fillColor !== 0) {
          if (this.fillMesh) {
            this.fillMesh.geometry.destroy();
            if (this.fillMaterial) this.fillMaterial.destroy();
            this.fillMesh.removeFromParent();
            this.fillMesh = null;
            this.fillMaterial = null;
          }
          return;
        }
        this.getOrCreateFillMesh();
        if (this.fillMaterial) {
          this.fillMaterial.baseColor = fillColor;
        }
      }

      setFillOpacity(fillOpacity: float): void {
        this.getOrCreateFillMesh();
        if (this.fillMaterial) {
          this.fillMaterial.alpha = fillOpacity;
        }
      }
    }
  }

  class ThreeCircle extends PIXI3D.Container3D {
    constructor(
      fillColor: PIXI.ColorSource | null,
      fillOpacity: number,
      strokeColor: PIXI.ColorSource | null,
      strokeOpacity: number
    ) {
      super();

      const segmentCount = 16;
      if (fillColor !== null && fillColor !== undefined) {
        const positions = new Float32Array((segmentCount + 1) * 3);
        const indices = new Uint16Array(segmentCount * 3);
        for (let i = 0; i < segmentCount; i++) {
          const angle = (2 * Math.PI * i) / segmentCount;
          positions[(i + 1) * 3] = 0.5 * Math.cos(angle);
          positions[(i + 1) * 3 + 1] = 0.5 * Math.sin(angle);
          indices[i * 3] = 0;
          indices[i * 3 + 1] = i + 1;
          indices[i * 3 + 2] = i + 1 < segmentCount ? i + 2 : 1;
        }
        const material = new PIXI3D.FlatMaterial({
          baseColor: fillColor,
          alpha: fillOpacity,
          alphaMode: 'blend',
          fog: false,
          doubleSided: true,
        });
        material.state.depthTest = false;
        material.state.depthMask = false;
        const fillMesh = new PIXI3D.Mesh3D({
          geometry: new PIXI3D.Geometry3D({ positions, indices }),
          material,
          castShadow: false,
          receiveShadow: false,
        });
        this.addChild(fillMesh);
      }
      if (strokeColor !== null && strokeColor !== undefined) {
        const indices = new Uint16Array(segmentCount * 2);
        const positions = new Float32Array(segmentCount * 3);

        indices[0] = 0;
        for (let index = 1; index < segmentCount; index++) {
          indices[index * 2 - 1] = index;
          indices[index * 2] = index;
        }
        indices[indices.length - 1] = 0;

        for (let index = 0; index < segmentCount; index++) {
          const angle = (2 * Math.PI * index) / segmentCount;
          positions[index * 3] = 0.5 * Math.cos(angle);
          positions[index * 3 + 1] = 0.5 * Math.sin(angle);
        }

        const geometry = new PIXI3D.Geometry3D({
          positions,
          indices,
          topology: 'line-list',
        });
        const material = new PIXI3D.FlatMaterial({
          baseColor: strokeColor,
          alpha: strokeOpacity,
          alphaMode: 'blend',
          fog: false,
          doubleSided: true,
        });
        material.state.depthTest = false;
        material.state.depthMask = false;
        const contourLine = new PIXI3D.Mesh3D({
          geometry,
          material,
          castShadow: false,
          receiveShadow: false,
        });
        this.addChild(contourLine);
      }
    }
  }

  /**
   * The data of an object of an unknown type can be anything: for instance,
   * the data of a custom object has no `content`. The placeholder only needs
   * the dimensions of `content`, which are optional.
   */
  const toUnknownObjectData = (
    objectData: gdjs.Object3DData
  ): gdjs.Object3DData =>
    objectData.content
      ? objectData
      : { ...objectData, content: {} as gdjs.Object3DData['content'] };

  /**
   * A 3D object placeholder that is used as a fall back when the object type
   * is not known.
   */
  class UnknownRuntimeObject extends gdjs.RuntimeObject3D {
    _renderer: UnknownRuntimeObjectRenderer;

    constructor(
      instanceContainer: gdjs.RuntimeInstanceContainer,
      objectData: gdjs.Object3DData,
      instanceData?: InstanceData
    ) {
      super(instanceContainer, toUnknownObjectData(objectData), instanceData);
      this._renderer = new UnknownRuntimeObjectRenderer(
        this,
        instanceContainer
      );
    }

    override updateFromObjectData(
      oldObjectData: gdjs.Object3DData,
      newObjectData: gdjs.Object3DData
    ): boolean {
      return super.updateFromObjectData(
        toUnknownObjectData(oldObjectData),
        toUnknownObjectData(newObjectData)
      );
    }

    override getRenderer(): gdjs.RuntimeObject3DRenderer {
      return this._renderer;
    }

    override onDestroyed(): void {
      super.onDestroyed();
      this._renderer.onDestroyed();
    }
  }
  gdjs.registerObject(gdjs.inGameEditorUnknownObjectType, UnknownRuntimeObject);

  class UnknownRuntimeObjectRenderer extends gdjs.RuntimeObject3DRenderer {
    private _mesh3D: PIXI3D.Mesh3D;

    constructor(
      runtimeObject: UnknownRuntimeObject,
      instanceContainer: gdjs.RuntimeInstanceContainer
    ) {
      const cube = new PIXI3D.Mesh3D({
        geometry: new PIXI3D.CubeGeometry({ width: 1, height: 1, depth: 1 }),
        material: runtimeObject
          .getInstanceContainer()
          .getGame()
          .getImageManager()
          .getMaterial3D('', {
            useTransparentTexture: false,
            forceBasicMaterial: true,
            vertexColors: false,
          }),
      });
      super(runtimeObject, instanceContainer, cube);
      this._mesh3D = cube;
      this.updateSize();
      this.updatePosition();
      this.updateRotation();
    }

    onDestroyed(): void {
      this._mesh3D.removeFromParent();
      this._mesh3D.geometry.destroy();
    }
  }
}
