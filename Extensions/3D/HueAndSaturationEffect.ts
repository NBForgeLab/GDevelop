namespace gdjs {
  interface HueAndSaturationFilterExtra {
    h: number;
    s: number;
  }

  class HueAndSaturationPostEffect extends PIXI3D.PostEffect {
    protected readonly uniforms = new PIXI.UniformGroup({
      // x: normalized hue (-1..1), y: saturation (-1..1)
      uParams: { value: new Float32Array([0, 0, 0, 0]), type: 'vec4<f32>' },
    });

    protected readonly fragment: PIXI3D.EffectFragment = {
      gpu: /* wgsl */ `
        fn effect(uv: vec2<f32>) -> vec4<f32> {
          var texColor = sampleColor(uv);
          let opacity = clamp(texColor.a, 0.0, 1.0);
          if (opacity <= 0.0) {
            return texColor;
          }
          var rgb = texColor.rgb / opacity;
          let angle = fx.uParams.x * 3.14159265;
          let s = sin(angle);
          let c = cos(angle);
          let weights = (vec3<f32>(2.0 * c, -sqrt(3.0) * s - c, sqrt(3.0) * s - c) + 1.0) / 3.0;
          rgb = vec3<f32>(
            dot(rgb, weights.xyz),
            dot(rgb, weights.zxy),
            dot(rgb, weights.yzx)
          );
          let average = (rgb.r + rgb.g + rgb.b) / 3.0;
          let saturation = fx.uParams.y;
          if (saturation > 0.0) {
            rgb += (average - rgb) * (1.0 - 1.0 / (1.001 - saturation));
          } else {
            rgb += (average - rgb) * (-saturation);
          }
          return vec4<f32>(clamp(rgb, vec3<f32>(0.0), vec3<f32>(1.0)) * opacity, texColor.a);
        }
      `,
      gl: /* glsl */ `
        vec4 effect(vec2 uv) {
          vec4 texColor = sampleColor(uv);
          float opacity = clamp(texColor.a, 0.0, 1.0);
          if (opacity <= 0.0) {
            return texColor;
          }
          vec3 rgb = texColor.rgb / opacity;
          float angle = uParams.x * 3.14159265;
          float s = sin(angle);
          float c = cos(angle);
          vec3 weights = (vec3(2.0 * c, -sqrt(3.0) * s - c, sqrt(3.0) * s - c) + 1.0) / 3.0;
          rgb = vec3(
            dot(rgb, weights.xyz),
            dot(rgb, weights.zxy),
            dot(rgb, weights.yzx)
          );
          float average = (rgb.r + rgb.g + rgb.b) / 3.0;
          float saturation = uParams.y;
          if (saturation > 0.0) {
            rgb += (average - rgb) * (1.0 - 1.0 / (1.001 - saturation));
          } else {
            rgb += (average - rgb) * (-saturation);
          }
          return vec4(clamp(rgb, vec3(0.0), vec3(1.0)) * opacity, texColor.a);
        }
      `,
    };

    constructor() {
      super({ stage: 'beforeToneMapping' });
    }

    get hue(): number {
      return (this.uniforms.uniforms.uParams as Float32Array)[0];
    }
    set hue(value: number) {
      this.writeLane(this.uniforms, 'uParams', 0, value);
    }
    get saturation(): number {
      return (this.uniforms.uniforms.uParams as Float32Array)[1];
    }
    set saturation(value: number) {
      this.writeLane(this.uniforms, 'uParams', 1, value);
    }
  }

  gdjs.PixiFiltersTools.registerFilterCreator(
    'Scene3D::HueAndSaturation',
    new (class implements gdjs.PixiFiltersTools.FilterCreator {
      makeFilter(
        target: EffectsTarget,
        effectData: EffectData
      ): gdjs.PixiFiltersTools.Filter {
        if (typeof PIXI3D === 'undefined') {
          return new gdjs.PixiFiltersTools.EmptyFilter();
        }
        return new (class implements gdjs.PixiFiltersTools.Filter {
          pass: HueAndSaturationPostEffect;
          _isEnabled: boolean;
          _isApplied: boolean;

          constructor() {
            this.pass = new HueAndSaturationPostEffect();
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
            if (parameterName === 'hue') {
              this.pass.hue = value / 180;
            }
            if (parameterName === 'saturation') {
              this.pass.saturation = value;
            }
          }
          getDoubleParameter(parameterName: string): number {
            if (parameterName === 'hue') {
              return this.pass.hue * 180;
            }
            if (parameterName === 'saturation') {
              return this.pass.saturation;
            }
            return 0;
          }
          updateStringParameter(parameterName: string, value: string): void {}
          updateColorParameter(parameterName: string, value: number): void {}
          getColorParameter(parameterName: string): number {
            return 0;
          }
          updateBooleanParameter(parameterName: string, value: boolean): void {}
          getNetworkSyncData(): HueAndSaturationFilterExtra {
            return {
              h: this.pass.hue,
              s: this.pass.saturation,
            };
          }
          updateFromNetworkSyncData(
            syncData: HueAndSaturationFilterExtra
          ): void {
            this.pass.hue = syncData.h;
            this.pass.saturation = syncData.s;
          }
        })();
      }
    })()
  );
}
