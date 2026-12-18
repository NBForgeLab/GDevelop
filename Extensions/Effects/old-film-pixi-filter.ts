namespace gdjs {
  // Preview scripts may register effects before loading their dependencies.
  const defineOldFilmFilter = () =>
    class OldFilmFilter extends gdjs.GrainFilter {
      sepia = 0.3;
      scratch = 0.5;
      scratchDensity = 0.3;
      scratchWidth = 1;
      constructor(target: EffectsTarget) {
        super(
          target,
          `
        if (uGrade.x > 0.0 && source.a > 0.0) {
          float gray = dot(color, vec3(1.0/3.0)) / source.a;
          vec3 ink = vec3(112.0,66.0,20.0)/255.0;
          vec3 toned = gray <= 0.5 ? 2.0 * ink * gray : 1.0 - 2.0 * (1.0 - ink) * (1.0 - gray);
          color = mix(vec3(gray),toned,uGrade.x) * source.a;
        }
        if (uGrade.z > seed && uGrade.y != 0.0 && uGrade.w > 0.0) {
          float phase = seed * 256.0;
          float side = mod(floor(phase),2.0);
          float shift = seed / uGrade.z;
          float period = uGrade.z * 10.0;
          float width = uGrade.w * (0.75 + seed) / size.x;
          float line = 2.0 * period * width - abs(fract(uv.x * period + phase) - 0.5) * 4.0;
          if (line > 0.0 && distance(uv,vec2(shift,abs(side-shift))) < seed * 0.6 + 0.4) {
            float limit = 0.5 + 0.5 * sign(uGrade.y);
            color *= clamp(1.1 + uGrade.y + side * line / period,limit,limit+1.0);
          }
        }`,
          `
        if (grade.x > 0.0 && source.a > 0.0) {
          let gray = dot(color, vec3f(1.0/3.0)) / source.a;
          let ink = vec3f(112.0,66.0,20.0)/255.0;
          let toned = select(1.0 - 2.0 * (1.0 - ink) * (1.0 - gray),2.0 * ink * gray,gray <= 0.5);
          color = mix(vec3f(gray),toned,grade.x) * source.a;
        }
        if (grade.z > seed && grade.y != 0.0 && grade.w > 0.0) {
          let phase = seed * 256.0;
          let side = floor(phase) % 2.0;
          let shift = seed / grade.z;
          let period = grade.z * 10.0;
          let width = grade.w * (0.75 + seed) / size.x;
          let line = 2.0 * period * width - abs(fract(uv.x * period + phase) - 0.5) * 4.0;
          if (line > 0.0 && distance(uv,vec2f(shift,abs(side-shift))) < seed * 0.6 + 0.4) {
            let limit = 0.5 + 0.5 * sign(grade.y);
            color *= clamp(1.1 + grade.y + side * line / period,limit,limit+1.0);
          }
        }`
        );
      }
      protected writeGrade(grade: Float32Array) {
        grade[0] = this.sepia;
        grade[1] = this.scratch;
        grade[2] = this.scratchDensity;
        grade[3] = this.scratchWidth;
      }
    };
  type OldFilmFilter = InstanceType<ReturnType<typeof defineOldFilmFilter>>;
  let OldFilmFilterClass: ReturnType<typeof defineOldFilmFilter> | undefined;

  interface OldFilmFilterNetworkSyncData {
    se: number;
    n: number;
    ns: number;
    s: number;
    sd: number;
    sw: number;
    v: number;
    va: number;
    vb: number;
    af: number;
  }
  gdjs.PixiFiltersTools.registerFilterCreator(
    'OldFilm',
    new (class extends gdjs.PixiFiltersTools.PixiFilterCreator {
      makePIXIFilter(target: EffectsTarget) {
        OldFilmFilterClass ??= defineOldFilmFilter();
        return new OldFilmFilterClass(target);
      }
      updatePreRender(filter: OldFilmFilter, target: EffectsTarget) {
        filter.advance(target.getElapsedTime() / 1000);
      }
      updateDoubleParameter(
        oldFilmFilter: OldFilmFilter,
        parameterName: string,
        value: number
      ) {
        if (parameterName === 'sepia') {
          oldFilmFilter.sepia = value;
        } else if (parameterName === 'noise') {
          oldFilmFilter.noise = value;
        } else if (parameterName === 'noiseSize') {
          oldFilmFilter.noiseSize = value;
        } else if (parameterName === 'scratch') {
          oldFilmFilter.scratch = value;
        } else if (parameterName === 'scratchDensity') {
          oldFilmFilter.scratchDensity = value;
        } else if (parameterName === 'scratchWidth') {
          oldFilmFilter.scratchWidth = value;
        } else if (parameterName === 'vignetting') {
          oldFilmFilter.vignetting = value;
        } else if (parameterName === 'vignettingAlpha') {
          oldFilmFilter.vignettingAlpha = value;
        } else if (parameterName === 'vignettingBlur') {
          oldFilmFilter.vignettingBlur = value;
        } else if (parameterName === 'animationFrequency') {
          oldFilmFilter.animationFrequency = value;
        }
      }
      getDoubleParameter(
        oldFilmFilter: OldFilmFilter,
        parameterName: string
      ): number {
        if (parameterName === 'sepia') {
          return oldFilmFilter.sepia;
        }
        if (parameterName === 'noise') {
          return oldFilmFilter.noise;
        }
        if (parameterName === 'noiseSize') {
          return oldFilmFilter.noiseSize;
        }
        if (parameterName === 'scratch') {
          return oldFilmFilter.scratch;
        }
        if (parameterName === 'scratchDensity') {
          return oldFilmFilter.scratchDensity;
        }
        if (parameterName === 'scratchWidth') {
          return oldFilmFilter.scratchWidth;
        }
        if (parameterName === 'vignetting') {
          return oldFilmFilter.vignetting;
        }
        if (parameterName === 'vignettingAlpha') {
          return oldFilmFilter.vignettingAlpha;
        }
        if (parameterName === 'vignettingBlur') {
          return oldFilmFilter.vignettingBlur;
        }
        if (parameterName === 'animationFrequency') {
          return oldFilmFilter.animationFrequency;
        }
        return 0;
      }
      updateStringParameter(
        oldFilmFilter: OldFilmFilter,
        parameterName: string,
        value: string
      ) {}
      updateColorParameter(
        oldFilmFilter: OldFilmFilter,
        parameterName: string,
        value: number
      ): void {}
      getColorParameter(
        oldFilmFilter: OldFilmFilter,
        parameterName: string
      ): number {
        return 0;
      }
      updateBooleanParameter(
        oldFilmFilter: OldFilmFilter,
        parameterName: string,
        value: boolean
      ) {}
      getNetworkSyncData(
        oldFilmFilter: OldFilmFilter
      ): OldFilmFilterNetworkSyncData {
        return {
          se: oldFilmFilter.sepia,
          n: oldFilmFilter.noise,
          ns: oldFilmFilter.noiseSize,
          s: oldFilmFilter.scratch,
          sd: oldFilmFilter.scratchDensity,
          sw: oldFilmFilter.scratchWidth,
          v: oldFilmFilter.vignetting,
          va: oldFilmFilter.vignettingAlpha,
          vb: oldFilmFilter.vignettingBlur,
          af: oldFilmFilter.animationFrequency,
        };
      }
      updateFromNetworkSyncData(
        oldFilmFilter: OldFilmFilter,
        data: OldFilmFilterNetworkSyncData
      ) {
        oldFilmFilter.sepia = data.se;
        oldFilmFilter.noise = data.n;
        oldFilmFilter.noiseSize = data.ns;
        oldFilmFilter.scratch = data.s;
        oldFilmFilter.scratchDensity = data.sd;
        oldFilmFilter.scratchWidth = data.sw;
        oldFilmFilter.vignetting = data.v;
        oldFilmFilter.vignettingAlpha = data.va;
        oldFilmFilter.vignettingBlur = data.vb;
        oldFilmFilter.animationFrequency = data.af;
      }
    })()
  );
}
