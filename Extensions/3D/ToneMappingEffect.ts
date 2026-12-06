namespace gdjs {
  interface ToneMappingFilterNetworkSyncData {
    m: string;
    e: number;
  }

  const toneMappingModes: Record<string, PIXI3D.ToneMapping> = {
    None: 'none',
    ACES: 'aces',
    Reinhard: 'reinhard',
    Uncharted2: 'uncharted2',
  };
  type ToneMappingMode = keyof typeof toneMappingModes;
  const isToneMappingMode = (mode: string): mode is ToneMappingMode =>
    Object.prototype.hasOwnProperty.call(toneMappingModes, mode);

  gdjs.PixiFiltersTools.registerFilterCreator(
    'Scene3D::ToneMapping',
    new (class implements gdjs.PixiFiltersTools.FilterCreator {
      makeFilter(
        target: EffectsTarget,
        effectData: EffectData
      ): gdjs.PixiFiltersTools.Filter {
        if (typeof PIXI3D === 'undefined') {
          return new gdjs.PixiFiltersTools.EmptyFilter();
        }
        return new (class implements gdjs.PixiFiltersTools.Filter {
          _isEnabled: boolean = false;
          _mode: ToneMappingMode = 'None';
          _exposure: number = 1;

          private _applyToView(effectTarget: EffectsTarget): boolean {
            if (!(effectTarget instanceof gdjs.Layer)) {
              return false;
            }
            const view3D = effectTarget.getRenderer().getView3D();
            if (!view3D) {
              return false;
            }
            view3D.toneMapping = toneMappingModes[this._mode];
            if (this._exposure !== 1) {
              view3D.exposure = this._exposure;
            }
            return true;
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
            if (!this._applyToView(effectTarget)) {
              return false;
            }
            this._isEnabled = true;
            return true;
          }
          removeEffect(effectTarget: EffectsTarget): boolean {
            if (!(effectTarget instanceof gdjs.Layer)) {
              return false;
            }
            const view3D = effectTarget.getRenderer().getView3D();
            if (view3D) {
              view3D.toneMapping = 'none';
              if (this._exposure !== 1) {
                view3D.exposure = 1;
              }
            }
            this._isEnabled = false;
            return true;
          }
          updatePreRender(effectTarget: gdjs.EffectsTarget): void {}
          updateDoubleParameter(parameterName: string, value: number): void {
            if (parameterName === 'exposure') {
              this._exposure = Math.max(0, value);
              if (this._isEnabled && target instanceof gdjs.Layer) {
                const view3D = target.getRenderer().getView3D();
                if (view3D) {
                  view3D.exposure = this._exposure;
                }
              }
            }
          }
          getDoubleParameter(parameterName: string): number {
            if (parameterName === 'exposure') {
              return this._exposure;
            }
            return 0;
          }
          updateStringParameter(parameterName: string, value: string): void {
            if (parameterName === 'mode') {
              this._setMode(value);
            }
          }
          _setMode(mode: string): void {
            if (!isToneMappingMode(mode) || mode === this._mode) {
              return;
            }
            this._mode = mode;
            if (this._isEnabled) {
              this._applyToView(target);
            }
          }
          updateColorParameter(parameterName: string, value: number): void {}
          getColorParameter(parameterName: string): number {
            return 0;
          }
          updateBooleanParameter(parameterName: string, value: boolean): void {}
          getNetworkSyncData(): ToneMappingFilterNetworkSyncData {
            return {
              m: this._mode,
              e: this._exposure,
            };
          }
          updateFromNetworkSyncData(data: ToneMappingFilterNetworkSyncData) {
            this._setMode(data.m);
            this._exposure = data.e;
            if (this._isEnabled) {
              this._applyToView(target);
            }
          }
        })();
      }
    })()
  );
}
