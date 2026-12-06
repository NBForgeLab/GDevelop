namespace gdjs {
  interface DirectionalLightFilterNetworkSyncData {
    i: number;
    c: number;
    e: number;
    r: number;
    t: string;
  }

  const getView3D = (target: EffectsTarget): PIXI3D.View3D | null => {
    if (target instanceof gdjs.Layer) {
      return target.getRenderer().getView3D();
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
          private _shadowQuality: PIXI3D.ShadowQuality = 'medium';
          private _shadowMapSize: float = 1024;
          private _minimumShadowBias: float = 0;
          private _shadowNormalBias: float = 0;
          private _distanceFromCamera: float = 1500;
          private _frustumSize: float = 4000;
          private _isShadowFittedToCamera: boolean = false;
          private _shadowDistance: float = 2000;
          private _shadowIntensity: float = 1;
          private _shadowSoftness: float = 1;
          private _shadowCenter = new PIXI3D.Vector3();
          private _lightDirection = new PIXI3D.Vector3();
          private _upVector = { x: 0, y: 1, z: 0 };

          private _isEnabled: boolean = false;
          private _light: PIXI3D.DirectionalLight;

          constructor() {
            this._light = new PIXI3D.DirectionalLight({
              intensity: 1,
              shadow: {
                bias: 0.001,
                normalBias: 0.05,
              },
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
                  | PIXI3D.Container3D
                  | null
                  | undefined);
            if (!container) {
              return false;
            }
            container.addChild(this._light);
            this._isEnabled = true;
            this.updatePreRender(effectTarget);
            return true;
          }
          removeEffect(effectTarget: EffectsTarget): boolean {
            this._light.removeFromParent();
            this._isEnabled = false;
            return true;
          }
          updatePreRender(effectTarget: gdjs.EffectsTarget): void {
            const scene = effectTarget.getRuntimeScene().getScene();
            const inverseWorldScale = scene.getRenderer3DInverseWorldScale();
            const view3D = getView3D(effectTarget);
            if (view3D) {
              view3D.shadowQuality = this._shadowQuality;
              view3D.shadowFilter =
                this._shadowSoftness <= 0
                  ? 'hard'
                  : this._shadowSoftness > 1.5
                    ? 'pcf-high'
                    : 'pcf';
            }

            if (effectTarget.getRuntimeLayer) {
              const layer = effectTarget.getRuntimeLayer();
              if (this._isShadowFittedToCamera) {
                if (this._light.shadow.cascades !== 3) {
                  this._light.shadow.cascades = 3;
                  this._light.shadow.bounds = undefined;
                }
                this._light.shadow.maxDistance =
                  this._shadowDistance * inverseWorldScale;
              } else {
                this._light.shadow.cascades = undefined;
                this._shadowCenter.set(
                  layer.getCameraX() * inverseWorldScale,
                  -layer.getCameraY() * inverseWorldScale,
                  layer.getCameraZ(layer.getInitialCamera3DFieldOfView()) *
                    inverseWorldScale
                );
                this._light.shadow.bounds = PIXI3D.Box.fromCenterSize(
                  this._shadowCenter,
                  this._frustumSize * inverseWorldScale
                );
              }
            }

            const biasMultiplier =
              this._shadowMapSize < 1024
                ? 2
                : this._shadowMapSize < 2048
                  ? 1.25
                  : 1;
            this._light.shadow.bias =
              this._minimumShadowBias > 0
                ? this._minimumShadowBias * biasMultiplier * inverseWorldScale
                : 0.001;

            const frustumSize = this._isShadowFittedToCamera
              ? this._shadowDistance
              : this._frustumSize;
            this._light.shadow.normalBias =
              this._shadowNormalBias > 0
                ? (this._shadowNormalBias * frustumSize * inverseWorldScale) /
                  this._shadowMapSize
                : undefined;

            this._updateLightOrientation(
              this._distanceFromCamera * inverseWorldScale
            );
          }

          private _updateLightOrientation(lightDistance: float): void {
            const dist = Math.max(1, lightDistance);
            if (this._top === 'Y-') {
              // In @pixi/3d world coordinates, Y+ corresponds to GDevelop Y-.
              this._lightDirection.set(
                dist *
                  Math.cos(gdjs.toRad(-this._rotation + 90)) *
                  Math.cos(gdjs.toRad(this._elevation)),
                dist * Math.sin(gdjs.toRad(this._elevation)),
                dist *
                  Math.sin(gdjs.toRad(-this._rotation + 90)) *
                  Math.cos(gdjs.toRad(this._elevation))
              );
              this._upVector.x = Math.cos(gdjs.toRad(this._rotation));
              this._upVector.y = 0;
              this._upVector.z = -Math.sin(gdjs.toRad(this._rotation));
            } else {
              this._lightDirection.set(
                dist *
                  Math.cos(gdjs.toRad(this._rotation)) *
                  Math.cos(gdjs.toRad(this._elevation)),
                -dist *
                  Math.sin(gdjs.toRad(this._rotation)) *
                  Math.cos(gdjs.toRad(this._elevation)),
                dist * Math.sin(gdjs.toRad(this._elevation))
              );
              this._upVector.x = 0;
              this._upVector.y = 1;
              this._upVector.z = 0;
            }
            this._light.position.copyFrom(this._lightDirection);
            this._light.lookAt({ x: 0, y: 0, z: 0 }, this._upVector);
          }

          updateDoubleParameter(parameterName: string, value: number): void {
            if (parameterName === 'intensity') {
              this._light.intensity = value;
            } else if (parameterName === 'elevation') {
              this._elevation = value;
            } else if (parameterName === 'rotation') {
              this._rotation = value;
            } else if (parameterName === 'distanceFromCamera') {
              this._distanceFromCamera = value;
            } else if (parameterName === 'frustumSize') {
              this._frustumSize = value;
            } else if (parameterName === 'shadowDistance') {
              this._shadowDistance = value;
            } else if (parameterName === 'minimumShadowBias') {
              this._minimumShadowBias = value;
            } else if (parameterName === 'shadowNormalBias') {
              this._shadowNormalBias = Math.max(0, value);
            } else if (parameterName === 'shadowIntensity') {
              // Note: `@pixi/3d@0.1.0` `LightShadow` does not yet expose `shadowIntensity`.
              this._shadowIntensity = gdjs.evtTools.common.clamp(value, 0, 1);
            } else if (parameterName === 'shadowSoftness') {
              this._shadowSoftness = Math.max(0, value);
            }
          }
          getDoubleParameter(parameterName: string): number {
            if (parameterName === 'intensity') {
              return this._light.intensity;
            } else if (parameterName === 'elevation') {
              return this._elevation;
            } else if (parameterName === 'rotation') {
              return this._rotation;
            } else if (parameterName === 'distanceFromCamera') {
              return this._distanceFromCamera;
            } else if (parameterName === 'frustumSize') {
              return this._frustumSize;
            } else if (parameterName === 'shadowDistance') {
              return this._shadowDistance;
            } else if (parameterName === 'minimumShadowBias') {
              return this._minimumShadowBias;
            } else if (parameterName === 'shadowNormalBias') {
              return this._shadowNormalBias;
            } else if (parameterName === 'shadowIntensity') {
              return this._shadowIntensity;
            } else if (parameterName === 'shadowSoftness') {
              return this._shadowSoftness;
            }
            return 0;
          }
          updateStringParameter(parameterName: string, value: string): void {
            if (parameterName === 'color') {
              this._light.color = gdjs.rgbOrHexStringToNumber(value);
            }
            if (parameterName === 'top') {
              this._top = value;
            }
            if (parameterName === 'shadowRenderingMode') {
              this._isShadowFittedToCamera = value === 'fittedToCameraView';
            }
            if (parameterName === 'shadowQuality') {
              if (value === 'low') {
                this._shadowQuality = 'low';
                this._shadowMapSize = 512;
              } else if (value === 'medium') {
                this._shadowQuality = 'medium';
                this._shadowMapSize = 1024;
              } else if (value === 'high') {
                this._shadowQuality = 'high';
                this._shadowMapSize = 2048;
              }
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
          updateBooleanParameter(parameterName: string, value: boolean): void {
            if (parameterName === 'isCastingShadow') {
              this._light.castShadow = value;
            }
          }
          getNetworkSyncData(): DirectionalLightFilterNetworkSyncData {
            return {
              i: this._light.intensity,
              c: this._light.color.toNumber(),
              e: this._elevation,
              r: this._rotation,
              t: this._top,
            };
          }
          updateFromNetworkSyncData(
            syncData: DirectionalLightFilterNetworkSyncData
          ): void {
            this._light.intensity = syncData.i;
            this._light.color = syncData.c;
            this._elevation = syncData.e;
            this._rotation = syncData.r;
            this._top = syncData.t;
          }
        })();
      }
    })()
  );
}
