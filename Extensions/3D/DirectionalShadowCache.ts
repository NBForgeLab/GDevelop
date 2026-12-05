namespace gdjs {
  type ShadowRender = THREE.WebGLRenderer['shadowMap']['render'];
  type ShadowCacheRegistration = {
    caches: Map<THREE.Light, DirectionalShadowCache>;
    frame: ShadowFrameTiming;
    dispose: () => void;
  };
  type ShadowFrameTiming = {
    start: number;
    previousCpuMs: number;
    budgetMs: number;
    prefetched: boolean;
  };
  type ShadowBounds = [number, number, number, number, number, number];
  type ShadowCaster = {
    mesh: THREE.Mesh;
    matrix: THREE.Matrix4;
    geometry: THREE.BufferGeometry;
    material: THREE.Material;
    position: THREE.BufferAttribute | THREE.InterleavedBufferAttribute;
    positionVersion: number;
    index: THREE.BufferAttribute | null;
    indexVersion: number;
    drawStart: number;
    drawCount: number;
    side: THREE.Side;
    shadowSide: THREE.Side | null;
    frustumCulled: boolean;
    frame: number;
    stillFrames: number;
    staticHint: boolean;
    bounds: ShadowBounds | null;
  };

  const areMatrixElementsEqual = (
    a: ArrayLike<number>,
    b: ArrayLike<number>
  ): boolean =>
    // Check translation first since moving objects almost always change position.
    a[12] === b[12] &&
    a[13] === b[13] &&
    a[14] === b[14] &&
    a[0] === b[0] &&
    a[1] === b[1] &&
    a[2] === b[2] &&
    a[3] === b[3] &&
    a[4] === b[4] &&
    a[5] === b[5] &&
    a[6] === b[6] &&
    a[7] === b[7] &&
    a[8] === b[8] &&
    a[9] === b[9] &&
    a[10] === b[10] &&
    a[11] === b[11] &&
    a[15] === b[15];
  type ShadowTile = {
    target: THREE.WebGLRenderTarget | null;
    near: number;
    span: number;
    x: number;
    y: number;
    prefetched?: boolean;
  };

  /**
   * Caches static directional-light depth on a world-space texel grid. In the
   * ordinary shadow pass, copy the visible rectangles and rebase their depth
   * to the moving shadow camera before Three draws the dynamic casters.
   */
  export class DirectionalShadowCache {
    private static readonly _staticCasters = new WeakSet<THREE.Object3D>();
    private static readonly _renderers = new WeakMap<
      THREE.WebGLRenderer,
      ShadowCacheRegistration
    >();
    private readonly _casters = new Map<THREE.Mesh, ShadowCaster>();
    private readonly _geometryBounds = new WeakMap<
      THREE.BufferAttribute | THREE.InterleavedBufferAttribute,
      { version: number; box: THREE.Box3 }
    >();
    private readonly _tiles = new Map<string, ShadowTile>();
    private readonly _right = new THREE.Vector3();
    private readonly _up = new THREE.Vector3();
    private readonly _back = new THREE.Vector3();
    private readonly _axis = new THREE.Vector3();
    private readonly _center = new THREE.Vector3();
    private readonly _halfSize = new THREE.Vector3();
    private readonly _tempPoint = new THREE.Vector3();
    private readonly _traversalStack: THREE.Object3D[] = [];
    private readonly _staticCastersList: ShadowCaster[] = [];
    private readonly _tileLight = new THREE.DirectionalLight();
    private readonly _tileScene = new THREE.Scene();
    private readonly _composite = new THREE.Scene();
    private readonly _compositeCamera = new THREE.Camera();
    private readonly _quad = new THREE.PlaneGeometry(2, 2);
    private readonly _stats = {
      cachedPasses: 0,
      fallbackPasses: 0,
      renderedTiles: 0,
      reusedTiles: 0,
      offGridPasses: 0,
      warmingPasses: 0,
      nearPlaneDemotions: 0,
      prefetchedTiles: 0,
      prefetchHits: 0,
    };
    private _enabled = false;
    private _frame = 0;
    private _width = 0;
    private _texel = 0;
    private _tileSize = 0;
    private _layers = 0;
    private _previousX = NaN;
    private _previousY = NaN;
    private _lastTileCpuMs = 0;

    constructor(
      private readonly _renderer: THREE.WebGLRenderer,
      private readonly _light: THREE.DirectionalLight
    ) {
      this._tileLight.castShadow = true;
    }

    static getStats(
      renderer: THREE.WebGLRenderer,
      light: THREE.DirectionalLight
    ) {
      return this._renderers.get(renderer)?.caches.get(light)?.getStats();
    }

    /** Skip the initial stationary observation for a known static caster. */
    static setStaticCaster(object: THREE.Object3D, enabled: boolean) {
      if (enabled) this._staticCasters.add(object);
      else this._staticCasters.delete(object);
    }

    static beginFrame(renderer: THREE.WebGLRenderer, budgetMs: number) {
      const frame = this._renderers.get(renderer)?.frame;
      if (!frame) return;
      frame.start = performance.now();
      frame.budgetMs = budgetMs;
      frame.prefetched = false;
      return frame;
    }

    static endFrame(frame: ShadowFrameTiming | undefined) {
      if (!frame) return;
      frame.previousCpuMs = performance.now() - frame.start;
      frame.start = NaN;
    }

    /**
     * Supply per-frame CPU timing and budget from the host game loop so
     * look-ahead tile prefetching only runs when there is spare CPU headroom.
     */
    setFrameTiming(start: number, previousCpuMs: number, budgetMs: number) {
      const frame = DirectionalShadowCache._renderers.get(
        this._renderer
      )?.frame;
      if (!frame) return;
      if (frame.start !== start) {
        frame.start = start;
        frame.prefetched = false;
      }
      frame.previousCpuMs = previousCpuMs;
      frame.budgetMs = budgetMs;
    }

    getStats() {
      return { ...this._stats };
    }

    setEnabled(enabled: boolean) {
      if (enabled === this._enabled) return;
      this._enabled = enabled;
      const renderer = this._renderer;
      if (enabled) {
        let registration = DirectionalShadowCache._renderers.get(renderer);
        if (!registration) {
          registration = DirectionalShadowCache._register(renderer);
          DirectionalShadowCache._renderers.set(renderer, registration);
        }
        registration.caches.set(this._light, this);
      } else {
        const registration = DirectionalShadowCache._renderers.get(renderer)!;
        registration.caches.delete(this._light);
        if (!registration.caches.size) {
          registration.dispose();
          DirectionalShadowCache._renderers.delete(renderer);
        }
        this._clear();
        this._casters.clear();
      }
    }

    private static _register(
      renderer: THREE.WebGLRenderer
    ): ShadowCacheRegistration {
      const caches = new Map<THREE.Light, DirectionalShadowCache>();
      const wrapShadowPass = () => {
        const shadowMap = renderer.shadowMap;
        const originalRender = shadowMap.render;
        const render: ShadowRender = originalRender.bind(shadowMap);
        const wrapped: ShadowRender = (lights, scene, camera) => {
          const cache = lights.length === 1 && caches.get(lights[0]);
          if (!cache || !cache._render(render, scene, camera)) {
            render(lights, scene, camera);
          }
        };
        shadowMap.render = wrapped;
        return () => {
          if (shadowMap.render === wrapped) shadowMap.render = originalRender;
        };
      };
      let restoreShadowPass = wrapShadowPass();
      // Three recreates its shadow mapper before this listener runs.
      const onContextRestored = () => {
        for (const cache of caches.values()) cache._clear();
        restoreShadowPass();
        restoreShadowPass = wrapShadowPass();
      };
      renderer.domElement.addEventListener(
        'webglcontextrestored',
        onContextRestored
      );
      return {
        caches,
        frame: {
          start: NaN,
          previousCpuMs: Infinity,
          budgetMs: 0,
          prefetched: false,
        },
        dispose: () => {
          renderer.domElement.removeEventListener(
            'webglcontextrestored',
            onContextRestored
          );
          restoreShadowPass();
        },
      };
    }

    dispose() {
      this.setEnabled(false);
      this._quad.dispose();
      for (const child of this._composite.children) {
        (
          child as THREE.Mesh<THREE.BufferGeometry, THREE.ShaderMaterial>
        ).material.dispose();
      }
      this._composite.clear();
      this._tileScene.clear();
    }

    private _clear = () => {
      for (const tile of this._tiles.values()) tile.target?.dispose();
      this._tiles.clear();
      this._tileScene.clear();
      this._traversalStack.length = 0;
      this._staticCastersList.length = 0;
      this._previousX = this._previousY = NaN;
    };

    private _invalidate(bounds: ShadowBounds | null) {
      if (!bounds) return;
      const size = this._tileSize * this._texel;
      for (const [key, tile] of this._tiles) {
        if (
          bounds[0] <= tile.x + size &&
          bounds[1] >= tile.x &&
          bounds[2] <= tile.y + size &&
          bounds[3] >= tile.y
        ) {
          tile.target?.dispose();
          this._tiles.delete(key);
        }
      }
    }

    private _projectBounds(mesh: THREE.Mesh, box: THREE.Box3): ShadowBounds {
      const half = box.getSize(this._halfSize).multiplyScalar(0.5);
      const center = box.getCenter(this._center).applyMatrix4(mesh.matrixWorld);
      const m = mesh.matrixWorld.elements;
      const extent = ({ x, y, z }: THREE.Vector3) =>
        Math.abs(x * m[0] + y * m[1] + z * m[2]) * half.x +
        Math.abs(x * m[4] + y * m[5] + z * m[6]) * half.y +
        Math.abs(x * m[8] + y * m[9] + z * m[10]) * half.z;
      const x = center.dot(this._right);
      const y = center.dot(this._up);
      const z = center.dot(this._back);
      const dx = extent(this._right),
        dy = extent(this._up),
        dz = extent(this._back);
      return [x - dx, x + dx, y - dy, y + dy, z - dz, z + dz];
    }

    private _collect(scene: THREE.Scene, camera: THREE.Camera): ShadowCaster[] {
      const staticCasters = this._staticCastersList;
      staticCasters.length = 0;
      const frame = ++this._frame;
      const stack = this._traversalStack;
      stack.length = 0;
      if (scene.visible) stack.push(scene);
      const cameraLayers = camera.layers;
      const defaultOnBeforeShadow = THREE.Object3D.prototype.onBeforeShadow;
      const defaultOnAfterShadow = THREE.Object3D.prototype.onAfterShadow;

      while (stack.length > 0) {
        const object = stack.pop()!;
        const children = object.children;
        for (let i = children.length - 1; i >= 0; i--) {
          const child = children[i];
          if (child.visible) stack.push(child);
        }
        const mesh = object as THREE.Mesh & {
          isInstancedMesh?: boolean;
          isBatchedMesh?: boolean;
          isSkinnedMesh?: boolean;
        };
        if (
          !mesh.isMesh ||
          !mesh.castShadow ||
          !mesh.layers.test(cameraLayers)
        ) {
          continue;
        }
        const material = mesh.material;
        const surface = material as THREE.MeshStandardMaterial;
        const geometry = mesh.geometry;
        const position = geometry.attributes.position as
          | (THREE.BufferAttribute & {
              isBufferAttribute?: boolean;
              isInterleavedBufferAttribute?: boolean;
            })
          | (THREE.InterleavedBufferAttribute & {
              isBufferAttribute?: boolean;
              isInterleavedBufferAttribute?: boolean;
            })
          | undefined;
        // Deformed geometry, programmable depth, and alpha/displacement
        // dependencies remain in the normal shadow pass.
        if (
          mesh.type !== 'Mesh' ||
          mesh.isInstancedMesh ||
          mesh.isBatchedMesh ||
          mesh.isSkinnedMesh ||
          !position ||
          (!position.isBufferAttribute &&
            !position.isInterleavedBufferAttribute) ||
          Array.isArray(material) ||
          !material.visible ||
          material.transparent ||
          material.alphaTest ||
          material.alphaToCoverage ||
          surface.displacementMap ||
          surface.wireframe ||
          geometry.morphAttributes.position?.length ||
          mesh.customDepthMaterial ||
          mesh.onBeforeShadow !== defaultOnBeforeShadow ||
          mesh.onAfterShadow !== defaultOnAfterShadow
        ) {
          continue;
        }
        const positionVersion = position.isInterleavedBufferAttribute
          ? (position as THREE.InterleavedBufferAttribute).data.version
          : (position as THREE.BufferAttribute).version;
        const indexVersion = geometry.index?.version ?? -1;
        const staticHint = DirectionalShadowCache._staticCasters.has(mesh);
        let caster = this._casters.get(mesh);
        if (
          !caster ||
          caster.staticHint !== staticHint ||
          caster.geometry !== geometry ||
          caster.material !== material ||
          caster.position !== position ||
          caster.positionVersion !== positionVersion ||
          caster.index !== geometry.index ||
          caster.indexVersion !== indexVersion ||
          caster.drawStart !== geometry.drawRange.start ||
          caster.drawCount !== geometry.drawRange.count ||
          caster.side !== material.side ||
          caster.shadowSide !== material.shadowSide ||
          caster.frustumCulled !== mesh.frustumCulled ||
          !areMatrixElementsEqual(
            caster.matrix.elements,
            mesh.matrixWorld.elements
          )
        ) {
          this._invalidate(caster?.bounds || null);
          const skipObservation = staticHint && !caster?.staticHint;
          caster = {
            mesh,
            matrix: mesh.matrixWorld.clone(),
            geometry,
            material,
            position,
            positionVersion,
            index: geometry.index,
            indexVersion,
            drawStart: geometry.drawRange.start,
            drawCount: geometry.drawRange.count,
            side: material.side,
            shadowSide: material.shadowSide,
            frustumCulled: mesh.frustumCulled,
            frame,
            stillFrames: skipObservation ? 15 : 0,
            staticHint,
            bounds: null,
          };
          this._casters.set(mesh, caster);
        }
        caster.frame = frame;
        if (++caster.stillFrames === 16) {
          // GLTF clones share vertex buffers. Bound each buffer once per
          // revision, even when many instances become stationary together.
          let bounds = this._geometryBounds.get(position);
          if (bounds?.version !== positionVersion) {
            const box = new THREE.Box3();
            const point = this._tempPoint;
            for (let i = 0; i < position.count; i++) {
              box.expandByPoint(
                point.set(position.getX(i), position.getY(i), position.getZ(i))
              );
            }
            bounds = { version: positionVersion, box };
            this._geometryBounds.set(position, bounds);
          }
          if (!bounds.box.isEmpty()) {
            const projected = this._projectBounds(mesh, bounds.box);
            const tileWidth = this._tileSize * this._texel;
            // Very wide meshes (such as the ground plane) are cheaper to draw
            // once and their bounds would invalidate many tiles when clipped.
            if (
              projected[1] - projected[0] < tileWidth &&
              projected[3] - projected[2] < tileWidth
            ) {
              caster.bounds = projected;
              this._invalidate(projected);
            }
          }
        }
        if (caster.bounds) staticCasters.push(caster);
      }
      for (const [mesh, caster] of this._casters) {
        if (caster.frame !== frame) {
          this._invalidate(caster.bounds);
          this._casters.delete(mesh);
        }
      }
      return staticCasters;
    }

    private _buildTile(
      render: ShadowRender,
      camera: THREE.Camera,
      tileX: number,
      tileY: number,
      staticCasters: ShadowCaster[]
    ): ShadowTile {
      const size = this._tileSize * this._texel;
      const x = tileX * size;
      const y = tileY * size;
      let nearest = -Infinity;
      let farthest = Infinity;
      let casters = 0;
      for (let i = 0; i < staticCasters.length; i++) {
        const caster = staticCasters[i];
        const box = caster.bounds!;
        if (
          box[0] <= x + size &&
          box[1] >= x &&
          box[2] <= y + size &&
          box[3] >= y
        ) {
          nearest = Math.max(nearest, box[5] + this._texel);
          farthest = Math.min(farthest, box[4] - this._texel);
          this._useTileCaster(casters++, caster.mesh);
        }
      }
      if (!casters) return { target: null, near: 0, span: 0, x, y };
      for (let i = casters; i < this._tileScene.children.length; i++) {
        this._tileScene.children[i].visible = false;
      }
      const start = performance.now();
      const tile = this._drawTile(
        render,
        camera,
        tileX,
        tileY,
        nearest,
        nearest - farthest
      );
      this._lastTileCpuMs = performance.now() - start;
      return tile;
    }

    private _drawTile(
      render: ShadowRender,
      camera: THREE.Camera,
      tx: number,
      ty: number,
      near: number,
      span: number
    ): ShadowTile {
      const size = this._tileSize;
      const width = size * this._texel;
      const shadow = this._tileLight.shadow;
      // Three.js WebGLRenderTarget requires a color attachment; RedFormat with
      // nearest filtering and no mipmaps is the smallest supported footprint.
      const target = new THREE.WebGLRenderTarget(size, size, {
        format: THREE.RedFormat,
        minFilter: THREE.NearestFilter,
        magFilter: THREE.NearestFilter,
        generateMipmaps: false,
        depthTexture: new THREE.DepthTexture(size, size, THREE.UnsignedIntType),
      });
      shadow.map = target;
      shadow.mapSize.set(size, size);
      this._tileLight.position
        .copy(this._back)
        .multiplyScalar(near)
        .addScaledVector(this._right, (tx + 0.5) * width)
        .addScaledVector(this._up, (ty + 0.5) * width);
      this._tileLight.target.position
        .copy(this._tileLight.position)
        .sub(this._back);
      this._tileLight.updateMatrixWorld();
      this._tileLight.target.updateMatrixWorld();
      const tileCamera = shadow.camera;
      tileCamera.left = tileCamera.bottom = -width / 2;
      tileCamera.right = tileCamera.top = width / 2;
      tileCamera.near = 0;
      tileCamera.far = span;
      tileCamera.up.copy(this._up);
      tileCamera.updateProjectionMatrix();
      try {
        render([this._tileLight], this._tileScene, camera);
      } catch (error) {
        target.dispose();
        throw error;
      } finally {
        shadow.map = null;
      }
      this._stats.renderedTiles++;
      return { target, near, span, x: tx * width, y: ty * width };
    }

    private _useTileCaster(index: number, source: THREE.Mesh) {
      let mesh = this._tileScene.children[index] as THREE.Mesh | undefined;
      if (!mesh) {
        mesh = new THREE.Mesh(source.geometry, source.material);
        mesh.castShadow = true;
        this._tileScene.add(mesh);
      }
      mesh.geometry = source.geometry;
      mesh.material = source.material;
      mesh.layers.mask = source.layers.mask;
      mesh.frustumCulled = source.frustumCulled;
      mesh.matrixWorld.copy(source.matrixWorld);
      mesh.visible = true;
    }

    private _compositeTile(index: number) {
      let quad = this._composite.children[index] as
        THREE.Mesh<THREE.BufferGeometry, THREE.ShaderMaterial> | undefined;
      if (!quad) {
        quad = new THREE.Mesh(
          this._quad,
          new THREE.ShaderMaterial({
            glslVersion: THREE.GLSL3,
            uniforms: {
              depthMap: { value: null },
              rect: { value: new THREE.Vector4() },
              sourceOffset: { value: new THREE.Vector2() },
              depthTransform: { value: new THREE.Vector2() },
            },
            vertexShader: `
            uniform vec4 rect;
            void main() {
              gl_Position = vec4(rect.xy + (position.xy + 1.0) * rect.zw, 0.0, 1.0);
            }`,
            fragmentShader: `
            uniform sampler2D depthMap;
            uniform vec2 sourceOffset;
            uniform vec2 depthTransform;
            void main() {
              float depth = texelFetch(depthMap, ivec2(gl_FragCoord.xy + sourceOffset), 0).r;
              gl_FragDepth = depth >= 1.0 ? 1.0
                : clamp(depth * depthTransform.x + depthTransform.y, 0.0, 1.0);
            }`,
            colorWrite: false,
            depthFunc: THREE.AlwaysDepth,
          })
        );
        quad.frustumCulled = false;
        this._composite.add(quad);
      }
      return quad;
    }

    private _prefetch(
      render: ShadowRender,
      camera: THREE.Camera,
      staticCasters: ShadowCaster[],
      x: number,
      y: number,
      predictedX: number,
      predictedY: number,
      width: number
    ) {
      const frame = DirectionalShadowCache._renderers.get(
        this._renderer
      )?.frame;
      if (!frame || frame.prefetched) return;
      // Reserve time for GPU submission and frame-to-frame CPU variation.
      const estimatedTileMs = Math.max(0.5, this._lastTileCpuMs * 1.5);
      const usedMs = Math.max(
        frame.previousCpuMs,
        performance.now() - frame.start
      );
      if (!(usedMs + estimatedTileMs + 2 < frame.budgetMs)) return;

      const tileSize = this._tileSize;
      for (
        let ty = Math.floor(predictedY / tileSize);
        ty <= Math.floor((predictedY + width - 1) / tileSize);
        ty++
      ) {
        for (
          let tx = Math.floor(predictedX / tileSize);
          tx <= Math.floor((predictedX + width - 1) / tileSize);
          tx++
        ) {
          if (
            tx >= Math.floor(x / tileSize) &&
            tx <= Math.floor((x + width - 1) / tileSize) &&
            ty >= Math.floor(y / tileSize) &&
            ty <= Math.floor((y + width - 1) / tileSize)
          )
            continue;
          const key = tx + '/' + ty;
          if (this._tiles.has(key)) continue;
          const tile = this._buildTile(render, camera, tx, ty, staticCasters);
          this._tiles.set(key, tile);
          if (tile.target) {
            tile.prefetched = true;
            this._stats.prefetchedTiles++;
            frame.prefetched = true;
          }
          return;
        }
      }
    }

    private _render(
      render: ShadowRender,
      scene: THREE.Scene,
      camera: THREE.Camera
    ) {
      const renderer = this._renderer;
      const map = renderer.shadowMap;
      const { shadow } = this._light;
      const target = shadow.map;
      const shadowCamera = shadow.camera;
      this._stats.fallbackPasses++;
      if (map.needsUpdate || shadow.needsUpdate) {
        this._clear();
        return false;
      }
      if (
        !map.enabled ||
        !map.autoUpdate ||
        !shadow.autoUpdate ||
        map.type !== THREE.PCFShadowMap ||
        target?.depthTexture?.compareFunction !== THREE.LessEqualCompare ||
        renderer.xr.isPresenting ||
        renderer.localClippingEnabled ||
        renderer.clippingPlanes.length > 0 ||
        shadowCamera.reversedDepth ||
        renderer.capabilities.logarithmicDepthBuffer
      )
        return false;
      const width = target.width;
      const texel = (shadowCamera.right - shadowCamera.left) / width;
      if (
        target.height !== width ||
        width < 512 ||
        width % 2 ||
        shadow.mapSize.x !== width ||
        shadow.mapSize.y !== width ||
        !Number.isFinite(texel) ||
        texel <= 0 ||
        shadowCamera.zoom !== 1 ||
        shadowCamera.view?.enabled ||
        Math.abs((shadowCamera.top - shadowCamera.bottom) / width - texel) >
          1e-10
      )
        return false;
      shadow.updateMatrices(this._light);
      const directions = shadowCamera.matrixWorld;
      if (
        width !== this._width ||
        texel !== this._texel ||
        camera.layers.mask !== this._layers ||
        this._axis
          .setFromMatrixColumn(directions, 0)
          .distanceToSquared(this._right) > 1e-18 ||
        this._axis
          .setFromMatrixColumn(directions, 1)
          .distanceToSquared(this._up) > 1e-18
      ) {
        this._clear();
        this._casters.clear();
        this._width = width;
        this._texel = texel;
        this._tileSize = width / 2;
        this._layers = camera.layers.mask;
        directions.extractBasis(this._right, this._up, this._back);
      }
      const left =
        (shadowCamera.position.dot(this._right) + shadowCamera.left) / texel;
      const bottom =
        (shadowCamera.position.dot(this._up) + shadowCamera.bottom) / texel;
      const x = Math.round(left),
        y = Math.round(bottom);
      // This path requires the existing texel snapping and a matching grid.
      if (Math.abs(left - x) > 1e-5 || Math.abs(bottom - y) > 1e-5) {
        this._stats.offGridPasses++;
        return false;
      }
      const tileSize = this._tileSize;
      const firstTileX = Math.floor(x / tileSize);
      const firstTileY = Math.floor(y / tileSize);
      const lastTileX = Math.floor((x + width - 1) / tileSize);
      const lastTileY = Math.floor((y + width - 1) / tileSize);
      const maxTiles = Math.min(
        16,
        Math.floor((80 * 1024 ** 2) / (tileSize * tileSize * 8))
      );
      const visibleTileCount =
        (lastTileX - firstTileX + 1) * (lastTileY - firstTileY + 1);
      // The LRU must keep the whole visible grid through compositing.
      if (visibleTileCount > maxTiles) return false;
      const motionX = x - this._previousX;
      const motionY = y - this._previousY;
      this._previousX = x;
      this._previousY = y;

      const near = shadowCamera.position.dot(this._back) - shadowCamera.near;
      const span = shadowCamera.far - shadowCamera.near;
      if (!Number.isFinite(near) || !Number.isFinite(span) || span <= 0)
        return false;
      const staticCasters = this._collect(scene, camera);
      if (!staticCasters.length) return false;
      const worldMinX = x * texel;
      const worldMaxX = (x + width) * texel;
      const worldMinY = y * texel;
      const worldMaxY = (y + width) * texel;
      for (let i = staticCasters.length - 1; i >= 0; i--) {
        const caster = staticCasters[i];
        const box = caster.bounds!;
        if (
          box[0] > worldMaxX ||
          box[1] < worldMinX ||
          box[2] > worldMaxY ||
          box[3] < worldMinY
        )
          continue;
        // The baked nearest surface can hide a deeper surface if the original
        // near plane would clip it. Keep this caster live until it or the
        // grid changes, avoiding repeated rebakes around the near plane.
        if (box[5] >= near) {
          this._invalidate(box);
          caster.bounds = null;
          staticCasters.splice(i, 1);
          this._stats.nearPlaneDemotions++;
        }
      }
      if (!staticCasters.length) return false;
      const coveredTiles: ShadowTile[] = [];
      let built = 0;
      let builtAll = true;
      for (let ty = firstTileY; ty <= lastTileY; ty++) {
        for (let tx = firstTileX; tx <= lastTileX; tx++) {
          const key = tx + '/' + ty;
          let tile = this._tiles.get(key);
          if (tile) {
            this._tiles.delete(key);
            this._stats.reusedTiles++;
            if (tile.prefetched) {
              tile.prefetched = false;
              this._stats.prefetchHits++;
            }
          } else if (built < 1) {
            tile = this._buildTile(render, camera, tx, ty, staticCasters);
            if (tile.target) built++;
          } else {
            builtAll = false;
            continue;
          }
          this._tiles.set(key, tile);
          if (tile.target) coveredTiles.push(tile);
        }
      }
      // Look a short distance ahead on the snapped shadow grid. Large jumps
      // do not provide a useful velocity estimate.
      if (
        builtAll &&
        !built &&
        visibleTileCount < maxTiles &&
        Math.max(Math.abs(motionX), Math.abs(motionY)) < tileSize / 2 &&
        (motionX !== 0 || motionY !== 0)
      ) {
        const lookAhead = (position: number, movement: number) =>
          position +
          Math.round(
            Math.max(-tileSize / 2, Math.min(tileSize / 2, movement * 12))
          );
        this._prefetch(
          render,
          camera,
          staticCasters,
          x,
          y,
          lookAhead(x, motionX),
          lookAhead(y, motionY),
          width
        );
      }
      while (this._tiles.size > maxTiles) {
        const key = this._tiles.keys().next().value!;
        this._tiles.get(key)!.target?.dispose();
        this._tiles.delete(key);
      }
      if (!builtAll) {
        this._stats.warmingPasses++;
        return false;
      }
      for (let i = 0; i < coveredTiles.length; i++) {
        const tile = coveredTiles[i];
        const tx = Math.round(tile.x / texel) - x;
        const ty = Math.round(tile.y / texel) - y;
        const tileLeft = Math.max(0, tx);
        const tileBottom = Math.max(0, ty);
        const tileRight = Math.min(width, tx + tileSize);
        const tileTop = Math.min(width, ty + tileSize);
        const quad = this._compositeTile(i);
        quad.visible = true;
        const { depthMap, rect, sourceOffset, depthTransform } =
          quad.material.uniforms;
        depthMap.value = tile.target!.depthTexture;
        rect.value.set(
          (2 * tileLeft) / width - 1,
          (2 * tileBottom) / width - 1,
          (tileRight - tileLeft) / width,
          (tileTop - tileBottom) / width
        );
        sourceOffset.value.set(-tx, -ty);
        depthTransform.value.set(tile.span / span, (near - tile.near) / span);
      }
      for (
        let i = coveredTiles.length;
        i < this._composite.children.length;
        i++
      ) {
        this._composite.children[i].visible = false;
      }
      const clear = renderer.clear;
      const autoClear = renderer.autoClear;
      const autoReset = renderer.info.autoReset;
      renderer.clear = (...args) => {
        clear.apply(renderer, args);
        if (renderer.getRenderTarget() === target) {
          renderer.autoClear = false;
          renderer.info.autoReset = false;
          try {
            renderer.render(this._composite, this._compositeCamera);
          } finally {
            renderer.autoClear = autoClear;
            renderer.info.autoReset = autoReset;
          }
        }
      };
      for (let i = 0; i < staticCasters.length; i++) {
        staticCasters[i].mesh.castShadow = false;
      }
      try {
        render([this._light], scene, camera);
      } finally {
        for (let i = 0; i < staticCasters.length; i++) {
          staticCasters[i].mesh.castShadow = true;
        }
        renderer.clear = clear;
      }
      this._stats.cachedPasses++;
      this._stats.fallbackPasses--;
      return true;
    }
  }
}
