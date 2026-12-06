namespace gdjs {
  interface SkyboxFilterNetworkSyncData {
    ei?: number;
    bi?: number;
    t?: string;
  }
  const getView3D = (target: EffectsTarget): PIXI3D.View3D | null => {
    if (target instanceof gdjs.Layer) {
      return target.getRenderer().getView3D();
    }
    return null;
  };
  gdjs.PixiFiltersTools.registerFilterCreator(
    'Scene3D::Skybox',
    new (class implements gdjs.PixiFiltersTools.FilterCreator {
      makeFilter(
        target: EffectsTarget,
        effectData: EffectData
      ): gdjs.PixiFiltersTools.Filter {
        if (typeof PIXI3D === 'undefined') {
          return new gdjs.PixiFiltersTools.EmptyFilter();
        }
        return new (class implements gdjs.PixiFiltersTools.Filter {
          _cubeTexture: PIXI.CubeTexture;
          _oldBackground:
            | PIXI.CubeTexture
            | PIXI3D.Hemisphere
            | number
            | null = null;
          _isEnabled: boolean = false;
          _environmentIntensity: float = 1;
          _backgroundIntensity: float = 1;
          _top: string = effectData.stringParameters.top || 'Y-';

          constructor() {
            this._cubeTexture = this._getCubeTexture();
          }

          private _getCubeTexture(): PIXI.CubeTexture {
            return target
              .getRuntimeScene()
              .getGame()
              .getImageManager()
              .getCubeTexture(
                effectData.stringParameters.rightFaceResourceName,
                effectData.stringParameters.leftFaceResourceName,
                effectData.stringParameters.topFaceResourceName,
                effectData.stringParameters.bottomFaceResourceName,
                effectData.stringParameters.frontFaceResourceName,
                effectData.stringParameters.backFaceResourceName
              );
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
            if (!view3D) {
              return false;
            }
            this._oldBackground = view3D.background;
            view3D.background = this._cubeTexture;
            if (!view3D.environment) {
              view3D.environment = this._cubeTexture;
            }
            this._isEnabled = true;
            return true;
          }
          removeEffect(effectTarget: EffectsTarget): boolean {
            const view3D = getView3D(effectTarget);
            if (!view3D) {
              return false;
            }
            view3D.background = this._oldBackground;
            if (view3D.environment === this._cubeTexture) {
              view3D.environment = null;
            }
            this._isEnabled = false;
            return true;
          }
          updatePreRender(effectTarget: gdjs.EffectsTarget): void {}
          // Note: `@pixi/3d@0.1.0` `View3D` does not yet expose `environmentIntensity`,
          // `backgroundIntensity`, or skybox `top` axis rotation; keep stored for serialization.
          updateDoubleParameter(parameterName: string, value: number): void {
            if (parameterName === 'environmentIntensity') {
              this._environmentIntensity = value;
            } else if (parameterName === 'backgroundIntensity') {
              this._backgroundIntensity = value;
            }
          }
          getDoubleParameter(parameterName: string): number {
            if (parameterName === 'environmentIntensity') {
              return this._environmentIntensity;
            } else if (parameterName === 'backgroundIntensity') {
              return this._backgroundIntensity;
            }
            return 0;
          }
          updateStringParameter(parameterName: string, value: string): void {
            if (parameterName === 'top') {
              this._top = value;
            }
          }
          updateColorParameter(parameterName: string, value: number): void {}
          getColorParameter(parameterName: string): number {
            return 0;
          }
          updateBooleanParameter(parameterName: string, value: boolean): void {}
          getNetworkSyncData(): SkyboxFilterNetworkSyncData {
            return {
              ei: this._environmentIntensity,
              bi: this._backgroundIntensity,
              t: this._top,
            };
          }
          updateFromNetworkSyncData(
            syncData: SkyboxFilterNetworkSyncData
          ): void {
            if (syncData.ei !== undefined) {
              this._environmentIntensity = syncData.ei;
            }
            if (syncData.bi !== undefined) {
              this._backgroundIntensity = syncData.bi;
            }
            if (syncData.t !== undefined) {
              this._top = syncData.t;
            }
          }
        })();
      }
    })()
  );
}
