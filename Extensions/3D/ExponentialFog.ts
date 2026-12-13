namespace gdjs {
  interface ExponentialFogFilterNetworkSyncData {
    mode: 'exponential' | 'exp2';
    d: number;
    c: number;
  }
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
        return new (class extends gdjs.PixiFiltersTools.ViewSettingsFilter {
          private _color: number = 0xffffff;
          // In scene units: converted to world units before each rendering,
          // as the world scale can change in the editor.
          private _density: float = 0.0012;
          fog: PIXI3D.Fog;

          constructor() {
            super();
            this.fog = {
              type: 'exp2',
              color: this._color,
              density: this._density,
            };
          }

          getViewSettings() {
            return { fog: this.fog };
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
            if (parameterName === 'density' && Number.isFinite(value)) {
              this._density = Math.max(0, value);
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
            if (
              parameterName === 'mode' &&
              value !== this.fog.type &&
              (value === 'exponential' || value === 'exp2')
            ) {
              this.fog = { ...this.fog, type: value };
              this.refreshView();
            }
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
          getNetworkSyncData(): ExponentialFogFilterNetworkSyncData {
            return {
              mode: this.fog.type === 'exponential' ? 'exponential' : 'exp2',
              d: this._density,
              c: this._color,
            };
          }
          updateFromNetworkSyncData(
            syncData: ExponentialFogFilterNetworkSyncData
          ): void {
            this.updateStringParameter('mode', syncData.mode);
            this.updateDoubleParameter('density', syncData.d);
            this._color = syncData.c;
            this.fog.color = syncData.c;
          }
        })();
      }
    })()
  );
}
