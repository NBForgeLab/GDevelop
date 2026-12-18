namespace gdjs {
  // Preview scripts may register effects before loading their dependencies.
  const defineCRTFilter = () =>
    class CRTFilter extends gdjs.GrainFilter {
      lineWidth = 1;
      lineContrast = 0.25;
      curvature = 1;
      verticalLine = false;
      constructor(target: EffectsTarget) {
        super(
          target,
          `
        if (uGrade.x > 0.0) {
          vec2 dir = uv - 0.5;
          float c = uGrade.z > 0.0 ? uGrade.z : 1.0;
          float bend = uGrade.z > 0.0 ? length(dir * dir) * 0.25 * c * c + 0.935 * c : 1.0;
          float offset = uGrade.w > 0.5 ? dir.x * size.x : dir.y * size.y;
          float phase = offset * bend * min(1.0, 2.0 / uGrade.x) / c;
          color *= 1.0 + 0.5 * uGrade.y * cos(phase * 1.2 - uGrain.w);
          float scan = uGrade.w > 0.5 ? pixel.x : pixel.y;
          color *= 0.99 + ceil(mod(scan,4.0)) * 0.015;
        }`,
          `
        if (grade.x > 0.0) {
          let dir = uv - 0.5;
          let c = select(1.0,grade.z,grade.z > 0.0);
          let bend = select(1.0,length(dir * dir) * 0.25 * c * c + 0.935 * c,grade.z > 0.0);
          let offset = select(dir.y * size.y,dir.x * size.x,grade.w > 0.5);
          let phase = offset * bend * min(1.0, 2.0 / grade.x) / c;
          color *= 1.0 + 0.5 * grade.y * cos(phase * 1.2 - grain.w);
          let scan = select(pixel.y,pixel.x,grade.w > 0.5);
          color *= 0.99 + ceil(scan % 4.0) * 0.015;
        }`
        );
        this.animationSpeed = 1;
      }
      protected writeGrade(grade: Float32Array) {
        grade[0] = this.lineWidth;
        grade[1] = this.lineContrast;
        grade[2] = this.curvature;
        grade[3] = Number(this.verticalLine);
      }
    };
  type CRTFilter = InstanceType<ReturnType<typeof defineCRTFilter>>;
  let CRTFilterClass: ReturnType<typeof defineCRTFilter> | undefined;

  interface CRTFilterNetworkSyncData {
    lw: number;
    lc: number;
    n: number;
    c: number;
    ns: number;
    v: number;
    va: number;
    vb: number;
    as: number;
    af: number;
    p: number;
    vl: boolean;
  }
  gdjs.PixiFiltersTools.registerFilterCreator(
    'CRT',
    new (class extends gdjs.PixiFiltersTools.PixiFilterCreator {
      makePIXIFilter(target: EffectsTarget) {
        CRTFilterClass ??= defineCRTFilter();
        return new CRTFilterClass(target);
      }
      updatePreRender(filter: CRTFilter, target: EffectsTarget) {
        filter.advance(target.getElapsedTime() / 1000);
      }
      updateDoubleParameter(
        crtFilter: CRTFilter,
        parameterName: string,
        value: number
      ) {
        if (parameterName === 'lineWidth') {
          crtFilter.lineWidth = value;
        } else if (parameterName === 'lineContrast') {
          crtFilter.lineContrast = value;
        } else if (parameterName === 'noise') {
          crtFilter.noise = value;
        } else if (parameterName === 'curvature') {
          crtFilter.curvature = value;
        } else if (parameterName === 'noiseSize') {
          crtFilter.noiseSize = value;
        } else if (parameterName === 'vignetting') {
          crtFilter.vignetting = value;
        } else if (parameterName === 'vignettingAlpha') {
          crtFilter.vignettingAlpha = value;
        } else if (parameterName === 'vignettingBlur') {
          crtFilter.vignettingBlur = value;
        } else if (parameterName === 'animationSpeed') {
          crtFilter.animationSpeed = value;
        } else if (parameterName === 'animationFrequency') {
          crtFilter.animationFrequency = value;
        } else if (parameterName === 'padding') {
          crtFilter.padding = value;
        }
      }
      getDoubleParameter(crtFilter: CRTFilter, parameterName: string): number {
        if (parameterName === 'lineWidth') {
          return crtFilter.lineWidth;
        }
        if (parameterName === 'lineContrast') {
          return crtFilter.lineContrast;
        }
        if (parameterName === 'noise') {
          return crtFilter.noise;
        }
        if (parameterName === 'curvature') {
          return crtFilter.curvature;
        }
        if (parameterName === 'noiseSize') {
          return crtFilter.noiseSize;
        }
        if (parameterName === 'vignetting') {
          return crtFilter.vignetting;
        }
        if (parameterName === 'vignettingAlpha') {
          return crtFilter.vignettingAlpha;
        }
        if (parameterName === 'vignettingBlur') {
          return crtFilter.vignettingBlur;
        }
        if (parameterName === 'animationSpeed') {
          return crtFilter.animationSpeed;
        }
        if (parameterName === 'animationFrequency') {
          return crtFilter.animationFrequency;
        }
        if (parameterName === 'padding') {
          return crtFilter.padding;
        }
        return 0;
      }
      updateStringParameter(
        crtFilter: CRTFilter,
        parameterName: string,
        value: string
      ) {}
      updateColorParameter(
        crtFilter: CRTFilter,
        parameterName: string,
        value: number
      ): void {}
      getColorParameter(crtFilter: CRTFilter, parameterName: string): number {
        return 0;
      }
      updateBooleanParameter(
        crtFilter: CRTFilter,
        parameterName: string,
        value: boolean
      ) {
        if (parameterName === 'verticalLine') {
          crtFilter.verticalLine = value;
        }
      }
      getNetworkSyncData(crtFilter: CRTFilter): CRTFilterNetworkSyncData {
        return {
          lw: crtFilter.lineWidth,
          lc: crtFilter.lineContrast,
          n: crtFilter.noise,
          c: crtFilter.curvature,
          ns: crtFilter.noiseSize,
          v: crtFilter.vignetting,
          va: crtFilter.vignettingAlpha,
          vb: crtFilter.vignettingBlur,
          as: crtFilter.animationSpeed,
          af: crtFilter.animationFrequency,
          p: crtFilter.padding,
          vl: crtFilter.verticalLine,
        };
      }
      updateFromNetworkSyncData(
        crtFilter: CRTFilter,
        data: CRTFilterNetworkSyncData
      ) {
        crtFilter.lineWidth = data.lw;
        crtFilter.lineContrast = data.lc;
        crtFilter.noise = data.n;
        crtFilter.curvature = data.c;
        crtFilter.noiseSize = data.ns;
        crtFilter.vignetting = data.v;
        crtFilter.vignettingAlpha = data.va;
        crtFilter.vignettingBlur = data.vb;
        crtFilter.animationSpeed = data.as;
        crtFilter.animationFrequency = data.af;
        crtFilter.padding = data.p;
        crtFilter.verticalLine = data.vl;
      }
    })()
  );
}
