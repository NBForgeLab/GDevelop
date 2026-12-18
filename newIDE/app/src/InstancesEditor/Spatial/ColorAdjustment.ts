import { PostEffect } from '@pixi/3d';
import { UniformGroup } from 'pixi.js';

// The two controls are affine transforms of premultiplied linear RGB.
// Each row is a cyclic permutation of the first three coefficients.
export class ColorAdjustment extends PostEffect {
  protected readonly fragment = {
    gl: `vec4 effect(vec2 uv) {
      vec4 c = sampleColor(uv);
      vec3 w = uParams.xyz;
      vec3 rgb = vec3(dot(c.rgb,w),dot(c.rgb,w.zxy),dot(c.rgb,w.yzx));
      return vec4(max(rgb + c.a * uParams.w,vec3(0.0)),c.a);
    }`,
    gpu: `fn effect(uv: vec2<f32>) -> vec4<f32> {
      let c = sampleColor(uv);
      let w = fx.uParams.xyz;
      let rgb = vec3<f32>(dot(c.rgb,w),dot(c.rgb,w.zxy),dot(c.rgb,w.yzx));
      return vec4<f32>(max(rgb + vec3<f32>(c.a * fx.uParams.w),vec3<f32>(0.0)),c.a);
    }`,
  };
  protected readonly uniforms: UniformGroup;
  private constructor(coefficients: number[]) {
    super({ stage: 'afterToneMapping' });
    this.uniforms = new UniformGroup({
      uParams: { value: new Float32Array(coefficients), type: 'vec4<f32>' },
    });
  }
  static hue(hue: number, saturation: number) {
    const a = (hue * Math.PI) / 180;
    const c = (1 + saturation) * Math.cos(a);
    const s = (1 + saturation) * Math.sqrt(3) * Math.sin(a);
    return new ColorAdjustment([
      (1 + 2 * c) / 3,
      (1 - c - s) / 3,
      (1 - c + s) / 3,
      0,
    ]);
  }
  static brightness(brightness: number, contrast: number) {
    const gain = 1 + contrast;
    return new ColorAdjustment([gain, 0, 0, (brightness - 0.5) * gain + 0.5]);
  }
}
