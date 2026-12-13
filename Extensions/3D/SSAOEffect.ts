namespace gdjs {
  const qualitySamples = {
    Performance: 4,
    Low: 8,
    Medium: 12,
    High: 16,
    Ultra: 32,
  };
  type AOResolution = 'inherit' | '1' | '0.75' | '0.5';
  interface SSAOFilterNetworkSyncData {
    radius: number;
    maxDistance: number;
    bias: number;
    intensity: number;
    power: number;
    blurStep: number;
    fadeStart: number;
    fadeEnd: number;
    quality: keyof typeof qualitySamples;
    resolution: AOResolution;
    sceneNormals: boolean;
  }

  class SSAOFilter extends gdjs.PixiFiltersTools
    .PostProcessingFilter<PIXI3D.SsaoEffect> {
    // Authored distances are scene pixels. Pixi uniforms are world units.
    private readonly settings: SSAOFilterNetworkSyncData = {
      radius: 100,
      maxDistance: 100,
      bias: 2.5,
      intensity: 3,
      power: 1.5,
      blurStep: 1.5,
      fadeStart: 0,
      fadeEnd: 0,
      quality: 'High',
      resolution: 'inherit',
      sceneNormals: false,
    };
    private scale = 0;
    private appliedResolution: AOResolution = 'inherit';
    private appliedNormals = false;

    constructor(target: EffectsTarget, name: string) {
      super(target, name, new PIXI3D.SsaoEffect());
      this.syncUniforms();
    }
    private syncUniforms(): void {
      const s = this.settings;
      const scale = this._target
        .getRuntimeScene()
        .getScene()
        .getRenderer3DInverseWorldScale();
      this.scale = scale;
      this.pass.radius = s.radius * scale;
      this.pass.maxDistance = s.maxDistance * scale;
      this.pass.bias = s.bias * scale;
      this.pass.intensity = s.intensity;
      this.pass.power = s.power;
      this.pass.blurStep = s.blurStep;
      this.pass.samples = qualitySamples[s.quality];
      this.syncFade();
    }
    private syncFade(): void {
      const { fadeStart, fadeEnd } = this.settings;
      this.pass.fadeDistance =
        fadeEnd > fadeStart
          ? [fadeStart * this.scale, fadeEnd * this.scale]
          : null;
    }
    updatePreRender(target: EffectsTarget): void {
      this._target = target;
      const s = this.settings;
      if (
        this.appliedResolution !== s.resolution ||
        this.appliedNormals !== s.sceneNormals
      ) {
        if (!this.pass.enabled) return;
        const next = new PIXI3D.SsaoEffect({
          resolution:
            s.resolution === 'inherit' ? 'inherit' : Number(s.resolution),
          sceneNormals: s.sceneNormals,
        });
        this.replacePass(next);
        this.appliedResolution = s.resolution;
        this.appliedNormals = s.sceneNormals;
        this.syncUniforms();
      } else if (
        this.scale !==
        target.getRuntimeScene().getScene().getRenderer3DInverseWorldScale()
      ) {
        this.syncUniforms();
      }
    }
    updateDoubleParameter(name: string, value: number): void {
      if (!Number.isFinite(value) || value < 0) return;
      switch (name) {
        case 'radius':
        case 'maxDistance':
        case 'power':
          if (value === 0) return;
          break;
        case 'intensity':
        case 'bias':
        case 'blurStep':
        case 'fadeStart':
        case 'fadeEnd':
          break;
        default:
          return;
      }
      if (this.settings[name] === value) return;
      this.settings[name] = value;
      switch (name) {
        case 'radius':
        case 'maxDistance':
        case 'bias':
          this.pass[name] = value * this.scale;
          break;
        case 'fadeStart':
        case 'fadeEnd':
          this.syncFade();
          break;
        default:
          this.pass[name] = value;
      }
    }
    getDoubleParameter(name: string): number {
      const v = this.settings[name as keyof SSAOFilterNetworkSyncData];
      return typeof v === 'number' ? v : 0;
    }
    updateStringParameter(name: string, value: string): void {
      if (
        name === 'quality' &&
        this.settings.quality !== value &&
        Object.prototype.hasOwnProperty.call(qualitySamples, value)
      ) {
        this.settings.quality = value as keyof typeof qualitySamples;
        this.pass.samples = qualitySamples[this.settings.quality];
      } else if (
        name === 'resolution' &&
        (value === 'inherit' ||
          value === '1' ||
          value === '0.75' ||
          value === '0.5')
      ) {
        this.settings.resolution = value;
      }
    }
    updateBooleanParameter(name: string, value: boolean): void {
      if (name === 'sceneNormals') this.settings.sceneNormals = value;
    }
    getNetworkSyncData(): SSAOFilterNetworkSyncData {
      return { ...this.settings };
    }
    updateFromNetworkSyncData(data: SSAOFilterNetworkSyncData): void {
      for (const key of Object.keys(
        data
      ) as (keyof SSAOFilterNetworkSyncData)[]) {
        const value = data[key];
        if (typeof value === 'number') this.updateDoubleParameter(key, value);
        else if (typeof value === 'boolean')
          this.updateBooleanParameter(key, value);
        else this.updateStringParameter(key, value);
      }
    }
  }
  gdjs.PixiFiltersTools.registerFilterCreator('Scene3D::SSAO', {
    makeFilter(target, data) {
      return typeof PIXI3D === 'undefined'
        ? new gdjs.PixiFiltersTools.EmptyFilter()
        : new SSAOFilter(target, data.name);
    },
  });
}
