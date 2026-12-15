namespace gdjs {
  type ShadowCoverage = 'fittedToCameraView' | 'fitToCasters' | 'cameraBox';
  interface DirectionalLightFilterNetworkSyncData {
    i: number;
    c: number;
    e: number;
    r: number;
    t: string;
    b: number;
    n: number;
    d: number;
    cascades: 1 | 2 | 3 | 4;
    lambda: number;
    coverage: ShadowCoverage;
    boxSize: number;
    cast: boolean;
    biasMode?: 'automatic' | 'manual';
  }

  const getView3D = (target: EffectsTarget): PIXI3D.View3D | null => {
    if (target instanceof gdjs.SceneView3D) {
      return target.view;
    }
    return null;
  };

  gdjs.PixiFiltersTools.registerFilterCreator(
    'Scene3D::DirectionalLight',
    new (class implements gdjs.PixiFiltersTools.FilterCreator {
      makeFilter(
        target: EffectsTarget,
        effectData: EffectData
      ): gdjs.PixiFiltersTools.Filter {
        if (typeof PIXI3D === 'undefined') {
          return new gdjs.PixiFiltersTools.EmptyFilter();
        }
        return new (class implements gdjs.PixiFiltersTools.Filter {
          private _top: string = 'Z+';
          private _elevation: float = 45;
          private _rotation: float = 0;
          private _castsShadows = false;
          // Missing mode preserves per-component defaults in older projects.
          private _biasMode?: 'automatic' | 'manual';
          private _minimumShadowBias: float = 0;
          private _shadowNormalBias: float = 0;
          private _orientationDirty = true;
          private _shadowCascades: 1 | 2 | 3 | 4 = 3;
          private _shadowLambda = 0.5;
          private _coverage: ShadowCoverage = 'fittedToCameraView';
          private _boxSize = 4000;
          private _box?: PIXI3D.Box;
          private _shadowDistance: float = 2000;
          private _lightDirection = new PIXI3D.Vector3();
          private _upVector = { x: 0, y: 1, z: 0 };

          private _isEnabled: boolean = false;
          private _light: PIXI3D.DirectionalLight;

          constructor() {
            this._light = new PIXI3D.DirectionalLight({
              intensity: 0.5,
            });
          }

          isEnabled(effectTarget: EffectsTarget): boolean {
            return this._isEnabled;
          }
          setEnabled(effectTarget: EffectsTarget, enabled: boolean): boolean {
            if (this._isEnabled === enabled) {
              return true;
            }
            if (enabled) {
              return this.applyEffect(effectTarget);
            } else {
              return this.removeEffect(effectTarget);
            }
          }
          applyEffect(effectTarget: EffectsTarget): boolean {
            const view3D = getView3D(effectTarget);
            const container = view3D
              ? view3D.root
              : (effectTarget.get3DRendererObject() as
                  PIXI3D.Container3D | null | undefined);
            if (!container) {
              return false;
            }
            container.addChild(this._light);
            this._isEnabled = true;
            this.updatePreRender(effectTarget);
            return true;
          }
          removeEffect(effectTarget: EffectsTarget): boolean {
            this._light.castShadow = false;
            this._light.removeFromParent();
            this._isEnabled = false;
            return true;
          }
          updatePreRender(effectTarget: gdjs.EffectsTarget): void {
            if (!this._isEnabled) return;
            const scene = effectTarget.getRuntimeScene().getScene();
            const inverseWorldScale = scene.getRenderer3DInverseWorldScale();

            this._updateCasting();
            const shadow = this._light.shadow;
            if (this._coverage === 'fittedToCameraView') {
              shadow.bounds = undefined;
              shadow.cascades = this._shadowCascades;
              shadow.lambda = this._shadowLambda;
              shadow.maxDistance = this._shadowDistance * inverseWorldScale;
            } else if (this._coverage === 'cameraBox') {
              // Reuse a single native box and follow the actual Pixi camera,
              // including its current projection, field of view and zoom.
              const camera = getView3D(effectTarget)?.camera;
              if (camera) {
                const { x, y, z } = camera.position;
                const r = (this._boxSize * inverseWorldScale) / 2;
                const box = (this._box ??= new PIXI3D.Box());
                box.min.set(x - r, y - r, z - r);
                box.max.set(x + r, y + r, z + r);
                shadow.cascades = undefined;
                shadow.maxDistance = undefined;
                shadow.bounds = box;
              }
            } else if (
              shadow.cascades !== undefined ||
              shadow.bounds !== undefined
            ) {
              shadow.bounds = undefined;
              shadow.cascades = undefined;
              shadow.maxDistance = undefined;
              this._light.fitShadowBounds();
            }

            // Depth bias is normalized. Only a normal offset is a length.
            // Leave automatic normal offsets to Pixi per cascade and resolution.
            shadow.bias = this._biasMode === 'manual'
              ? this._minimumShadowBias
              : this._biasMode === 'automatic' ? 0.001 : this._minimumShadowBias || 0.001;
            this._light.shadow.normalBias =
              this._biasMode === 'manual' || (!this._biasMode && this._shadowNormalBias > 0)
                ? this._shadowNormalBias * inverseWorldScale
                : undefined;

            if (this._orientationDirty) {
              this._updateLightOrientation();
              this._orientationDirty = false;
            }
          }

          private _updateLightOrientation(): void {
            // A directional light only needs a unit direction.
            const rotation = gdjs.toRad(this._rotation);
            const elevation = gdjs.toRad(this._elevation);
            const x = Math.cos(rotation) * Math.cos(elevation);
            const y = Math.sin(rotation) * Math.cos(elevation);
            const z = Math.sin(elevation);
            if (this._top === 'Y-') {
              // In @pixi/3d world coordinates, Y+ corresponds to GDevelop Y-.
              this._lightDirection.set(y, z, x);
              this._upVector.x = Math.cos(rotation);
              this._upVector.y = 0;
              this._upVector.z = -Math.sin(rotation);
            } else {
              this._lightDirection.set(x, -y, z);
              this._upVector.x = 0;
              this._upVector.y = 1;
              this._upVector.z = 0;
            }
            this._light.position.copyFrom(this._lightDirection);
            this._light.lookAt({ x: 0, y: 0, z: 0 }, this._upVector);
          }

          updateDoubleParameter(parameterName: string, value: number): void {
            if (!Number.isFinite(value)) return;
            if (parameterName === 'intensity') {
              this._light.intensity = Math.max(0, value);
            } else if (parameterName === 'elevation') {
              this._orientationDirty ||= this._elevation !== value;
              this._elevation = value;
            } else if (parameterName === 'rotation') {
              this._orientationDirty ||= this._rotation !== value;
              this._rotation = value;
            } else if (parameterName === 'shadowCascades') {
              if (value === 1 || value === 2 || value === 3 || value === 4)
                this._shadowCascades = value;
            } else if (parameterName === 'shadowLambda') {
              this._shadowLambda = Math.max(0, Math.min(1, value));
            } else if (parameterName === 'shadowBoxSize') {
              if (value > 0) this._boxSize = value;
            } else if (parameterName === 'shadowDistance') {
              if (value > 0) this._shadowDistance = value;
            } else if (parameterName === 'minimumShadowBias') {
              this._minimumShadowBias = Math.max(0, value);
            } else if (parameterName === 'shadowNormalBias') {
              this._shadowNormalBias = Math.max(0, value);
            }
          }
          getDoubleParameter(parameterName: string): number {
            if (parameterName === 'intensity') {
              return this._light.intensity;
            } else if (parameterName === 'elevation') {
              return this._elevation;
            } else if (parameterName === 'rotation') {
              return this._rotation;
            } else if (parameterName === 'shadowCascades') {
              return this._shadowCascades;
            } else if (parameterName === 'shadowLambda') {
              return this._shadowLambda;
            } else if (parameterName === 'shadowBoxSize') {
              return this._boxSize;
            } else if (parameterName === 'shadowDistance') {
              return this._shadowDistance;
            } else if (parameterName === 'minimumShadowBias') {
              return this._minimumShadowBias;
            } else if (parameterName === 'shadowNormalBias') {
              return this._shadowNormalBias;
            }
            return 0;
          }
          updateStringParameter(parameterName: string, value: string): void {
            if (parameterName === 'color') {
              this._light.color = gdjs.rgbOrHexStringToNumber(value);
            }
            if (parameterName === 'top') {
              this._orientationDirty ||= this._top !== value;
              this._top = value;
            }
            if (parameterName === 'shadowBiasMode') {
              if (value === 'automatic' || value === 'manual') this._biasMode = value;
            } else if (parameterName === 'shadowRenderingMode') {
              if (
                value === 'fittedToCameraView' ||
                value === 'fitToCasters' ||
                value === 'cameraBox'
              )
                this._coverage = value;
            }
          }
          updateColorParameter(parameterName: string, value: number): void {
            if (parameterName === 'color') {
              this._light.color = value;
            }
          }
          getColorParameter(parameterName: string): number {
            if (parameterName === 'color') {
              return this._light.color.toNumber();
            }
            return 0;
          }
          private _updateCasting(): void {
            const cast = this._isEnabled && this._castsShadows &&
              (!(target instanceof gdjs.SceneView3D) || target.shadowsEnabled);
            if (this._light.castShadow !== cast) this._light.castShadow = cast;
          }
          updateBooleanParameter(parameterName: string, value: boolean): void {
            if (parameterName === 'isCastingShadow') {
              this._castsShadows = value;
              this._updateCasting();
            }
          }
          getNetworkSyncData(): DirectionalLightFilterNetworkSyncData {
            return {
              i: this._light.intensity,
              c: this._light.color.toNumber(),
              e: this._elevation,
              r: this._rotation,
              t: this._top,
              b: this._minimumShadowBias,
              n: this._shadowNormalBias,
              d: this._shadowDistance,
              cascades: this._shadowCascades,
              lambda: this._shadowLambda,
              coverage: this._coverage,
              boxSize: this._boxSize,
              cast: this._castsShadows,
              biasMode: this._biasMode,
            };
          }
          updateFromNetworkSyncData(
            syncData: DirectionalLightFilterNetworkSyncData
          ): void {
            this.updateDoubleParameter('intensity', syncData.i);
            this._light.color = syncData.c;
            this.updateDoubleParameter('elevation', syncData.e);
            this.updateDoubleParameter('rotation', syncData.r);
            this.updateStringParameter('top', syncData.t);
            this.updateDoubleParameter('minimumShadowBias', syncData.b);
            this.updateDoubleParameter('shadowNormalBias', syncData.n);
            this.updateDoubleParameter('shadowDistance', syncData.d);
            this.updateDoubleParameter('shadowCascades', syncData.cascades);
            this.updateDoubleParameter('shadowLambda', syncData.lambda);
            this.updateStringParameter(
              'shadowRenderingMode',
              syncData.coverage
            );
            this.updateDoubleParameter('shadowBoxSize', syncData.boxSize);
            this.updateBooleanParameter('isCastingShadow', syncData.cast);
            this._biasMode = syncData.biasMode;
          }
        })();
      }
    })()
  );
}
