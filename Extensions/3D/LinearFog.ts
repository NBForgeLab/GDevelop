namespace gdjs {
  interface LinearFogFilterNetworkSyncData {
    n: number;
    f: number;
    c: number;
  }
  gdjs.PixiFiltersTools.registerFilterCreator(
    'Scene3D::LinearFog',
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
          private _near: float = 200;
          private _far: float = 2000;
          fog: PIXI3D.Fog;

          constructor() {
            super();
            this.fog = {
              type: 'linear',
              color: this._color,
              near: this._near,
              far: this._far,
            };
          }

          getViewSettings() {
            return { fog: this.fog };
          }
          updatePreRender(target: gdjs.EffectsTarget): void {
            this._updateFogDistances();
          }
          private _updateFogDistances(): void {
            const scene = target.getRuntimeScene().getScene();
            const inverseWorldScale = scene.getRenderer3DInverseWorldScale();
            this.fog.near = this._near * inverseWorldScale;
            this.fog.far =
              Math.max(this._near + 0.0001, this._far) * inverseWorldScale;
          }
          updateDoubleParameter(parameterName: string, value: number): void {
            if (!Number.isFinite(value)) return;
            if (parameterName === 'near') {
              this._near = Math.max(0, value);
            } else if (parameterName === 'far') {
              this._far = Math.max(0, value);
            }
            this._updateFogDistances();
          }
          getDoubleParameter(parameterName: string): number {
            if (parameterName === 'near') {
              return this._near;
            } else if (parameterName === 'far') {
              return this._far;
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
          getNetworkSyncData(): LinearFogFilterNetworkSyncData {
            return {
              n: this._near,
              f: this._far,
              c: this._color,
            };
          }
          updateFromNetworkSyncData(
            data: LinearFogFilterNetworkSyncData
          ): void {
            this._near = data.n;
            this._far = data.f;
            this._updateFogDistances();
            this._color = data.c;
            this.fog.color = data.c;
          }
        })();
      }
    })()
  );
}
