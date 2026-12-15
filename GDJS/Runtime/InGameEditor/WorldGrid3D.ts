namespace gdjs {
  // Reconstruct a ray per pixel in plane coordinates. Both backends receive
  // projection signs from Pixi, including its offscreen Y convention.
  const gridFragment = (gpu: boolean) => {
    const f = gpu ? 'fx.' : '';
    const clip = gpu ? 'fxh.uFxClip' : 'uFxClip';
    const v2 = gpu ? 'vec2<f32>' : 'vec2';
    const v4 = gpu ? 'vec4<f32>' : 'vec4';
    const scalar = gpu ? 'let' : 'float';
    const pair = gpu ? 'let' : 'vec2';
    const triple = gpu ? 'let' : 'vec3';
    const quad = gpu ? 'let' : 'vec4';
    return `
    ${gpu ? 'fn effect(uv: vec2<f32>) -> vec4<f32>' : 'vec4 effect(vec2 uv)'} {
      ${quad} base = sampleColor(uv);
      ${quad} lens = ${clip};
      ${pair} xy = (uv * 2.0 - ${v2}(1.0)) / lens.zw;
      ${triple} lateral = ${f}uGridRight.xyz * xy.x + ${f}uGridUp.xyz * xy.y;
      ${scalar} ortho = ${f}uGridEye.w;
      ${triple} ray = ${f}uGridForward.xyz + lateral * (1.0 - ortho);
      ${triple} start = lateral * ortho;
      ${scalar} t = -(${f}uGridEye.z + start.z) /
        (max(abs(ray.z), 0.000001) * (step(0.0, ray.z) * 2.0 - 1.0));
      ${scalar} depth = sampleDepth(uv);
      ${scalar} limit = mix(linearDepth(depth), mix(lens.x, lens.y, depth), ortho);
      ${scalar} tolerance = mix(t*t/lens.x, lens.y, ortho) * 0.00000015;
      if (t < lens.x || t >= limit - max(0.00001, tolerance) || abs(ray.z) < 0.000001) { return base; }

      ${pair} delta = start.xy + ray.xy * clamp(t, 0.0, lens.y);
      ${pair} cell = ${f}uGridStep.xy;
      // Differentiate the ray/plane intersection analytically. Pixi's effect
      // header is also compiled in the vertex stage, which has no fwidth.
      ${pair} slope = ray.xy * (step(0.0, ray.z) * 2.0 - 1.0) / max(abs(ray.z), 0.000001);
      ${pair} pixel = 2.0 * texel() * mix(abs(t), 1.0, ortho) / abs(lens.zw);
      ${pair} dx = (${f}uGridRight.xy - slope * ${f}uGridRight.z) * pixel.x;
      ${pair} dy = (${f}uGridUp.xy - slope * ${f}uGridUp.z) * pixel.y;
      ${pair} derivative = max(abs(dx) + abs(dy), ${v2}(0.0000001));
      ${scalar} major = ${f}uGridStep.z;
      ${scalar} footprint = max(derivative.x / cell.x, derivative.y / cell.y);
      ${scalar} lod = clamp(log2(max(1.0, footprint * 14.0)) / log2(major), 0.0, 3.0) * ${f}uGridStep.w;
      ${scalar} factor = pow(major, floor(lod));
      ${pair} unit = cell * factor;
      ${pair} point = delta + ${f}uGridPhase.xy;
      ${pair} minorD = abs(fract(point / unit + ${v2}(0.5)) - ${v2}(0.5)) * unit / derivative;
      ${pair} majorD = abs(fract(point / (unit * major) + ${v2}(0.5)) - ${v2}(0.5)) * unit * major / derivative;
      ${pair} nextD = abs(fract(point / (unit * major * major) + ${v2}(0.5)) - ${v2}(0.5)) * unit * major * major / derivative;
      ${scalar} blend = smoothstep(0.0, 1.0, fract(lod));
      ${scalar} minorLine = 1.0 - smoothstep(0.0, 1.0, min(minorD.x, minorD.y));
      ${scalar} majorLine = 1.0 - smoothstep(0.0, 1.0, min(majorD.x, majorD.y));
      ${scalar} nextLine = 1.0 - smoothstep(0.0, 1.0, min(nextD.x, nextD.y));
      ${scalar} lines = mix(max(0.34 * minorLine, 0.68 * majorLine),
                            max(0.34 * majorLine, 0.68 * nextLine), blend);
      ${pair} axes = abs(delta + ${f}uGridEye.xy) / derivative;
      ${scalar} axis = (1.0 - smoothstep(0.35, 1.5, min(axes.x, axes.y))) * ${f}uGridPhase.z;
      ${triple} axisTint = mix(${f}uGridAxisA.xyz, ${f}uGridAxisB.xyz, step(axes.x, axes.y));
      ${scalar} fade = smoothstep(0.015, 0.15, abs(normalize(ray).z))
        * (1.0 - smoothstep(0.4, 0.95, t / lens.y))
        * (1.0 - smoothstep(0.16, 0.5, footprint / factor));
      ${scalar} alpha = max(lines, axis) * fade * ${f}uGridTint.w;
      ${scalar} light = dot(base.rgb, ${gpu ? 'vec3<f32>' : 'vec3'}(0.2126, 0.7152, 0.0722));
      ${triple} tint = ${f}uGridTint.xyz * (1.0 - 0.48 * smoothstep(0.5, 0.9, light));
      ${triple} ink = mix(tint, axisTint, axis);
      return ${v4}(ink * alpha, alpha) + base * (1.0 - alpha);
    }`;
  };

  const gridVector = () => ({
    value: new Float32Array(4),
    type: 'vec4<f32>' as const,
  });
  const axisColors = [
    [0.95, 0.24, 0.24],
    [0.18, 0.76, 0.41],
    [0.22, 0.53, 1],
  ];

  /** Editor-only reference plane, composited after grading, outside the world tree. */
  export class WorldGrid3D extends PIXI3D.PostEffect {
    protected readonly fragment = {
      gl: gridFragment(false),
      gpu: gridFragment(true),
    };
    protected readonly uniforms = new PIXI.UniformGroup({
      uGridRight: gridVector(),
      uGridUp: gridVector(),
      uGridForward: gridVector(),
      uGridEye: gridVector(),
      uGridPhase: gridVector(),
      uGridStep: gridVector(),
      uGridTint: gridVector(),
      uGridAxisA: gridVector(),
      uGridAxisB: gridVector(),
    });
    private readonly matrix = new PIXI3D.Matrix4();
    private readonly position = new Float64Array(3);
    private readonly spacing = new Float64Array(3);

    constructor() {
      super({ stage: 'afterToneMapping' });
    }

    sync(
      camera: PIXI3D.Camera3D,
      settings: InstancesEditorSettings,
      scale: number
    ) {
      const u = this.uniforms.uniforms;
      const plane = settings.worldGridPlane;
      const a = plane === 'YZ' ? 1 : 0;
      const b = plane === 'XY' || !plane ? 1 : 2;
      const n = 3 - a - b;
      this.matrix.compose(camera.position, camera.quaternion, camera.scale);
      const m = this.matrix.elements;
      const pos = this.position;
      pos[0] = camera.position.x - settings.gridOffsetX * scale;
      pos[1] = camera.position.y + settings.gridOffsetY * scale;
      pos[2] = camera.position.z - (settings.gridOffsetZ || 0) * scale;
      const step = this.spacing;
      step[0] = Math.max(1, settings.gridWidth || 32) * scale;
      step[1] = Math.max(1, settings.gridHeight || 32) * scale;
      step[2] = Math.max(1, settings.gridDepth || 32) * scale;
      const major = Math.min(
        10,
        Math.max(2, Math.round(settings.worldGridMajor || 5))
      );
      const period = major ** 5;
      for (let i = 0; i < 3; ++i) {
        const index = i === 0 ? a : i === 1 ? b : n;
        u.uGridRight[i] = m[index];
        u.uGridUp[i] = m[index + 4];
        u.uGridForward[i] = -m[index + 8];
        u.uGridEye[i] = pos[index];
        if (i < 2) {
          u.uGridStep[i] = step[index];
          u.uGridPhase[i] = pos[index] % (step[index] * period);
        }
      }
      u.uGridStep[2] = major;
      u.uGridStep[3] = settings.worldGridAdaptive === false ? 0 : 1;
      u.uGridPhase[2] = settings.worldGridAxes === false ? 0 : 1;
      u.uGridEye[3] = camera.mode === 'orthographic' ? 1 : 0;
      u.uGridAxisA.set(axisColors[a]);
      u.uGridAxisB.set(axisColors[b]);
      const color = settings.gridColor;
      u.uGridTint[0] = ((color >> 16) & 255) / 255;
      u.uGridTint[1] = ((color >> 8) & 255) / 255;
      u.uGridTint[2] = (color & 255) / 255;
      u.uGridTint[3] = Math.max(0, Math.min(1, settings.gridAlpha ?? 0.65));
      this.uniforms.update();
    }
  }
}
