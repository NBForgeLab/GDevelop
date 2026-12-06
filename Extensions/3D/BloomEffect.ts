namespace gdjs {
  interface BloomFilterNetworkSyncData {
    s: number;
    r: number;
    t: number;
  }
  gdjs.PixiFiltersTools.registerFilterCreator(
    'Scene3D::Bloom',
    new (class implements gdjs.PixiFiltersTools.FilterCreator {
      makeFilter(
        target: EffectsTarget,
        effectData: EffectData
      ): gdjs.PixiFiltersTools.Filter {
        if (typeof PIXI3D === 'undefined') {
          return new gdjs.PixiFiltersTools.EmptyFilter();
        }
        return new (class implements gdjs.PixiFiltersTools.Filter {
          pass: PIXI3D.BloomEffect;
          _isEnabled: boolean;

          constructor() {
            this.pass = new PIXI3D.BloomEffect({
              intensity: 0.5,
              radius: 0.4,
              threshold: 0.85,
              resolution: 0.5,
            });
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
            if (!(target instanceof gdjs.Layer)) {
              return false;
            }
            target
              .getRenderer()
              .addPostProcessingPass(this.pass, effectData.name);
            this._isEnabled = true;
            return true;
          }
          removeEffect(target: EffectsTarget): boolean {
            if (!(target instanceof gdjs.Layer)) {
              return false;
            }
            target.getRenderer().removePostProcessingPass(this.pass);
            this._isEnabled = false;
            return true;
          }
          updatePreRender(target: gdjs.EffectsTarget): void {}
          updateDoubleParameter(parameterName: string, value: number): void {
            if (parameterName === 'strength') {
              this.pass.intensity = value;
            }
            if (parameterName === 'radius') {
              this.pass.radius = value;
            }
            if (parameterName === 'threshold') {
              this.pass.threshold = value;
            }
          }
          getDoubleParameter(parameterName: string): number {
            if (parameterName === 'strength') {
              return this.pass.intensity;
            }
            if (parameterName === 'radius') {
              return this.pass.radius;
            }
            if (parameterName === 'threshold') {
              return this.pass.threshold;
            }
            return 0;
          }
          updateStringParameter(parameterName: string, value: string): void {}
          updateColorParameter(parameterName: string, value: number): void {}
          getColorParameter(parameterName: string): number {
            return 0;
          }
          updateBooleanParameter(parameterName: string, value: boolean): void {}
          getNetworkSyncData(): BloomFilterNetworkSyncData {
            return {
              s: this.pass.intensity,
              r: this.pass.radius,
              t: this.pass.threshold,
            };
          }
          updateFromNetworkSyncData(data: BloomFilterNetworkSyncData) {
            this.pass.intensity = data.s;
            this.pass.radius = data.r;
            this.pass.threshold = data.t;
          }
        })();
      }
    })()
  );
}
