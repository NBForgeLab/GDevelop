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
        return new (class implements gdjs.PixiFiltersTools.Filter {
          _exposure: number = 1;
          _isEnabled: boolean = false;

          private _syncViewExposure(effectTarget: EffectsTarget): void {
            if (this._isEnabled && effectTarget instanceof gdjs.Layer) {
              const view3D = effectTarget.getRenderer().getView3D();
              if (view3D) {
                view3D.exposure = this._exposure;
              }
            }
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
            if (!(effectTarget instanceof gdjs.Layer)) {
              return false;
            }
            const view3D = effectTarget.getRenderer().getView3D();
            if (!view3D) {
              return false;
            }
            this._isEnabled = true;
            view3D.exposure = this._exposure;
            return true;
          }
          removeEffect(effectTarget: EffectsTarget): boolean {
            if (!(effectTarget instanceof gdjs.Layer)) {
              return false;
            }
            const view3D = effectTarget.getRenderer().getView3D();
            if (view3D) {
              view3D.exposure = 1;
            }
            this._isEnabled = false;
            return true;
          }
          updatePreRender(effectTarget: gdjs.EffectsTarget): void {
            this._syncViewExposure(effectTarget);
          }
          updateDoubleParameter(parameterName: string, value: number): void {
            if (parameterName === 'exposure') {
              this._exposure = Math.max(0, value);
              this._syncViewExposure(target);
            }
          }
          getDoubleParameter(parameterName: string): number {
            if (parameterName === 'exposure') {
              return this._exposure;
            }
            return 0;
          }
          updateStringParameter(parameterName: string, value: string): void {}
          updateColorParameter(parameterName: string, value: number): void {}
          getColorParameter(parameterName: string): number {
            return 0;
          }
          updateBooleanParameter(parameterName: string, value: boolean): void {}
          getNetworkSyncData(): ExposureFilterNetworkSyncData {
            return { e: this._exposure };
          }
          updateFromNetworkSyncData(
            syncData: ExposureFilterNetworkSyncData
          ): void {
            this._exposure = syncData.e;
            this._syncViewExposure(target);
          }
        })();
      }
    })()
  );
}
