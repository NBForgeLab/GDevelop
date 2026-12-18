namespace gdjs {
  interface KawaseBlurFilterNetworkSyncData {
    px: number;
    py: number;
    b: number;
    q: number;
    p: number;
  }
  // Preview scripts may register effects before loading their dependencies.
  const defineKawaseBlur = () =>
    class KawaseBlur extends PIXI.filters.KawaseBlurFilter {
      private basePadding: number;
      extraPadding = 0;
      constructor(private readonly fullLayer: boolean) {
        super({ strength: 0.5, quality: 3, clamp: true });
        this.basePadding = this.padding;
        this.syncPadding();
      }
      // A viewport already covers the layer. Object filters still need room
      // for the blur kernels. Pixi recalculates this after each kernel change.
      setParameter(name: string, value: number): void {
        if (!Number.isFinite(value) || value < 0) return;
        switch (name) {
          case 'blur':
            if (this.strength === value) return;
            this.strength = value;
            break;
          case 'quality':
            if (!Number.isInteger(value) || value < 1 || this.quality === value)
              return;
            this.quality = value;
            break;
          case 'padding':
            this.extraPadding = value;
            this.syncPadding();
            return;
          case 'pixelizeX':
            this.pixelSizeX = value;
            return;
          case 'pixelizeY':
            this.pixelSizeY = value;
            return;
          default:
            return;
        }
        this.basePadding = this.padding;
        this.syncPadding();
      }
      private syncPadding() {
        this.padding =
          (this.fullLayer ? 0 : this.basePadding) + this.extraPadding;
      }
    };
  type KawaseBlur = InstanceType<ReturnType<typeof defineKawaseBlur>>;
  let KawaseBlurClass: ReturnType<typeof defineKawaseBlur> | undefined;

  gdjs.PixiFiltersTools.registerFilterCreator(
    'KawaseBlur',
    new (class extends gdjs.PixiFiltersTools.PixiFilterCreator {
      makePIXIFilter(target: EffectsTarget, effectData: EffectData) {
        KawaseBlurClass ??= defineKawaseBlur();
        return new KawaseBlurClass(target instanceof gdjs.Layer);
      }
      updatePreRender(filter: PIXI.Filter, target: EffectsTarget) {}
      updateDoubleParameter(
        filter: PIXI.Filter,
        parameterName: string,
        value: number
      ) {
        (filter as KawaseBlur).setParameter(parameterName, value);
      }
      getDoubleParameter(filter: PIXI.Filter, parameterName: string): number {
        const kawaseBlurFilter = filter as KawaseBlur;
        if (parameterName === 'padding') return kawaseBlurFilter.extraPadding;
        if (parameterName === 'pixelizeX') {
          return kawaseBlurFilter.pixelSizeX;
        }
        if (parameterName === 'pixelizeY') {
          return kawaseBlurFilter.pixelSizeY;
        }
        if (parameterName === 'blur') {
          return kawaseBlurFilter.strength;
        }
        if (parameterName === 'quality') {
          return kawaseBlurFilter.quality;
        }
        return 0;
      }
      updateStringParameter(
        filter: PIXI.Filter,
        parameterName: string,
        value: string
      ) {}
      updateColorParameter(
        filter: PIXI.Filter,
        parameterName: string,
        value: number
      ): void {}
      getColorParameter(filter: PIXI.Filter, parameterName: string): number {
        return 0;
      }
      updateBooleanParameter(
        filter: PIXI.Filter,
        parameterName: string,
        value: boolean
      ) {}
      getNetworkSyncData(filter: PIXI.Filter): KawaseBlurFilterNetworkSyncData {
        const kawaseBlurFilter = filter as KawaseBlur;
        return {
          px: kawaseBlurFilter.pixelSizeX,
          py: kawaseBlurFilter.pixelSizeY,
          b: kawaseBlurFilter.strength,
          q: kawaseBlurFilter.quality,
          p: kawaseBlurFilter.extraPadding,
        };
      }
      updateFromNetworkSyncData(
        filter: PIXI.Filter,
        data: KawaseBlurFilterNetworkSyncData
      ) {
        const kawaseBlurFilter = filter as KawaseBlur;
        kawaseBlurFilter.pixelSizeX = data.px;
        kawaseBlurFilter.pixelSizeY = data.py;
        kawaseBlurFilter.setParameter('blur', data.b);
        kawaseBlurFilter.setParameter('quality', data.q);
        kawaseBlurFilter.setParameter('padding', data.p);
      }
    })()
  );
}
