namespace gdjs {
  interface HueAndSaturationFilterExtra {
    h: number;
    s: number;
  }

  const hueAndSaturationFragment: PIXI3D.EffectFragment = Object.freeze({
    gpu: /* wgsl */ `
        fn effect(uv: vec2<f32>) -> vec4<f32> {
          let color = sampleColor(uv);
          let w = fx.uParams.xyz;
          let rgb = vec3<f32>(dot(color.rgb, w), dot(color.rgb, w.zxy), dot(color.rgb, w.yzx));
          return vec4<f32>(max(rgb, vec3<f32>(0.0)), color.a);
        }
      `,
    gl: /* glsl */ `
        vec4 effect(vec2 uv) {
          vec4 color = sampleColor(uv);
          vec3 w = uParams.xyz;
          vec3 rgb = vec3(dot(color.rgb, w), dot(color.rgb, w.zxy), dot(color.rgb, w.yzx));
          return vec4(max(rgb, vec3(0.0)), color.a);
        }
      `,
  });

  const defineHueAndSaturationPostEffect = () =>
    class extends PIXI3D.PostEffect {
      private _hue = 0;
      private _saturation = 0;
      protected readonly uniforms = new PIXI.UniformGroup({
        uParams: { value: new Float32Array([1, 0, 0, 0]), type: 'vec4<f32>' },
      });

      protected readonly fragment = hueAndSaturationFragment;

      constructor() {
        super({ stage: 'afterToneMapping' });
      }

      private _updateTransform(): void {
        const params = this.uniforms.uniforms.uParams;
        // Rotation about the gray axis and a saturation gain of 0..2 form
        // a circulant matrix. Its rows sum to one. Transform premultiplied
        // RGB directly so bloom remains visible even at zero coverage.
        const angle = this._hue * Math.PI;
        const gain = 1 + this._saturation;
        const c = gain * Math.cos(angle);
        const s = gain * Math.sqrt(3) * Math.sin(angle);
        params[0] = (1 + 2 * c) / 3;
        params[1] = (1 - c - s) / 3;
        params[2] = (1 - c + s) / 3;
        this.uniforms.update();
      }

      get hue(): number {
        return this._hue;
      }
      set hue(value: number) {
        const next = gdjs.PixiFiltersTools.normalizedColorControl(value);
        if (this._hue === next) return;
        this._hue = next;
        this._updateTransform();
      }

      get saturation(): number {
        return this._saturation;
      }
      set saturation(value: number) {
        const next = gdjs.PixiFiltersTools.normalizedColorControl(value);
        if (this._saturation === next) return;
        this._saturation = next;
        this._updateTransform();
      }
    };
  let HueAndSaturationPostEffect:
    ReturnType<typeof defineHueAndSaturationPostEffect> | undefined;

  class HueAndSaturationFilter extends gdjs.PixiFiltersTools
    .PostProcessingFilter<
    InstanceType<ReturnType<typeof defineHueAndSaturationPostEffect>>
  > {
    constructor(target: EffectsTarget, name: string) {
      HueAndSaturationPostEffect ??= defineHueAndSaturationPostEffect();
      super(target, name, new HueAndSaturationPostEffect());
    }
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
    getNetworkSyncData(): HueAndSaturationFilterExtra {
      return {
        h: this.pass.hue,
        s: this.pass.saturation,
      };
    }
    updateFromNetworkSyncData(syncData: HueAndSaturationFilterExtra): void {
      this.pass.hue = syncData.h;
      this.pass.saturation = syncData.s;
    }
  }

  gdjs.PixiFiltersTools.registerFilterCreator('Scene3D::HueAndSaturation', {
    makeFilter(target, data) {
      return typeof PIXI3D === 'undefined'
        ? new gdjs.PixiFiltersTools.EmptyFilter()
        : new HueAndSaturationFilter(target, data.name);
    },
  });
}
