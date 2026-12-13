namespace gdjs {
  // CRT and film use the same layer-local grain, vignette and clipping.
  // Interlacing, scratches and sepia adapted from pixi-filters 6.1.5 (MIT).
  // See pixi-filters/LICENSE in this extension.
  const grainGL = (grade: string) => `
    precision highp float;
    in vec2 vTextureCoord;
    out vec4 finalColor;
    uniform sampler2D uTexture;
    uniform vec4 uInputSize;
    uniform vec4 uContentFrame;
    uniform vec4 uGrain;
    uniform vec4 uVignette;
    uniform vec4 uGrade;
    void main() {
      vec4 source = texture(uTexture, vTextureCoord);
      vec2 pixel = vTextureCoord * uInputSize.xy - uContentFrame.xy;
      vec2 size = uContentFrame.zw;
      if (any(lessThan(pixel,vec2(0.0))) || any(greaterThanEqual(pixel,size))) {
        finalColor = source;
        return;
      }
      vec2 uv = pixel / size;
      vec3 color = source.rgb;
      float seed = uGrain.z;
      ${grade}
      if (uVignette.x > 0.0) {
        float r = length((pixel - 0.5 * size) / size.x);
        float mask = clamp((1.0 - uVignette.x - r) / max(0.00001,uVignette.z),0.0,1.0);
        color *= mix(1.0,mask,uVignette.y);
      }
      // Grain is additive even in gaps between objects. Never change coverage.
      if (uGrain.x > 0.0 && uGrain.y > 0.0) {
        vec2 cell = floor(pixel / uGrain.y) * uGrain.y * seed;
        float noise = fract(sin(dot(cell,vec2(12.9898,78.233))) * 43758.5453);
        color += (noise - 0.5) * uGrain.x;
      }
      finalColor = vec4(color,source.a);
    }`;

  const grainGPU = (grade: string) => `
    struct Globals {
      uInputSize: vec4<f32>, uInputPixel: vec4<f32>, uInputClamp: vec4<f32>,
      uOutputFrame: vec4<f32>, uGlobalFrame: vec4<f32>, uOutputTexture: vec4<f32>,
    };
    struct Settings {
      uContentFrame: vec4<f32>, uGrain: vec4<f32>, uVignette: vec4<f32>, uGrade: vec4<f32>,
    };
    struct Vertex {
      @builtin(position) pos: vec4<f32>, @location(0) coord: vec2<f32>,
    };
    @group(0) @binding(0) var<uniform> globals: Globals;
    @group(0) @binding(1) var uTexture: texture_2d<f32>;
    @group(0) @binding(2) var uSampler: sampler;
    @group(1) @binding(0) var<uniform> settings: Settings;
    @vertex fn mainVertex(@location(0) aPosition: vec2<f32>) -> Vertex {
      let frame = globals.uOutputFrame;
      let surface = globals.uOutputTexture;
      let pos = (aPosition * frame.zw + frame.xy) * 2.0 / surface.xy - 1.0;
      return Vertex(vec4f(pos.x,pos.y * surface.z,0.0,1.0),aPosition * frame.zw * globals.uInputSize.zw);
    }
    @fragment fn mainFragment(input:Vertex) -> @location(0) vec4f {
      let source = textureSample(uTexture,uSampler,input.coord);
      let pixel = input.coord * globals.uInputSize.xy - settings.uContentFrame.xy;
      let size = settings.uContentFrame.zw;
      if (any(pixel < vec2f(0.0)) || any(pixel >= size)) { return source; }
      let uv = pixel / size;
      var color = source.rgb;
      let grade = settings.uGrade;
      let grain = settings.uGrain;
      let seed = grain.z;
      ${grade}
      let vignette = settings.uVignette;
      if (vignette.x > 0.0) {
        let r = length((pixel - 0.5 * size) / size.x);
        let mask = clamp((1.0 - vignette.x - r) / max(0.00001,vignette.z),0.0,1.0);
        color *= mix(1.0,mask,vignette.y);
      }
      if (grain.x > 0.0 && grain.y > 0.0) {
        let cell = floor(pixel / grain.y) * grain.y * seed;
        let noise = fract(sin(dot(cell,vec2f(12.9898,78.233))) * 43758.5453);
        color += vec3f((noise - 0.5) * grain.x);
      }
      return vec4f(color,source.a);
    }`;

  // An unattached sprite with origin (0,0) and a unit texture converts input
  // UVs into world positions through FilterSystem's public sprite mapping.
  let worldOrigin: PIXI.Sprite | undefined;

  export abstract class GrainFilter extends PIXI.Filter {
    private readonly bounds = new PIXI.Bounds();
    private readonly matrix = new PIXI.Matrix();
    private timer = 0;
    time = 0;
    animationSpeed = 0;
    animationFrequency = 60;
    seed = Math.random();
    noise = 0.3;
    noiseSize = 1;
    vignetting = 0.3;
    vignettingAlpha = 1;
    vignettingBlur = 0.3;
    constructor(
      private readonly target: EffectsTarget,
      gl: string,
      wgsl: string
    ) {
      const source = grainGPU(wgsl);
      super({
        glProgram: PIXI.GlProgram.from({
          vertex: PIXI.defaultFilterVert,
          fragment: grainGL(gl),
        }),
        gpuProgram: PIXI.GpuProgram.from({
          vertex: { source, entryPoint: 'mainVertex' },
          fragment: { source, entryPoint: 'mainFragment' },
        }),
        resources: {
          settings: {
            uContentFrame: { value: new Float32Array(4), type: 'vec4<f32>' },
            uGrain: { value: new Float32Array(4), type: 'vec4<f32>' },
            uVignette: { value: new Float32Array(4), type: 'vec4<f32>' },
            uGrade: { value: new Float32Array(4), type: 'vec4<f32>' },
          },
        },
      });
    }

    advance(seconds: number): void {
      this.time += seconds * 10 * this.animationSpeed;
      if (this.animationFrequency > 0) {
        this.timer += seconds;
        const interval = 1 / this.animationFrequency;
        if (this.timer >= interval) {
          this.seed = Math.random();
          this.timer %= interval;
        }
      }
    }

    protected abstract writeGrade(grade: Float32Array): void;
    private updateFrame(
      manager: PIXI.FilterSystem,
      input: PIXI.Texture,
      frame: Float32Array
    ): void {
      const container = this.target.getRendererObject();
      if (!(container instanceof PIXI.Container) || !container.filterArea) {
        // Object filters already use the object's padded bounds.
        frame[0] = frame[1] = 0;
        frame[2] = input.frame.width;
        frame[3] = input.frame.height;
        return;
      }
      const bounds = this.bounds.clear();
      container.getBounds(true, bounds);
      if (!bounds.isPositive) {
        frame.fill(0);
        return;
      }
      let padding = 0;
      if (container.filters)
        for (const f of container.filters) if (f.enabled) padding += f.padding;
      bounds.pad(Math.trunc(padding));
      worldOrigin ??= new PIXI.Sprite(PIXI.Texture.WHITE);
      const matrix = manager.calculateSpriteMatrix(this.matrix, worldOrigin);
      const x = matrix.tx * worldOrigin.texture.orig.width;
      const y = matrix.ty * worldOrigin.texture.orig.height;
      bounds.fitBounds(x, x + input.frame.width, y, y + input.frame.height);
      frame[0] = bounds.minX - x;
      frame[1] = bounds.minY - y;
      frame[2] = Math.max(0, bounds.width);
      frame[3] = Math.max(0, bounds.height);
    }
    override apply(
      manager: PIXI.FilterSystem,
      input: PIXI.Texture,
      output: PIXI.RenderSurface,
      clear: boolean
    ): void {
      const { uContentFrame, uGrain, uVignette, uGrade } =
        this.resources.settings.uniforms;
      this.updateFrame(manager, input, uContentFrame);
      uGrain[0] = this.noise;
      uGrain[1] = this.noiseSize;
      uGrain[2] = this.seed;
      uGrain[3] = this.time;
      uVignette[0] = this.vignetting;
      uVignette[1] = this.vignettingAlpha;
      uVignette[2] = this.vignettingBlur;
      this.writeGrade(uGrade);
      super.apply(manager, input, output, clear);
    }
  }
}
