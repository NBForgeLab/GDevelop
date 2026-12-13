namespace gdjs {
  interface ExposureFilterNetworkSyncData {
    e: number;
  }
  gdjs.PixiFiltersTools.registerFilterCreator(
    'Scene3D::Exposure',
    new (class implements gdjs.PixiFiltersTools.FilterCreator {
      makeFilter(
        target: EffectsTarget,
        effectData: EffectData
      ): gdjs.PixiFiltersTools.Filter {
        if (typeof PIXI3D === 'undefined') {
          return new gdjs.PixiFiltersTools.EmptyFilter();
        }
        return new (class extends gdjs.PixiFiltersTools.ViewSettingsFilter {
          _exposure: number = 1;

          getViewSettings() {
            return { exposure: this._exposure };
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
          getNetworkSyncData(): ExposureFilterNetworkSyncData {
            return { e: this._exposure };
          }
          updateFromNetworkSyncData(
            syncData: ExposureFilterNetworkSyncData
          ): void {
            this.updateDoubleParameter('exposure', syncData.e);
          }
        })();
      }
    })()
  );
}
