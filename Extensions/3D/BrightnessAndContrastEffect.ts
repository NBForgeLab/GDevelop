namespace gdjs {
  interface BrightnessAndContrastFilterNetworkSyncData {
    b: number;
    c: number;
  }

  class BrightnessAndContrastPostEffect extends PIXI3D.PostEffect {
    protected readonly uniforms = new PIXI.UniformGroup({
      // x: brightness, y: contrast
      uParams: { value: new Float32Array([0, 0, 0, 0]), type: 'vec4<f32>' },
    });

    protected readonly fragment: PIXI3D.EffectFragment = {
      gpu: /* wgsl */ `
        fn effect(uv: vec2<f32>) -> vec4<f32> {
          var texColor = sampleColor(uv);
          if (texColor.a <= 0.0 && max(texColor.r, max(texColor.g, texColor.b)) <= 0.0) {
            return texColor;
          }
          let opacity = clamp(texColor.a, 0.0, 1.0);
          let scale = select(1.0, opacity, opacity > 0.0);
          var color = texColor.rgb / scale + fx.uParams.x;
          let contrast = fx.uParams.y;
          if (contrast > 0.0) {
            color = (color - 0.5) / max(1.0 - contrast, 0.0001) + 0.5;
          } else {
            color = (color - 0.5) * (1.0 + contrast) + 0.5;
          }
          return vec4<f32>(max(color, vec3<f32>(0.0)) * scale, texColor.a);
        }
      `,
      gl: /* glsl */ `
        vec4 effect(vec2 uv) {
          vec4 texColor = sampleColor(uv);
          if (texColor.a <= 0.0 && max(texColor.r, max(texColor.g, texColor.b)) <= 0.0) {
            return texColor;
          }
          float opacity = clamp(texColor.a, 0.0, 1.0);
          float scale = opacity > 0.0 ? opacity : 1.0;
          vec3 color = texColor.rgb / scale + uParams.x;
          float contrast = uParams.y;
          if (contrast > 0.0) {
            color = (color - 0.5) / max(1.0 - contrast, 0.0001) + 0.5;
          } else {
            color = (color - 0.5) * (1.0 + contrast) + 0.5;
          }
          return vec4(max(color, vec3(0.0)) * scale, texColor.a);
        }
      `,
    };

    constructor() {
      super({ stage: 'afterToneMapping' });
    }

    get brightness(): number {
      return (this.uniforms.uniforms.uParams as Float32Array)[0];
    }
    set brightness(value: number) {
      this.writeLane(this.uniforms, 'uParams', 0, value);
    }
    get contrast(): number {
      return (this.uniforms.uniforms.uParams as Float32Array)[1];
    }
    set contrast(value: number) {
      this.writeLane(this.uniforms, 'uParams', 1, value);
    }
  }

  gdjs.PixiFiltersTools.registerFilterCreator(
    'Scene3D::BrightnessAndContrast',
    new (class implements gdjs.PixiFiltersTools.FilterCreator {
      makeFilter(
        target: EffectsTarget,
        effectData: EffectData
      ): gdjs.PixiFiltersTools.Filter {
        if (typeof PIXI3D === 'undefined') {
          return new gdjs.PixiFiltersTools.EmptyFilter();
        }
        return new (class implements gdjs.PixiFiltersTools.Filter {
          pass: BrightnessAndContrastPostEffect;
          _isEnabled: boolean;
          _isApplied: boolean;

          constructor() {
            this.pass = new BrightnessAndContrastPostEffect();
            this.pass.enabled = false;
            this._isEnabled = false;
            this._isApplied = false;
          }

          isEnabled(target: EffectsTarget): boolean {
            return this._isEnabled;
          }
          setEnabled(target: EffectsTarget, enabled: boolean): boolean {
            if (this._isEnabled === enabled) {
              return true;
            }
            if (!this._isApplied) {
              return enabled ? this.applyEffect(target) : true;
            }
            this.pass.enabled = enabled;
            this._isEnabled = enabled;
            return true;
          }
          applyEffect(target: EffectsTarget): boolean {
            if (!(target instanceof gdjs.Layer)) {
              return false;
            }
            this.pass.enabled = true;
            this._isEnabled = true;
            this._isApplied = true;
            target
              .getRenderer()
              .addPostProcessingPass(this.pass, effectData.name);
            return true;
          }
          removeEffect(target: EffectsTarget): boolean {
            if (!(target instanceof gdjs.Layer)) {
              return false;
            }
            target.getRenderer().removePostProcessingPass(this.pass);
            this.pass.enabled = false;
            this._isEnabled = false;
            this._isApplied = false;
            return true;
          }
          updatePreRender(target: gdjs.EffectsTarget): void {}
          updateDoubleParameter(parameterName: string, value: number): void {
            if (parameterName === 'brightness') {
              this.pass.brightness = value;
            }
            if (parameterName === 'contrast') {
              this.pass.contrast = value;
            }
          }
          getDoubleParameter(parameterName: string): number {
            if (parameterName === 'brightness') {
              return this.pass.brightness;
            }
            if (parameterName === 'contrast') {
              return this.pass.contrast;
            }
            return 0;
          }
          updateStringParameter(parameterName: string, value: string): void {}
          updateColorParameter(parameterName: string, value: number): void {}
          getColorParameter(parameterName: string): number {
            return 0;
          }
          updateBooleanParameter(parameterName: string, value: boolean): void {}
          getNetworkSyncData(): BrightnessAndContrastFilterNetworkSyncData {
            return {
              b: this.pass.brightness,
              c: this.pass.contrast,
            };
          }
          updateFromNetworkSyncData(
            data: BrightnessAndContrastFilterNetworkSyncData
          ) {
            this.pass.brightness = data.b;
            this.pass.contrast = data.c;
          }
        })();
      }
    })()
  );
}
