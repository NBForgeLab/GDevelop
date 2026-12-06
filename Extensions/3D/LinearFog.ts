namespace gdjs {
  interface LinearFogFilterNetworkSyncData {
    n: number;
    f: number;
    c: number;
  }
  const getView3D = (target: EffectsTarget): PIXI3D.View3D | null => {
    if (target instanceof gdjs.Layer) {
      return target.getRenderer().getView3D();
    }
    return null;
  };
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
        return new (class implements gdjs.PixiFiltersTools.Filter {
          private _color: number = 0xffffff;
          // In scene units: converted to world units before each rendering,
          // as the world scale can change in the editor.
          private _near: float = 200;
          private _far: float = 2000;
          fog: PIXI3D.Fog;

          constructor() {
            this.fog = {
              type: 'linear',
              color: this._color,
              near: this._near,
              far: this._far,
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
            this._updateFogDistances();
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
            this._updateFogDistances();
          }
          private _updateFogDistances(): void {
            const scene = target.getRuntimeScene().getScene();
            const inverseWorldScale = scene.getRenderer3DInverseWorldScale();
            this.fog.near = this._near * inverseWorldScale;
            this.fog.far = this._far * inverseWorldScale;
          }
          updateDoubleParameter(parameterName: string, value: number): void {
            if (parameterName === 'near') {
              this._near = value;
            } else if (parameterName === 'far') {
              this._far = value;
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
          updateBooleanParameter(parameterName: string, value: boolean): void {}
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
