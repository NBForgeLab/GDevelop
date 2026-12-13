namespace gdjs {
  // Kernel size is a shader specialization in Pixi v8. Keep the container
  // filter stable and own the two directional passes for its full lifetime.
  class GaussianBlur extends PIXI.BlurFilter {
    private _kernelSize: number;
    constructor(kernelSize: number, repeatEdgePixels: boolean) {
      super({ kernelSize, strength: 8, quality: 1, resolution: 2 });
      this._kernelSize = kernelSize;
      this.repeatEdgePixels = repeatEdgePixels;
    }
    get kernelSize(): number {
      return this._kernelSize;
    }
    set kernelSize(value: number) {
      if (
        value === this._kernelSize ||
        gdjs.PixiFiltersTools.clampKernelSize(value, 5, 15) !== value
      )
        return;
      const previousX = this.blurXFilter;
      const previousY = this.blurYFilter;
      const x = new PIXI.BlurFilterPass({
        horizontal: true,
        strength: previousX.strength,
        quality: previousX.quality,
        kernelSize: value,
      });
      try {
        this.blurYFilter = new PIXI.BlurFilterPass({
          horizontal: false,
          strength: previousY.strength,
          quality: previousY.quality,
          kernelSize: value,
        });
      } catch (error) {
        x.destroy();
        throw error;
      }
      this.blurXFilter = x;
      this._kernelSize = value;
      // Both strengths and repeatEdgePixels are unchanged, so padding is unchanged.
      previousX.destroy();
      previousY.destroy();
    }
    destroy(destroyPrograms?: boolean): void {
      this.blurXFilter.destroy(destroyPrograms);
      this.blurYFilter.destroy(destroyPrograms);
      super.destroy(destroyPrograms);
    }
  }

  interface BlurFilterNetworkSyncData {
    b: number;
    q: number;
    ks: number;
    res: number | 'inherit';
  }

  gdjs.PixiFiltersTools.registerFilterCreator(
    'Blur',
    new (class extends gdjs.PixiFiltersTools.PixiFilterCreator {
      makePIXIFilter(target: EffectsTarget, effectData: EffectData) {
        const kernelSize = gdjs.PixiFiltersTools.clampKernelSize(
          effectData.doubleParameters?.kernelSize || 5,
          5,
          15
        );
        return new GaussianBlur(kernelSize, target instanceof gdjs.Layer);
      }
      updatePreRender(filter: PIXI.Filter, target: EffectsTarget) {}
      updateDoubleParameter(
        filter: PIXI.Filter,
        parameterName: string,
        value: number
      ) {
        const blurFilter = filter as GaussianBlur;
        if (!Number.isFinite(value)) return;
        if (parameterName === 'blur' && value >= 0) {
          blurFilter.strength = value;
        } else if (
          parameterName === 'quality' &&
          value >= 1 &&
          Number.isInteger(value)
        ) {
          blurFilter.quality = value;
        } else if (parameterName === 'kernelSize') {
          blurFilter.kernelSize = value;
        } else if (parameterName === 'resolution' && value > 0) {
          blurFilter.resolution = value;
        }
      }
      getDoubleParameter(filter: PIXI.Filter, parameterName: string): number {
        const blurFilter = filter as GaussianBlur;
        if (parameterName === 'blur') {
          return blurFilter.strength;
        }
        if (parameterName === 'quality') {
          return blurFilter.quality;
        }
        if (parameterName === 'kernelSize') {
          return blurFilter.kernelSize;
        }
        if (parameterName === 'resolution') {
          return typeof blurFilter.resolution === 'number'
            ? blurFilter.resolution
            : 1;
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
      getNetworkSyncData(filter: PIXI.Filter): BlurFilterNetworkSyncData {
        const blurFilter = filter as GaussianBlur;
        return {
          b: blurFilter.strength,
          q: blurFilter.quality,
          ks: blurFilter.kernelSize,
          res: blurFilter.resolution,
        };
      }
      updateFromNetworkSyncData(
        filter: PIXI.Filter,
        data: BlurFilterNetworkSyncData
      ) {
        const blurFilter = filter as GaussianBlur;
        this.updateDoubleParameter(filter, 'blur', data.b);
        this.updateDoubleParameter(filter, 'quality', data.q);
        blurFilter.kernelSize = data.ks;
        if (data.res === 'inherit') blurFilter.resolution = 'inherit';
        else this.updateDoubleParameter(filter, 'resolution', data.res);
      }
    })()
  );
}
