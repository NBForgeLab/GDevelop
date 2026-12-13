namespace gdjs {
  interface BrightnessAndContrastFilterNetworkSyncData {
    b: number;
    c: number;
  }

  const brightnessAndContrastFragment: PIXI3D.EffectFragment = Object.freeze({
    gpu: /* wgsl */ `
        fn effect(uv: vec2<f32>) -> vec4<f32> {
          let color = sampleColor(uv);
          let rgb = color.rgb * fx.uParams.x + vec3<f32>(color.a * fx.uParams.y);
          return vec4<f32>(max(rgb, vec3<f32>(0.0)), color.a);
        }
      `,
    gl: /* glsl */ `
        vec4 effect(vec2 uv) {
          vec4 color = sampleColor(uv);
          vec3 rgb = color.rgb * uParams.x + color.a * uParams.y;
          return vec4(max(rgb, vec3(0.0)), color.a);
        }
      `,
  });

  const defineBrightnessAndContrastPostEffect = () =>
    class extends PIXI3D.PostEffect {
      private _brightness = 0;
      private _contrast = 0;
      protected readonly uniforms = new PIXI.UniformGroup({
        uParams: { value: new Float32Array([1, 0, 0, 0]), type: 'vec4<f32>' },
      });

      protected readonly fragment = brightnessAndContrastFragment;

      constructor() {
        super({ stage: 'afterToneMapping' });
      }

      private _updateTransform(): void {
        const params = this.uniforms.uniforms.uParams;
        // Apply brightness first, then contrast about 0.5. Only the offset
        // depends on coverage. This also handles additive RGB at alpha zero.
        const gain = 1 + this._contrast;
        params[0] = gain;
        params[1] = (this._brightness - 0.5) * gain + 0.5;
        this.uniforms.update();
      }

      get brightness(): number {
        return this._brightness;
      }
      set brightness(value: number) {
        const next = gdjs.PixiFiltersTools.normalizedColorControl(value);
        if (this._brightness === next) return;
        this._brightness = next;
        this._updateTransform();
      }

      get contrast(): number {
        return this._contrast;
      }
      set contrast(value: number) {
        const next = gdjs.PixiFiltersTools.normalizedColorControl(value);
        if (this._contrast === next) return;
        this._contrast = next;
        this._updateTransform();
      }
    };
  let BrightnessAndContrastPostEffect:
    ReturnType<typeof defineBrightnessAndContrastPostEffect> | undefined;

  class BrightnessAndContrastFilter extends gdjs.PixiFiltersTools
    .PostProcessingFilter<
    InstanceType<ReturnType<typeof defineBrightnessAndContrastPostEffect>>
  > {
    constructor(target: EffectsTarget, name: string) {
      BrightnessAndContrastPostEffect ??=
        defineBrightnessAndContrastPostEffect();
      super(target, name, new BrightnessAndContrastPostEffect());
    }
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
  }

  gdjs.PixiFiltersTools.registerFilterCreator(
    'Scene3D::BrightnessAndContrast',
    {
      makeFilter(target, data) {
        return typeof PIXI3D === 'undefined'
          ? new gdjs.PixiFiltersTools.EmptyFilter()
          : new BrightnessAndContrastFilter(target, data.name);
      },
    }
  );
}
