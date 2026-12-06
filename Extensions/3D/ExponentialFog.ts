namespace gdjs {
  interface ExponentialFogFilterNetworkSyncData {
    d: number;
    c: number;
  }
  const getView3D = (target: EffectsTarget): PIXI3D.View3D | null => {
    if (target instanceof gdjs.Layer) {
      return target.getRenderer().getView3D();
    }
    return null;
  };
  gdjs.PixiFiltersTools.registerFilterCreator(
    'Scene3D::ExponentialFog',
    new (class implements gdjs.PixiFiltersTools.FilterCreator {
      makeFilter(
        target: EffectsTarget,
        effectData: EffectData
      ): gdjs.PixiFiltersTools.Filter {
        if (typeof PIXI3D === 'undefined') {
          return new gdjs.PixiFiltersTools.EmptyFilter();
        }
        return new (class implements gdjs.PixiFiltersTools.Filter {
          private _color: number = 0xffffff;
          // In scene units: converted to world units before each rendering,
          // as the world scale can change in the editor.
          private _density: float = 0.0012;
          fog: PIXI3D.Fog;

          constructor() {
            this.fog = {
              type: 'exp2',
              color: this._color,
              density: this._density,
            };
          }

          isEnabled(target: EffectsTarget): boolean {
            const view3D = getView3D(target);
            return view3D ? view3D.fog === this.fog : false;
          }
          setEnabled(target: EffectsTarget, enabled: boolean): boolean {
            if (enabled) {
              return this.applyEffect(target);
            } else {
              return this.removeEffect(target);
            }
          }
          applyEffect(target: EffectsTarget): boolean {
            const view3D = getView3D(target);
            if (!view3D) {
              return false;
            }
            this._updateFogDensity();
            view3D.fog = this.fog;
            return true;
          }
          removeEffect(target: EffectsTarget): boolean {
            const view3D = getView3D(target);
            if (!view3D) {
              return false;
            }
            if (view3D.fog === this.fog) {
              view3D.fog = null;
            }
            return true;
          }
          updatePreRender(target: gdjs.EffectsTarget): void {
            this._updateFogDensity();
          }
          private _updateFogDensity(): void {
            const scene = target.getRuntimeScene().getScene();
            const worldScale = scene.getRenderer3DWorldScale();
            this.fog.density = this._density * worldScale;
          }
          updateDoubleParameter(parameterName: string, value: number): void {
            if (parameterName === 'density') {
              this._density = value;
              this._updateFogDensity();
            }
          }
          getDoubleParameter(parameterName: string): number {
            if (parameterName === 'density') {
              return this._density;
            }
            return 0;
          }
          updateStringParameter(parameterName: string, value: string): void {
            if (parameterName === 'color') {
              this._color = gdjs.rgbOrHexStringToNumber(value);
              this.fog.color = this._color;
            }
          }
          updateColorParameter(parameterName: string, value: number): void {
            if (parameterName === 'color') {
              this._color = value;
              this.fog.color = value;
            }
          }
          getColorParameter(parameterName: string): number {
            if (parameterName === 'color') {
              return this._color;
            }
            return 0;
          }
          updateBooleanParameter(parameterName: string, value: boolean): void {}
          getNetworkSyncData(): ExponentialFogFilterNetworkSyncData {
            return {
              d: this._density,
              c: this._color,
            };
          }
          updateFromNetworkSyncData(
            syncData: ExponentialFogFilterNetworkSyncData
          ): void {
            this._density = syncData.d;
            this._updateFogDensity();
            this._color = syncData.c;
            this.fog.color = syncData.c;
          }
        })();
      }
    })()
  );
}
