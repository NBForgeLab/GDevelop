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
        return new (class extends gdjs.PixiFiltersTools.ViewSettingsFilter {
          _mode: ToneMappingMode = 'None';
          _exposure: number = 1;

          getViewSettings() {
            return {
              toneMapping: toneMappingModes[this._mode],
              toneExposure: this._exposure,
            };
          }
          updateDoubleParameter(parameterName: string, value: number): void {
            if (parameterName !== 'exposure') return;
            const next = Number.isFinite(value) ? Math.max(0, value) : 1;
            if (this._exposure === next) return;
            this._exposure = next;
            this.refreshView();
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
            this.refreshView();
          }
          getNetworkSyncData(): ToneMappingFilterNetworkSyncData {
            return {
              m: this._mode,
              e: this._exposure,
            };
          }
          updateFromNetworkSyncData(data: ToneMappingFilterNetworkSyncData) {
            this._setMode(data.m);
            this.updateDoubleParameter('exposure', data.e);
          }
        })();
      }
    })()
  );
}
