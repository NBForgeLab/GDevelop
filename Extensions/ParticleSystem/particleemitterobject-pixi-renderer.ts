/*
GDevelop - Particle System Extension
Copyright (c) 2010-2016 Florian Rival (Florian.Rival@gmail.com)
This project is released under the MIT License.
*/
namespace gdjs {
  interface SimulatedParticle {
    particle: PIXI.Particle;
    vx: number;
    vy: number;
    age: number;
    maxLife: number;
    rotSpeed: number;
  }

  /**
   * @category Renderers > Particle Emitter
   */
  export class ParticleEmitterObjectPixiRenderer {
    renderer: PIXI.Container;
    private _particleContainer: PIXI.ParticleContainer;
    started: boolean = false;
    helperGraphics: PIXI.Graphics | null = null;
    runtimeObject: gdjs.ParticleEmitterObject;

    private _activeParticles: SimulatedParticle[] = [];
    private _particlePool: PIXI.Particle[] = [];
    private _particleTexture: PIXI.Texture;

    private _spawnX: number = 0;
    private _spawnY: number = 0;
    private _zoneRadius: number = 0;
    private _minStartAngle: number = 0;
    private _maxStartAngle: number = 0;
    private _minSpeed: number = 0;
    private _maxSpeed: number = 0;
    private _accelX: number = 0;
    private _accelY: number = 0;
    private _minRotSpeed: number = 0;
    private _maxRotSpeed: number = 0;
    private _rotateToVelocity: boolean = false;

    private _minLifetime: number = 0;
    private _maxLifetime: number = 0;
    private _alphaStart: number = 1;
    private _alphaEnd: number = 1;
    private _scaleStart: number = 1;
    private _scaleEnd: number = 1;
    private _r1: number = 255;
    private _g1: number = 255;
    private _b1: number = 255;
    private _r2: number = 255;
    private _g2: number = 255;
    private _b2: number = 255;

    private _maxParticles: number = 0;
    private _frequency: number = 1;
    private _particlesPerWave: number = 1;
    private _emitterLifetime: number = -1;
    private _emitterLife: number = -1;
    private _spawnTimer: number = 0;
    private _emit: boolean = false;
    private _boundsRect: PIXI.Rectangle = new PIXI.Rectangle(0, 0, 0, 0);

    private static readonly frequencyMinimumValue = 0.0001;

    constructor(
      instanceContainer: gdjs.RuntimeInstanceContainer,
      runtimeObject: gdjs.ParticleEmitterObject,
      objectData: gdjs.ParticleEmitterObjectData
    ) {
      this.runtimeObject = runtimeObject;
      const pixiRenderer = instanceContainer
        .getGame()
        .getRenderer()
        .getPIXIRenderer();
      const imageManager = instanceContainer
        .getGame()
        .getImageManager() as gdjs.PixiImageManager;
      let particleTexture: PIXI.Texture = PIXI.Texture.WHITE;
      if (pixiRenderer) {
        if (objectData.rendererType === 'Point') {
          particleTexture = imageManager.getOrCreateDiskTexture(
            objectData.rendererParam1,
            pixiRenderer
          );
        } else if (objectData.rendererType === 'Line') {
          particleTexture = imageManager.getOrCreateRectangleTexture(
            objectData.rendererParam1,
            objectData.rendererParam2,
            pixiRenderer
          );
        } else if (objectData.textureParticleName) {
          particleTexture = imageManager.getOrCreateScaledTexture(
            objectData.textureParticleName,
            objectData.rendererParam1,
            objectData.rendererParam2,
            pixiRenderer
          );
        } else {
          particleTexture = imageManager.getOrCreateRectangleTexture(
            objectData.rendererParam1,
            objectData.rendererParam2,
            pixiRenderer
          );
        }
      }
      this._particleTexture = particleTexture;

      this._minLifetime = objectData.particleLifeTimeMin;
      this._maxLifetime = objectData.particleLifeTimeMax;
      this._maxParticles = objectData.maxParticleNb;
      this.setFlow(objectData.flow, objectData.tank);

      this._alphaStart = objectData.particleAlpha1 / 255.0;
      this._alphaEnd = objectData.particleAlpha2 / 255.0;
      this._accelX = objectData.particleGravityX;
      this._accelY = objectData.particleGravityY;
      this._minSpeed = objectData.emitterForceMin;
      this._maxSpeed = objectData.emitterForceMax;
      this._scaleStart =
        (objectData.particleSize1 / 100) *
        (1 + objectData.particleSizeRandomness1 / 100);
      this._scaleEnd =
        (objectData.particleSize2 / 100) *
        (1 + objectData.particleSizeRandomness2 / 100);

      this.setColor(
        gdjs.rgbOrHexStringToNumber(objectData.particleColor1),
        gdjs.rgbOrHexStringToNumber(objectData.particleColor2)
      );

      this._minStartAngle = gdjs.toRad(-objectData.emitterAngleB / 2.0);
      this._maxStartAngle = gdjs.toRad(objectData.emitterAngleB / 2.0);
      this._minRotSpeed = gdjs.toRad(objectData.particleAngle1);
      this._maxRotSpeed = gdjs.toRad(objectData.particleAngle2);
      this._zoneRadius = objectData.zoneRadius;
      this._updateRotateFlagFromSpeed();

      this.renderer = new PIXI.Container();
      this._particleContainer = new PIXI.ParticleContainer({
        texture: particleTexture,
        dynamicProperties: {
          position: true,
          rotation: true,
          vertex: true,
          uvs: false,
          color: true,
        },
      });
      this._particleContainer.blendMode = objectData.additive
        ? 'add'
        : 'normal';
      this._particleContainer.boundsArea = this._boundsRect;
      this.renderer.addChild(this._particleContainer);

      this.start();
      const layer = instanceContainer.getLayer(runtimeObject.getLayer());
      if (layer) {
        layer
          .getRenderer()
          .addRendererObject(this.renderer, runtimeObject.getZOrder());
      }
    }

    getRendererObject() {
      return this.renderer;
    }

    private _updateParticleVisuals(
      state: SimulatedParticle,
      progress: number
    ): void {
      const clampedT = progress < 0 ? 0 : progress > 1 ? 1 : progress;
      const scale =
        this._scaleStart + (this._scaleEnd - this._scaleStart) * clampedT;
      const alpha =
        this._alphaStart + (this._alphaEnd - this._alphaStart) * clampedT;
      const r = Math.round(this._r1 + (this._r2 - this._r1) * clampedT);
      const g = Math.round(this._g1 + (this._g2 - this._g1) * clampedT);
      const b = Math.round(this._b1 + (this._b2 - this._b1) * clampedT);

      const p = state.particle;
      p.scaleX = scale;
      p.scaleY = scale;
      p.alpha = alpha;
      p.tint = (r << 16) | (g << 8) | b;
    }

    private _spawnParticle(initialAge: number): void {
      if (this._activeParticles.length >= this._maxParticles) {
        return;
      }

      const maxLife =
        this._minLifetime +
        Math.random() * (this._maxLifetime - this._minLifetime);
      if (maxLife <= 0 || initialAge >= maxLife) {
        return;
      }

      const angle =
        this._minStartAngle +
        Math.random() * (this._maxStartAngle - this._minStartAngle);
      const speed =
        this._minSpeed + Math.random() * (this._maxSpeed - this._minSpeed);
      let vx = Math.cos(angle) * speed;
      let vy = Math.sin(angle) * speed;

      let x = this._spawnX;
      let y = this._spawnY;
      if (this._zoneRadius > 0) {
        const spawnAngle = Math.random() * Math.PI * 2;
        const radius = Math.sqrt(Math.random()) * this._zoneRadius;
        x += Math.cos(spawnAngle) * radius;
        y += Math.sin(spawnAngle) * radius;
      }

      const rotSpeed =
        this._minRotSpeed +
        Math.random() * (this._maxRotSpeed - this._minRotSpeed);

      if (initialAge > 0) {
        vx += this._accelX * initialAge;
        vy += this._accelY * initialAge;
        x += vx * initialAge - 0.5 * this._accelX * initialAge * initialAge;
        y += vy * initialAge - 0.5 * this._accelY * initialAge * initialAge;
      }

      const rotation = this._rotateToVelocity
        ? speed !== 0 || this._accelX !== 0 || this._accelY !== 0
          ? Math.atan2(vy, vx)
          : angle
        : angle + rotSpeed * initialAge;

      let particle = this._particlePool.pop();
      if (particle) {
        particle.texture = this._particleTexture;
        particle.x = x;
        particle.y = y;
        particle.rotation = rotation;
      } else {
        particle = new PIXI.Particle({
          texture: this._particleTexture,
          x,
          y,
          anchorX: 0.5,
          anchorY: 0.5,
          rotation,
        });
      }

      const state: SimulatedParticle = {
        particle,
        vx,
        vy,
        age: initialAge,
        maxLife,
        rotSpeed,
      };
      this._updateParticleVisuals(state, initialAge / maxLife);
      this._activeParticles.push(state);
      this._particleContainer.particleChildren.push(particle);
    }

    update(delta: float): void {
      if (
        !this.runtimeObject.getInstanceContainer().getGame().isInGameEdition()
      ) {
        let childrenChanged = false;

        // Advance active particles first and compact dead ones back to the pool.
        let writeIndex = 0;
        const activeCount = this._activeParticles.length;
        for (let i = 0; i < activeCount; i++) {
          const state = this._activeParticles[i];
          state.age += delta;
          if (state.age >= state.maxLife) {
            this._particlePool.push(state.particle);
            childrenChanged = true;
            continue;
          }

          state.vx += this._accelX * delta;
          state.vy += this._accelY * delta;
          state.particle.x += state.vx * delta;
          state.particle.y += state.vy * delta;
          if (this._rotateToVelocity) {
            state.particle.rotation = Math.atan2(state.vy, state.vx);
          } else if (state.rotSpeed !== 0) {
            state.particle.rotation += state.rotSpeed * delta;
          }

          this._updateParticleVisuals(state, state.age / state.maxLife);
          this._activeParticles[writeIndex] = state;
          this._particleContainer.particleChildren[writeIndex] =
            state.particle;
          writeIndex++;
        }
        if (writeIndex !== activeCount) {
          this._activeParticles.length = writeIndex;
          this._particleContainer.particleChildren.length = writeIndex;
          childrenChanged = true;
        }

        // Emit new particles before decrementing `_emitterLife` so finite-tank
        // bursts whose lifetime is shorter than `delta` still emit.
        if (this._emit) {
          if (!this.started) {
            this.started = true;
          }

          const emitDelta =
            this._emitterLifetime >= 0
              ? Math.min(delta, Math.max(0, this._emitterLife))
              : delta;

          if (
            emitDelta > 0 &&
            this._particlesPerWave > 0 &&
            Number.isFinite(this._frequency) &&
            this._frequency > 0
          ) {
            this._spawnTimer -= emitDelta;
            const prevCount = this._activeParticles.length;
            while (this._emit && this._spawnTimer <= 0) {
              if (this._activeParticles.length >= this._maxParticles) {
                this._spawnTimer = 0;
                break;
              }
              const initialAge = Math.max(0, -this._spawnTimer);
              for (
                let i = 0;
                i < this._particlesPerWave &&
                this._activeParticles.length < this._maxParticles;
                i++
              ) {
                this._spawnParticle(initialAge);
              }
              this._spawnTimer += this._frequency;
            }
            if (this._activeParticles.length !== prevCount) {
              childrenChanged = true;
            }
          }

          if (this._emitterLifetime >= 0) {
            this._emitterLife -= delta;
            if (this._emitterLife <= 0) {
              this.stop();
              this._emitterLife = this._emitterLifetime;
            }
          }
        }

        this._updateBoundsArea();

        if (childrenChanged) {
          this._particleContainer.update();
        }
      }

      if (this.helperGraphics) {
        this.helperGraphics.clear();
        this.helperGraphics.position.x = this.runtimeObject.getX();
        this.helperGraphics.position.y = this.runtimeObject.getY();

        const emitterAngle = gdjs.toRad(this.runtimeObject.getAngle());
        const sprayConeAngle = gdjs.toRad(
          this.runtimeObject.getConeSprayAngle()
        );
        const line1Angle = emitterAngle - sprayConeAngle / 2;
        const line2Angle = emitterAngle + sprayConeAngle / 2;
        const length = 64;

        this.helperGraphics
          .moveTo(0, 0)
          .lineTo(
            Math.cos(line1Angle) * length,
            Math.sin(line1Angle) * length
          )
          .moveTo(0, 0)
          .lineTo(
            Math.cos(line2Angle) * length,
            Math.sin(line2Angle) * length
          )
          .stroke({
            width: 3,
            color: this.runtimeObject.getParticleColorEnd(),
            alpha: 1,
          });

        this.helperGraphics
          .circle(0, 0, 8)
          .fill({ color: this.runtimeObject.getParticleColorStart() });
      }
    }

    setPosition(x: number, y: number): void {
      this._spawnX = x;
      this._spawnY = y;
    }

    setAngle(angle1: float, angle2: float): void {
      this._minStartAngle = gdjs.toRad(angle1);
      this._maxStartAngle = gdjs.toRad(angle2);
    }

    setForce(min: float, max: float): void {
      this._minSpeed = min;
      this._maxSpeed = max;
      this._updateRotateFlagFromSpeed();
    }

    setZoneRadius(radius: float): void {
      this._zoneRadius = radius;
    }

    setLifeTime(min: float, max: float): void {
      this._minLifetime = min;
      this._maxLifetime = max;
    }

    setGravity(x: float, y: float): void {
      this._accelX = x;
      this._accelY = y;
      this._updateRotateFlagFromSpeed();
    }

    /**
     * When `_rotateToVelocity` is `true` the rotation is set according to the
     * velocity direction instead of fixed spin speed.
     */
    private _updateRotateFlagFromSpeed() {
      this._rotateToVelocity =
        this._minRotSpeed === 0 &&
        this._maxRotSpeed === 0 &&
        (this._accelX !== 0 ||
          this._accelY !== 0 ||
          this._minSpeed < 0 ||
          this._maxSpeed < 0);
    }

    setColor(color1: number, color2: number): void {
      [this._r1, this._g1, this._b1] = gdjs.hexNumberToRGBArray(color1);
      [this._r2, this._g2, this._b2] = gdjs.hexNumberToRGBArray(color2);
    }

    setSize(size1: float, size2: float): void {
      this._scaleStart = size1 / 100.0;
      this._scaleEnd = size2 / 100.0;
    }

    setParticleRotationSpeed(min: float, max: float): void {
      this._minRotSpeed = gdjs.toRad(min);
      this._maxRotSpeed = gdjs.toRad(max);
      this._updateRotateFlagFromSpeed();
    }

    setMaxParticlesCount(count: float): void {
      this._maxParticles = count;
    }

    setAdditiveRendering(enabled: boolean): void {
      this._particleContainer.blendMode = enabled ? 'add' : 'normal';
    }

    setAlpha(alpha1: number, alpha2: number): void {
      this._alphaStart = alpha1 / 255.0;
      this._alphaEnd = alpha2 / 255.0;
    }

    setFlow(flow: number, tank: number): void {
      if (flow < 0) {
        this._frequency =
          ParticleEmitterObjectPixiRenderer.frequencyMinimumValue;
        this._particlesPerWave = this._maxParticles;
      } else if (flow === 0) {
        this._frequency = Infinity;
        this._particlesPerWave = 0;
      } else {
        this._frequency = 1.0 / flow;
        this._particlesPerWave = 1;
      }
      this._emitterLifetime = ParticleEmitterObjectPixiRenderer.computeLifetime(
        flow,
        tank
      );
    }

    resetEmission(flow: number, tank: number): void {
      this.setFlow(flow, tank);
      const wasEmitting = this._emit;
      // Recompute emitter lifetime as starting the emitter does.
      this.start();
      if (!wasEmitting) this.stop();
    }

    isTextureNameValid(
      texture: string,
      instanceContainer: gdjs.RuntimeInstanceContainer
    ): boolean {
      const invalidPixiTexture = instanceContainer
        .getGame()
        .getImageManager()
        .getInvalidPIXITexture();
      const pixiTexture = instanceContainer
        .getGame()
        .getImageManager()
        .getPIXITexture(texture);
      return (
        gdjs.PixiImageManager.isTextureValid(pixiTexture) &&
        pixiTexture !== invalidPixiTexture
      );
    }

    setTextureName(
      texture: string,
      instanceContainer: gdjs.RuntimeInstanceContainer
    ): void {
      const invalidPixiTexture = instanceContainer
        .getGame()
        .getImageManager()
        .getInvalidPIXITexture();
      const pixiTexture = instanceContainer
        .getGame()
        .getImageManager()
        .getPIXITexture(texture);
      if (
        gdjs.PixiImageManager.isTextureValid(pixiTexture) &&
        pixiTexture !== invalidPixiTexture
      ) {
        this._particleTexture = pixiTexture;
        this._particleContainer.texture = pixiTexture;
        for (let i = 0; i < this._activeParticles.length; i++) {
          this._activeParticles[i].particle.texture = pixiTexture;
        }
        this._particleContainer.update();
      }
    }

    getParticleCount(): integer {
      return this._activeParticles.length;
    }

    stop(): void {
      this._emit = false;
    }

    start(): void {
      this._emit = true;
      this._emitterLife = this._emitterLifetime;
      this._spawnTimer = 0;
    }

    private _updateBoundsArea(): void {
      const count = this._activeParticles.length;
      if (count === 0) {
        this._boundsRect.x = 0;
        this._boundsRect.y = 0;
        this._boundsRect.width = 0;
        this._boundsRect.height = 0;
        return;
      }

      const texHalfWidth = (this._particleTexture.width || 0) * 0.5;
      const texHalfHeight = (this._particleTexture.height || 0) * 0.5;
      let minX = Infinity;
      let minY = Infinity;
      let maxX = -Infinity;
      let maxY = -Infinity;
      for (let i = 0; i < count; i++) {
        const p = this._activeParticles[i].particle;
        const halfW = texHalfWidth * Math.abs(p.scaleX);
        const halfH = texHalfHeight * Math.abs(p.scaleY);
        const left = p.x - halfW;
        const right = p.x + halfW;
        const top = p.y - halfH;
        const bottom = p.y + halfH;
        if (left < minX) minX = left;
        if (right > maxX) maxX = right;
        if (top < minY) minY = top;
        if (bottom > maxY) maxY = bottom;
      }
      this._boundsRect.x = minX;
      this._boundsRect.y = minY;
      this._boundsRect.width = maxX - minX;
      this._boundsRect.height = maxY - minY;
    }

    recreate(): void {
      for (let i = 0; i < this._activeParticles.length; i++) {
        this._particlePool.push(this._activeParticles[i].particle);
      }
      this._activeParticles.length = 0;
      this._particleContainer.particleChildren.length = 0;
      this._updateBoundsArea();
      this._particleContainer.update();
      this._spawnTimer = 0;
    }

    destroy(): void {
      this._activeParticles.length = 0;
      this._particlePool.length = 0;
      this._particleContainer.particleChildren.length = 0;
      this.renderer.destroy({ children: true });
    }

    hasStarted(): boolean {
      return this.started;
    }

    isEmitting(): boolean {
      return this._emit;
    }

    /**
     * @returns `true` at the end of emission or at the start if it's paused.
     * Returns false if there is no limit.
     */
    _mayHaveEndedEmission(): boolean {
      return (
        // No end can be reached if there is no flow.
        this._frequency >
          ParticleEmitterObjectPixiRenderer.frequencyMinimumValue &&
        // No end can be reached when there is no limit.
        this._emitterLifetime >= 0 &&
        // Emission stops at the end.
        !this._emit &&
        // Reset `_emitterLife` to `_emitterLifetime` at the end of emission.
        this._emitterLife === this._emitterLifetime
      );
    }

    static computeLifetime(flow: number, tank: number): float {
      if (tank < 0) return -1;
      else if (flow < 0) return 0.001;
      else return (tank + 0.1) / flow;
    }

    setHelperVisible(visible: boolean) {
      if (visible && !this.helperGraphics) {
        this.helperGraphics = new PIXI.Graphics();
        this.renderer.addChild(this.helperGraphics);
      } else if (!visible && this.helperGraphics) {
        this.helperGraphics.removeFromParent();
        this.helperGraphics.destroy();
        this.helperGraphics = null;
      }
    }
  }

  /** @category Renderers > Particle Emitter */
  export const ParticleEmitterObjectRenderer =
    ParticleEmitterObjectPixiRenderer;
  /** @category Renderers > Particle Emitter */
  export type ParticleEmitterObjectRenderer = ParticleEmitterObjectPixiRenderer;
}
