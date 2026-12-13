namespace gdjs {
  interface BloomFilterNetworkSyncData {
    s: number;
    r: number;
    t: number;
    levels: number;
    resolution: number;
  }

  class BloomFilter extends gdjs.PixiFiltersTools
    .PostProcessingFilter<PIXI3D.BloomEffect> {
    private levels = 5;
    private resolution = 0.5;
    updatePreRender(): void {
      const pass = this.pass;
      if (
        !pass.enabled ||
        (pass.levels === this.levels && pass.resolution === this.resolution)
      )
        return;
      this.replacePass(
        new PIXI3D.BloomEffect({
          threshold: pass.threshold,
          intensity: pass.intensity,
          radius: pass.radius,
          levels: this.levels,
          resolution: this.resolution,
        })
      );
    }
    constructor(target: EffectsTarget, name: string) {
      super(
        target,
        name,
        new PIXI3D.BloomEffect({
          intensity: 0.5,
          radius: 0.4,
          threshold: 0.85,
          resolution: 0.5,
        })
      );
    }
    updateDoubleParameter(parameterName: string, value: number): void {
      if (!Number.isFinite(value) || value < 0) return;
      if (
        parameterName === 'levels' &&
        Number.isInteger(value) &&
        value >= 1 &&
        value <= 12
      )
        this.levels = value;
      if (parameterName === 'resolution' && value > 0 && value <= 1)
        this.resolution = value;
      if (parameterName === 'strength') {
        this.pass.intensity = value;
      }
      if (parameterName === 'radius') {
        this.pass.radius = Math.min(1, value);
      }
      if (parameterName === 'threshold') {
        this.pass.threshold = value;
      }
    }
    getDoubleParameter(parameterName: string): number {
      if (parameterName === 'levels') return this.levels;
      if (parameterName === 'resolution') return this.resolution;
      if (parameterName === 'strength') {
        return this.pass.intensity;
      }
      if (parameterName === 'radius') {
        return this.pass.radius;
      }
      if (parameterName === 'threshold') {
        return this.pass.threshold;
      }
      return 0;
    }
    getNetworkSyncData(): BloomFilterNetworkSyncData {
      return {
        s: this.pass.intensity,
        r: this.pass.radius,
        t: this.pass.threshold,
        levels: this.levels,
        resolution: this.resolution,
      };
    }
    updateFromNetworkSyncData(data: BloomFilterNetworkSyncData) {
      this.updateDoubleParameter('strength', data.s);
      this.updateDoubleParameter('radius', data.r);
      this.updateDoubleParameter('threshold', data.t);
      this.updateDoubleParameter('levels', data.levels);
      this.updateDoubleParameter('resolution', data.resolution);
    }
  }

  gdjs.PixiFiltersTools.registerFilterCreator('Scene3D::Bloom', {
    makeFilter(target, data) {
      return typeof PIXI3D === 'undefined'
        ? new gdjs.PixiFiltersTools.EmptyFilter()
        : new BloomFilter(target, data.name);
    },
  });
}
