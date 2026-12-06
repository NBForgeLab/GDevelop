namespace gdjs {
  interface BlurFilterExtra extends PIXI.BlurFilter {
    _kernelSize: number;
  }

  interface BlurFilterNetworkSyncData {
    b: number;
    q: number;
    ks: number;
    res: number | 'inherit';
  }

  const updateKernelSize = (blurFilter: BlurFilterExtra, value: number) => {
    const kernelSize = gdjs.PixiFiltersTools.clampKernelSize(value, 5, 15);
    if (kernelSize === blurFilter._kernelSize) return;
    blurFilter._kernelSize = kernelSize;
    const oldX = blurFilter.blurXFilter;
    const oldY = blurFilter.blurYFilter;
    blurFilter.blurXFilter = new PIXI.BlurFilterPass({
      horizontal: true,
      strength: oldX.strength,
      quality: oldX.quality,
      kernelSize,
    });
    blurFilter.blurYFilter = new PIXI.BlurFilterPass({
      horizontal: false,
      strength: oldY.strength,
      quality: oldY.quality,
      kernelSize,
    });
    oldX.destroy();
    oldY.destroy();
    (blurFilter as unknown as { updatePadding: () => void }).updatePadding();
  };

  gdjs.PixiFiltersTools.registerFilterCreator(
    'Blur',
    new (class extends gdjs.PixiFiltersTools.PixiFilterCreator {
      makePIXIFilter(target: EffectsTarget, effectData: EffectData) {
        const kernelSize = gdjs.PixiFiltersTools.clampKernelSize(
          effectData.doubleParameters?.kernelSize || 5,
          5,
          15
        );
        const blur = new PIXI.BlurFilter({ kernelSize }) as BlurFilterExtra;
        blur._kernelSize = kernelSize;
        if (target instanceof gdjs.Layer) {
          // On a scene layer, FilterSystem pads viewport-clipped textures after
          // clipping, which pulls transparent texels along the screen edges unless
          // edge pixels repeat (keeping padding at 0).
          blur.repeatEdgePixels = true;
        }
        return blur;
      }
      updatePreRender(filter: PIXI.Filter, target: EffectsTarget) {}
      updateDoubleParameter(
        filter: PIXI.Filter,
        parameterName: string,
        value: number
      ) {
        const blurFilter = filter as BlurFilterExtra;
        if (parameterName === 'blur') {
          blurFilter.strength = value;
        } else if (parameterName === 'quality') {
          blurFilter.quality = value;
        } else if (parameterName === 'kernelSize') {
          updateKernelSize(blurFilter, value);
        } else if (parameterName === 'resolution') {
          blurFilter.resolution = value;
        }
      }
      getDoubleParameter(filter: PIXI.Filter, parameterName: string): number {
        const blurFilter = filter as BlurFilterExtra;
        if (parameterName === 'blur') {
          return blurFilter.strength;
        }
        if (parameterName === 'quality') {
          return blurFilter.quality;
        }
        if (parameterName === 'kernelSize') {
          return blurFilter._kernelSize;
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
        const blurFilter = filter as BlurFilterExtra;
        return {
          b: blurFilter.strength,
          q: blurFilter.quality,
          ks: blurFilter._kernelSize,
          res: blurFilter.resolution,
        };
      }
      updateFromNetworkSyncData(
        filter: PIXI.Filter,
        data: BlurFilterNetworkSyncData
      ) {
        const blurFilter = filter as BlurFilterExtra;
        blurFilter.strength = data.b;
        blurFilter.quality = data.q;
        updateKernelSize(blurFilter, data.ks);
        blurFilter.resolution = data.res;
      }
    })()
  );
}
