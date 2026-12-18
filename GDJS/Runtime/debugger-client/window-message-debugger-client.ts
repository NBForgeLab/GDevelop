namespace gdjs {
  const logger = new gdjs.Logger('Debugger client (window message)');

  /**
   * This debugger client connects to the parent window, exchanging
   * and receiving messages using `postMessage` and the `message` event listener.
   * @category Debugging > Debugger Client
   */
  export class WindowMessageDebuggerClient extends gdjs.AbstractDebuggerClient {
    _opener: Window | null = null;
    private startingGameView: MessagePort | null = null;

    onUncaughtException(exception: Error): void {
      if (this.startingGameView) {
        this.startingGameView.postMessage({ failed: String(exception) });
        this.startingGameView = null;
      }
      super.onUncaughtException(exception);
    }

    constructor(runtimeGame: RuntimeGame) {
      super(runtimeGame);

      // Opener is either the `opener` for popups, or the `parent` if the game
      // is running as an iframe (notably: in-game edition).
      this._opener = window.opener || null;
      if (!this._opener && window.parent !== window) {
        this._opener = window.parent;
      }

      if (!this._opener) {
        logger.info("`window.opener` not existing, the debugger won't work.");
        return;
      }

      window.addEventListener('message', (event) => {
        if (event.source !== this._opener) return;
        this.handleCommand(event.data);
      });

      // Connect as soon as the debugger exists, independently of window.load
      // and asset downloads. The channel is scoped to this document and run.
      const session = new URL(window.location.href).searchParams.get(
        'gameView'
      );
      if (session && window.parent !== window) {
        const channel = new MessageChannel();
        window.parent.postMessage({ type: 'gameViewReady', session }, '*', [
          channel.port2,
        ]);
        this.startingGameView = channel.port1;
        // Wait for the first scene. A startup exception terminates this
        // wait and is reported through the same private inspector channel.
        const start = () => {
          if (!this.startingGameView) return;
          if (
            runtimeGame._displayedLoadingScreen ||
            !runtimeGame.getSceneStack().getCurrentScene()
          ) {
            requestAnimationFrame(start);
            return;
          }
          new GameViewController(
            runtimeGame,
            this.startingGameView,
            this._hotReloader
          );
          this.startingGameView = null;
        };
        requestAnimationFrame(start);
      }

      // Tell the editor the game is alive as soon as the connection to it is set up.
      // This happens before any resource is loaded (which can take tens of seconds on a
      // slow device), so that a slow game is not mistaken for a frame that failed to load.
      // Deferred by a tick because the game is still being constructed at this point.
      setTimeout(() => this.sendRuntimeGameStatus(), 0);
    }

    protected _sendMessage(message: string) {
      if (!this._opener) return;

      try {
        this._opener.postMessage(message, '*');
      } catch (error) {
        this._originalConsole.warn(
          'Error while sending a message to the debugger:',
          error
        );
      }
    }
  }

  type GameTransform = {
    x: number;
    y: number;
    angle: number;
    z?: number;
    rotationX?: number;
    rotationY?: number;
    width?: number;
    height?: number;
    depth?: number;
  };
  type LiveEdit = {
    id: number;
    uuid: string;
    name: string;
    values: Partial<GameTransform>;
  };
  type GameCommand = {
    kind:
      | 'pause'
      | 'resume'
      | 'step'
      | 'reload'
      | 'edit'
      | 'ghost'
      | 'projectSelection'
      | 'pick'
      | 'speed'
      | 'camera'
      | 'resetCamera';
    id?: number;
    point?: { x: number; y: number };
    speed?: number;
    scene?: string;
    edits?: LiveEdit[];
    changedResourceNames?: string[];
    update?: {
      projectData: ProjectData;
      runtimeGameOptions: RuntimeGameOptions;
    };
    focus?: number[];
    angle?: number[];
    motion?: {
      lookX: number;
      lookY: number;
      orbit?: boolean;
      pan?: boolean;
      forward: number;
      right: number;
      up: number;
    };
  };

  // A render-only snapshot. Share immutable geometry, never materials, scripts or physics.
  function createDragGhost(source: PIXI3D.Container3D) {
    const material = new PIXI3D.FlatMaterial({
      baseColor: 0x46bfff,
      alpha: 0.25,
      alphaMode: 'blend',
      doubleSided: true,
    });
    // Bias coplanar faces behind the solid object during translations.
    material.state.polygonOffset = 2;
    const copy = (node: PIXI3D.Container3D): PIXI3D.Container3D => {
      const clone =
        node instanceof PIXI3D.Mesh3D && node.geometry
          ? new PIXI3D.Mesh3D({
              geometry: node.geometry,
              material,
              castShadow: false,
              receiveShadow: false,
            })
          : new PIXI3D.Container3D();
      clone.position.copyFrom(node.position);
      clone.scale.copyFrom(node.scale);
      clone.quaternion = node.quaternion;
      clone.origin.copyFrom(node.origin);
      for (const child of node.children)
        if (child.visible) clone.addChild(copy(child));
      return clone;
    };
    const root = copy(source);
    source.parent?.addChild(root);
    return () => {
      if (!root.destroyed)
        root.destroy({ children: true, geometry: false, material: false });
      material.destroy();
    };
  }

  function cameraPose(layer: RuntimeLayer) {
    return {
      x: layer.getCameraX(),
      y: layer.getCameraY(),
      z: layer.getCameraZ(null),
      rx: layer.getCameraRotationX(),
      ry: layer.getCameraRotationY(),
      rz: layer.getCameraRotation(),
      zoom: layer.getCameraZoom(),
    };
  }

  function captureCamera(layer: RuntimeLayer) {
    const { x, y, z, rx, ry, rz, zoom } = cameraPose(layer);
    return () => {
      layer.setCameraX(x);
      layer.setCameraY(y);
      if (layer.getCameraZoom() !== zoom) layer.setCameraZoom(zoom);
      if (layer.getRenderingType() === gdjs.RuntimeLayerRenderingType.THREE_D) {
        layer.setCameraZ(z, null);
        layer.setCameraRotationX(rx);
        layer.setCameraRotationY(ry);
        layer.setCameraRotation(rz);
      }
    };
  }

  // One channel per Game tab document. Only its embedding editor receives the
  // other port. Ordinary preview windows and exported games never create it.
  class GameViewController {
    private removeGhost: (() => void) | null = null;
    private clearGhost() {
      this.removeGhost?.();
      this.removeGhost = null;
    }
    private readonly cameraRestorers = new Map<RuntimeLayer, () => void>();
    private restoreCameras() {
      this.clearGhost();
      this.cameraRestorers.forEach((restore) => restore());
      this.cameraRestorers.clear();
    }
    private inspectedScene: RuntimeScene | null = null;
    private generation = 0;
    constructor(
      private game: RuntimeGame,
      private port: MessagePort,
      private reloader: HotReloader
    ) {
      // Coalesce edits in the IDE and serialize commands here so a step,
      // pause or resume cannot race a script replacement.
      let queue = Promise.resolve();
      port.onmessage = (e: MessageEvent<GameCommand>) => {
        queue = queue
          .then(() => this.receive(e.data))
          .catch((error) => {
            this.port.postMessage({
              failed: String(error),
              reloaded: e.data.kind === 'reload',
            });
          });
      };
      this.status();
    }
    private pick(scene: RuntimeScene, point: { x: number; y: number }) {
      const [x, y] = this.game
        .getRenderer()
        .convertPageToGameCoords(point.x, point.y);
      const layers: string[] = [];
      scene.getAllLayerNames(layers);
      const instances = scene.getAdhocListOfAllInstances();
      let nearest = Infinity;
      let picked: number | undefined;
      for (const name of layers.reverse()) {
        const layer = scene.getLayer(name);
        if (!layer.isVisible()) continue;
        const view = layer.getRenderer().getView3D();
        const members = instances.filter(
          (o) => o.getLayer() === name && !o.isHidden()
        );
        if (view) {
          const byRoot = new Map<PIXI3D.Container3D, RuntimeObject>();
          for (const o of members) {
            const root = o.get3DRendererObject();
            if (root) byRoot.set(root, o);
          }
          const hit = gdjs.Pixi3DTools.raycastMeshes(
            view.screenToRay({ x, y }),
            Array.from(byRoot.keys())
          )[0];
          if (!hit || hit.distance >= nearest) continue;
          let node: PIXI3D.Container3D | null = hit.object;
          while (node && !byRoot.has(node)) node = node.parent;
          if (node) {
            picked = byRoot.get(node)!.getUniqueId();
            nearest = hit.distance;
          }
        } else {
          const [px, py] = layer.convertCoords(x, y, 0, [0, 0]);
          const found = members
            .sort((a, b) => b.getZOrder() - a.getZOrder())
            .find((o) => o.insideObject(px, py));
          if (found) return picked ?? found.getUniqueId();
        }
      }
      return picked;
    }
    // Project only the inspected instance, in CSS pixels relative to the Game iframe.
    private projectSelection(scene: RuntimeScene, id?: number) {
      const o = id === undefined ? undefined : this.pausedObjects.get(id);
      if (!o || o.isHidden() || !gdjs.Base3DHandler.is3D(o)) return null;
      const layer = scene.getLayer(o.getLayer());
      const view = layer.getRenderer().getView3D();
      const node = o.get3DRendererObject();
      if (!view || !node || !layer.isVisible()) return null;
      const renderer = this.game.getRenderer();
      const [x0, y0] = renderer.convertPageToGameCoords(0, 0);
      const [x1, y1] = renderer.convertPageToGameCoords(1, 1);
      if (x1 === x0 || y1 === y0) return null;
      const scale = scene.getRenderer3DInverseWorldScale();
      const project = (p: PIXI3D.Vector3) => {
        const pt = view.worldToScreen({
          x: p.x * scale,
          y: -p.y * scale,
          z: p.z * scale,
        });
        return pt && [(pt.x - x0) / (x1 - x0), (pt.y - y0) / (y1 - y0)];
      };
      const size = [o.getWidth(), o.getHeight(), o.getDepth()];
      const pivot = [
        o.getCenterX(),
        o.getCenterY(),
        'getCenterZ' in o && typeof o.getCenterZ === 'function'
          ? o.getCenterZ()
          : o.getCenterZInScene() - o.getZ(),
      ];
      const signs = [node.scale.x, node.scale.y, node.scale.z].map(Math.sign);
      const corners = Array.from({ length: 8 }, (_, bits) => {
        const offsets = size.map(
          (n, i) =>
            ((!!(bits & (1 << i)) !== signs[i] < 0 ? n : 0) - pivot[i]) *
            signs[i]
        );
        return new PIXI3D.Vector3(offsets[0], offsets[1], offsets[2])
          .applyQuaternion(node.quaternion)
          .add(node.position);
      });
      const middle = corners[0].clone().add(corners[7]).multiplyScalar(0.5);
      const origin = project(middle);
      if (!origin) return null;
      const camera = view.camera;
      const point = (p: { x: number; y: number; z: number }) => [p.x, p.y, p.z];
      const right = new PIXI3D.Vector3(
        layer.getCameraRightX(),
        layer.getCameraRightY(),
        layer.getCameraRightZ()
      );
      const screenRight = project(middle.clone().add(right));
      if (!screenRight) return null;
      const pixelsPerUnit = Math.hypot(
        screenRight[0] - origin[0],
        screenRight[1] - origin[1]
      );
      if (!(pixelsPerUnit > 0)) return null;
      const eye = [
        camera.position.x / scale,
        -camera.position.y / scale,
        camera.position.z / scale,
      ];
      const basis = [
        [1, 0, 0],
        [0, 1, 0],
        [0, 0, 1],
      ].map(([x, y, z]) =>
        point(new PIXI3D.Vector3(x, y, z).applyQuaternion(node.quaternion))
      );
      return {
        id,
        origin,
        pixelsPerUnit,
        basis,
        cameraZoom: layer.getCameraZoom(),
        cameraEye: camera.mode === 'orthographic' ? undefined : eye,
        center: point(middle),
        pivot: point(node.position),
        pivotScreen: project(
          new PIXI3D.Vector3(node.position.x, node.position.y, node.position.z)
        ),
        worldCorners: corners.map(point),
        viewport: [
          this.game.getGameResolutionWidth() / (x1 - x0),
          this.game.getGameResolutionHeight() / (y1 - y0),
        ],
        right: [
          layer.getCameraRightX(),
          layer.getCameraRightY(),
          layer.getCameraRightZ(),
        ],
        up: [layer.getCameraUpX(), layer.getCameraUpY(), layer.getCameraUpZ()],
        forward: [
          layer.getCameraForwardX(),
          layer.getCameraForwardY(),
          layer.getCameraForwardZ(),
        ],
        corners: corners.map(project),
      };
    }

    // Only a full status (pause, step, reload or resume) invalidates identity.
    // Edits are serialized on the same channel and cannot advance simulation.
    private readonly pausedObjects = new Map<number, RuntimeObject>();
    private describe(o: RuntimeObject) {
      return {
        name: o.getName(),
        uuid: o.persistentUuid,
        id: o.getUniqueId(),
        values: {
          x: o.getX(),
          y: o.getY(),
          angle: o.getAngle(),
          ...(o.setWidth !== gdjs.RuntimeObject.prototype.setWidth
            ? { width: o.getWidth() }
            : {}),
          ...(o.setHeight !== gdjs.RuntimeObject.prototype.setHeight
            ? { height: o.getHeight() }
            : {}),
          ...(gdjs.Base3DHandler.is3D(o)
            ? {
                z: o.getZ(),
                depth: o.getDepth(),
                rotationX: o.getRotationX(),
                rotationY: o.getRotationY(),
              }
            : {}),
        },
      };
    }

    private status(picked?: number) {
      const scene = this.game.getSceneStack().getCurrentScene();
      if (!scene) return;
      if (this.inspectedScene !== scene) {
        this.inspectedScene = scene;
        this.generation++;
        this.cameraRestorers.clear();
      }
      this.pausedObjects.clear();
      if (this.game.isPaused()) {
        for (const object of scene.getAdhocListOfAllInstances())
          this.pausedObjects.set(object.getUniqueId(), object);
      }
      this.port.postMessage({
        scene: scene.getName(),
        generation: this.generation,
        picked,
        paused: this.game.isPaused(),
        objects: Array.from(this.pausedObjects.values(), (o) =>
          this.describe(o)
        ),
      });
    }
    private async receive(command: GameCommand) {
      if (command.kind === 'reload' && command.update) {
        // Let authored camera edits update the game's pose while preserving
        // the inspection pose only for layers which survived the reload.
        const scene = this.game.getSceneStack().getCurrentScene();
        const inspection = Array.from(this.cameraRestorers.keys(), (layer) => ({
          layer,
          apply: captureCamera(layer),
        }));
        this.restoreCameras();
        let logs: HotReloaderLog[];
        try {
          logs = await this.reloader.hotReload({
            ...command.update,
            shouldReloadResources: false,
            changedResourceNames: command.changedResourceNames,
          });
        } finally {
          if (
            scene &&
            scene === this.game.getSceneStack().getCurrentScene() &&
            this.game.isPaused()
          ) {
            for (const { layer, apply } of inspection) {
              if (
                !scene.hasLayer(layer.getName()) ||
                scene.getLayer(layer.getName()) !== layer
              )
                continue;
              this.cameraRestorers.set(layer, captureCamera(layer));
              apply();
            }
          }
        }
        const failed = logs
          .filter((log) => log.kind === 'fatal' || log.kind === 'error')
          .map((log) => log.message)
          .join('\n');
        this.status();
        this.port.postMessage({ reloaded: true, failed });
        return;
      }
      const stack = this.game.getSceneStack();
      const scene = stack.getCurrentScene();
      if (!scene || this.game._displayedLoadingScreen) return;
      const { kind, edits, motion } = command;
      if (kind === 'resume' || kind === 'step' || kind === 'resetCamera') {
        this.restoreCameras();
      }
      if (kind === 'ghost') {
        this.clearGhost();
        if (command.id !== undefined && this.game.isPaused()) {
          const node = this.pausedObjects
            .get(command.id)
            ?.get3DRendererObject();
          if (node) this.removeGhost = createDragGhost(node);
        }
        return;
      }
      if (kind === 'projectSelection') {
        this.port.postMessage({
          projection: this.game.isPaused()
            ? this.projectSelection(scene, command.id)
            : null,
        });
        return;
      }
      if (kind === 'pick' && command.point && this.game.isPaused()) {
        this.status(this.pick(scene, command.point));
        return;
      }
      if (
        kind === 'speed' &&
        command.speed !== undefined &&
        [0.25, 0.5, 1, 2].includes(command.speed)
      ) {
        scene.getTimeManager().setTimeScale(command.speed);
      }
      if (kind === 'pause') this.game.pause(true);
      if (kind === 'resume') this.game.pause(false);
      if (kind === 'step' && this.game.isPaused()) {
        stack.step(1000 / 60);
        this.game.getInputManager().onFrameEnded();
      }
      if (kind === 'camera' && motion && this.game.isPaused()) {
        const { lookX, lookY, forward, right, up, pan, orbit } = motion;
        if (![lookX, lookY, forward, right, up].every(Number.isFinite)) return;
        const names: string[] = [];
        scene.getAllLayerNames(names);
        const selected =
          command.id === undefined
            ? undefined
            : this.pausedObjects.get(command.id);
        const layer =
          selected && gdjs.Base3DHandler.is3D(selected)
            ? scene.getLayer(selected.getLayer())
            : names
                .map((n) => scene.getLayer(n))
                .find(
                  (l) =>
                    l.getRenderingType() ===
                    gdjs.RuntimeLayerRenderingType.THREE_D
                ) || scene.getLayer('');
        const spatial =
          layer.getRenderingType() === gdjs.RuntimeLayerRenderingType.THREE_D;
        const { x, y, z, rx, rz, zoom } = cameraPose(layer);
        if (!this.cameraRestorers.has(layer))
          this.cameraRestorers.set(layer, captureCamera(layer));
        if (
          spatial &&
          command.focus &&
          (command.focus.length === 3 || command.focus.length === 4) &&
          command.focus.every(Number.isFinite)
        ) {
          if (
            command.angle?.length === 3 &&
            command.angle.every(Number.isFinite)
          ) {
            layer.setCameraRotationX(command.angle[0]);
            layer.setCameraRotationY(command.angle[1]);
            layer.setCameraRotation(command.angle[2]);
          }
          if (command.focus.length === 4) layer.setCameraZoom(command.focus[3]);
          layer.setCameraX(command.focus[0]);
          layer.setCameraY(command.focus[1]);
          layer.setCameraZ(command.focus[2], null);
          this.status();
          return;
        }
        if (spatial) {
          const pivot =
            orbit && selected && gdjs.Base3DHandler.is3D(selected)
              ? [
                  selected.getCenterXInScene(),
                  selected.getCenterYInScene(),
                  selected.getCenterZInScene(),
                ]
              : null;
          const position = [x, y, z];
          const basis = () => [
            [
              layer.getCameraRightX(),
              layer.getCameraRightY(),
              layer.getCameraRightZ(),
            ],
            [layer.getCameraUpX(), layer.getCameraUpY(), layer.getCameraUpZ()],
            [
              layer.getCameraForwardX(),
              layer.getCameraForwardY(),
              layer.getCameraForwardZ(),
            ],
          ];
          // Preserve the pivot's camera-space coordinates during an orbit.
          const offset =
            pivot &&
            basis().map((axis) =>
              axis.reduce((sum, v, i) => sum + v * (position[i] - pivot[i]), 0)
            );
          if (!pan) {
            if (lookX) layer.setCameraRotation(rz + lookX);
            if (lookY)
              layer.setCameraRotationX(Math.max(0, Math.min(180, rx + lookY)));
          }
          const [side, vertical, direction] = basis();
          const next = position.map((value, i) => {
            if (pivot && offset)
              return (
                pivot[i] +
                side[i] * offset[0] +
                vertical[i] * offset[1] +
                direction[i] * offset[2]
              );
            if (pan)
              return (
                value + ((vertical[i] * lookY - side[i] * lookX) * 5) / zoom
              );
            return (
              value +
              direction[i] * forward +
              side[i] * right +
              (i === 2 ? up : 0)
            );
          });
          layer.setCameraX(next[0]);
          layer.setCameraY(next[1]);
          layer.setCameraZ(next[2], null);
        } else {
          layer.setCameraX(x + (right + lookX * 5) / zoom);
          layer.setCameraY(y + (lookY * 5 - up) / zoom);
          layer.setCameraZoom(Math.max(0.01, zoom * Math.exp(forward / 500)));
        }
        if (command.id !== undefined)
          this.port.postMessage({
            projection: this.projectSelection(scene, command.id),
          });
        return;
      }
      if (
        edits &&
        command.scene === scene.getName() &&
        kind === 'edit' &&
        this.game.isPaused() &&
        this.inspectedScene === scene
      ) {
        const edited = [];
        for (const { id, name, values: v } of edits) {
          const o = this.pausedObjects.get(id);
          if (
            !o ||
            o.getName() !== name ||
            !Object.values(v).every(Number.isFinite)
          )
            continue;
          if (v.x !== undefined) o.setX(v.x);
          if (v.y !== undefined) o.setY(v.y);
          if (v.angle !== undefined) o.setAngle(v.angle);
          if (v.width !== undefined && v.width > 0) o.setWidth(v.width);
          if (v.height !== undefined && v.height > 0) o.setHeight(v.height);
          if (gdjs.Base3DHandler.is3D(o)) {
            if (v.depth !== undefined && v.depth > 0) o.setDepth(v.depth);
            if (v.z !== undefined) o.setZ(v.z);
            if (v.rotationX !== undefined) o.setRotationX(v.rotationX);
            if (v.rotationY !== undefined) o.setRotationY(v.rotationY);
          }
          edited.push(this.describe(o));
        }
        if (edited.length === edits.length) {
          this.port.postMessage({
            edited,
            generation: this.generation,
            projection: this.projectSelection(scene, command.id),
          });
          return;
        }
      }
      this.status();
    }
  }

  // Register the class to let the engine use it.
  gdjs.DebuggerClient = WindowMessageDebuggerClient;
}
