namespace gdjs {
  interface N8AOFilterNetworkSyncData {
    r: number;
    d: number;
    i: number;
    c: number;
  }
  const qualitySamples: Record<string, number> = {
    Performance: 4,
    Low: 8,
    Medium: 12,
    High: 16,
    Ultra: 32,
  };
  gdjs.PixiFiltersTools.registerFilterCreator(
    'Scene3D::N8AO',
    new (class implements gdjs.PixiFiltersTools.FilterCreator {
      makeFilter(
        target: EffectsTarget,
        effectData: EffectData
      ): gdjs.PixiFiltersTools.Filter {
        if (typeof PIXI3D === 'undefined') {
          return new gdjs.PixiFiltersTools.EmptyFilter();
        }
        return new (class implements gdjs.PixiFiltersTools.Filter {
          pass: PIXI3D.SsaoEffect;
          _isEnabled: boolean;
          _isApplied: boolean;
          _target: EffectsTarget = target;
          // In scene units: converted to world units before each rendering,
          // as the world scale can change in the editor.
          _radius: float = 100;
          _distanceFalloff: float = 1;
          // Stored for parameter and network-sync compatibility; PIXI3D.SsaoEffect
          // multiplies scene RGB by scalar occlusion and does not support tint color.
          _color: number = 0x000000;

          constructor() {
            this.pass = new PIXI3D.SsaoEffect({
              radius: 1,
              intensity: 3,
              samples: qualitySamples.Performance,
              resolution: 1,
            });
            this.pass.enabled = false;
            this._isEnabled = false;
            this._isApplied = false;
          }

          isEnabled(effectTarget: EffectsTarget): boolean {
            return this._isEnabled;
          }
          setEnabled(effectTarget: EffectsTarget, enabled: boolean): boolean {
            if (this._isEnabled === enabled) {
              return true;
            }
            if (!this._isApplied) {
              return enabled ? this.applyEffect(effectTarget) : true;
            }
            this.pass.enabled = enabled;
            this._isEnabled = enabled;
            return true;
          }
          applyEffect(effectTarget: EffectsTarget): boolean {
            if (!(effectTarget instanceof gdjs.Layer)) {
              return false;
            }
            this._target = effectTarget;
            this.pass.enabled = true;
            this._isEnabled = true;
            this._isApplied = true;
            effectTarget
              .getRenderer()
              .addPostProcessingPass(this.pass, effectData.name);
            return true;
          }
          removeEffect(effectTarget: EffectsTarget): boolean {
            if (!(effectTarget instanceof gdjs.Layer)) {
              return false;
            }
            effectTarget.getRenderer().removePostProcessingPass(this.pass);
            this.pass.enabled = false;
            this._isEnabled = false;
            this._isApplied = false;
            return true;
          }
          updatePreRender(effectTarget: gdjs.EffectsTarget): void {
            this._target = effectTarget;
            this._updateRadius(effectTarget);
          }
          _updateRadius(effectTarget: EffectsTarget): void {
            const aoRadius =
              this._radius *
              effectTarget
                .getRuntimeScene()
                .getScene()
                .getRenderer3DInverseWorldScale();
            if (this.pass.radius !== aoRadius) {
              this.pass.radius = aoRadius;
            }
            const maxDistance =
              aoRadius * Math.max(0.01, this._distanceFalloff);
            if (this.pass.maxDistance !== maxDistance) {
              this.pass.maxDistance = maxDistance;
            }
          }
          updateDoubleParameter(parameterName: string, value: number): void {
            if (parameterName === 'radius') {
              this._radius = value;
              this._updateRadius(this._target);
            }
            if (parameterName === 'distanceFalloff') {
              this._distanceFalloff = value;
              this._updateRadius(this._target);
            }
            if (parameterName === 'intensity') {
              this.pass.intensity = value;
            }
          }
          getDoubleParameter(parameterName: string): number {
            if (parameterName === 'radius') {
              return this._radius;
            }
            if (parameterName === 'distanceFalloff') {
              return this._distanceFalloff;
            }
            if (parameterName === 'intensity') {
              return this.pass.intensity;
            }
            return 0;
          }
          updateStringParameter(parameterName: string, value: string): void {
            if (
              parameterName === 'quality' &&
              qualitySamples[value] !== undefined
            ) {
              this.pass.samples = qualitySamples[value];
            }
            if (parameterName === 'color') {
              this._color = gdjs.rgbOrHexStringToNumber(value);
            }
          }
          updateColorParameter(parameterName: string, value: number): void {
            if (parameterName === 'color') {
              this._color = value;
            }
          }
          getColorParameter(parameterName: string): number {
            if (parameterName === 'color') {
              return this._color;
            }
            return 0;
          }
          updateBooleanParameter(parameterName: string, value: boolean): void {}
          getNetworkSyncData(): N8AOFilterNetworkSyncData {
            return {
              r: this._radius,
              d: this._distanceFalloff,
              i: this.pass.intensity,
              c: this._color,
            };
          }
          updateFromNetworkSyncData(data: N8AOFilterNetworkSyncData) {
            this._radius = data.r;
            this._distanceFalloff = data.d;
            this._updateRadius(this._target);
            this.pass.intensity = data.i;
            this._color = data.c;
          }
        })();
      }
    })()
  );
}
