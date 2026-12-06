namespace gdjs {
  interface AmbientLightFilterNetworkSyncData {
    i: number;
    c: number;
  }
  gdjs.PixiFiltersTools.registerFilterCreator(
    'Scene3D::AmbientLight',
    new (class implements gdjs.PixiFiltersTools.FilterCreator {
      makeFilter(
        target: EffectsTarget,
        effectData: EffectData
      ): gdjs.PixiFiltersTools.Filter {
        if (typeof PIXI3D === 'undefined') {
          return new gdjs.PixiFiltersTools.EmptyFilter();
        }
        return new (class implements gdjs.PixiFiltersTools.Filter {
          light: PIXI3D.AmbientLight;
          _isEnabled: boolean;

          constructor() {
            this.light = new PIXI3D.AmbientLight({ intensity: 1 });
            this._isEnabled = false;
          }

          isEnabled(target: EffectsTarget): boolean {
            return this._isEnabled;
          }
          setEnabled(target: EffectsTarget, enabled: boolean): boolean {
            if (this._isEnabled === enabled) {
              return true;
            }
            if (enabled) {
              return this.applyEffect(target);
            } else {
              return this.removeEffect(target);
            }
          }
          applyEffect(target: EffectsTarget): boolean {
            const container = target.get3DRendererObject() as
              | PIXI3D.Container3D
              | null
              | undefined;
            if (!container) {
              return false;
            }
            container.addChild(this.light);
            this._isEnabled = true;
            return true;
          }
          removeEffect(target: EffectsTarget): boolean {
            const container = target.get3DRendererObject() as
              | PIXI3D.Container3D
              | null
              | undefined;
            if (!container) {
              return false;
            }
            container.removeChild(this.light);
            this._isEnabled = false;
            return true;
          }
          updatePreRender(target: gdjs.EffectsTarget): void {}
          updateDoubleParameter(parameterName: string, value: number): void {
            if (parameterName === 'intensity') {
              this.light.intensity = value;
            }
          }
          getDoubleParameter(parameterName: string): number {
            if (parameterName === 'intensity') {
              return this.light.intensity;
            }
            return 0;
          }
          updateStringParameter(parameterName: string, value: string): void {
            if (parameterName === 'color') {
              this.light.color = gdjs.rgbOrHexStringToNumber(value);
            }
          }
          updateColorParameter(parameterName: string, value: number): void {
            if (parameterName === 'color') {
              this.light.color = value;
            }
          }
          getColorParameter(parameterName: string): number {
            if (parameterName === 'color') {
              return this.light.color.toNumber();
            }
            return 0;
          }
          updateBooleanParameter(parameterName: string, value: boolean): void {}
          getNetworkSyncData(): AmbientLightFilterNetworkSyncData {
            return {
              i: this.light.intensity,
              c: this.light.color.toNumber(),
            };
          }
          updateFromNetworkSyncData(data: AmbientLightFilterNetworkSyncData) {
            this.light.intensity = data.i;
            this.light.color = data.c;
          }
        })();
      }
    })()
  );
}
