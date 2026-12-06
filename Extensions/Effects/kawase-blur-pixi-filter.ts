namespace gdjs {
  interface KawaseBlurFilterNetworkSyncData {
    px: number;
    py: number;
    b: number;
    q: number;
  }
  gdjs.PixiFiltersTools.registerFilterCreator(
    'KawaseBlur',
    new (class extends gdjs.PixiFiltersTools.PixiFilterCreator {
      makePIXIFilter(target: EffectsTarget, effectData: EffectData) {
        // Clamp the texture coordinates, so that the blur never reads the empty
        // area that PixiJS can leave around what is rendered (which would show
        // up as a seam on the right and bottom edges).
        const kawaseBlurFilter = new PIXI.filters.KawaseBlurFilter({
          strength: 4,
          quality: 3,
          clamp: true,
        });
        if (target instanceof gdjs.Layer) {
          // Prevent Pixi v8 FilterSystem from expanding screen-sized layer bounds
          // past the viewport when strength/quality change (which introduces a seam).
          (
            kawaseBlurFilter as unknown as { _updatePadding: () => void }
          )._updatePadding = () => {
            kawaseBlurFilter.padding = 0;
          };
          kawaseBlurFilter.padding = 0;
        }
        return kawaseBlurFilter;
      }
      updatePreRender(filter: PIXI.Filter, target: EffectsTarget) {}
      updateDoubleParameter(
        filter: PIXI.Filter,
        parameterName: string,
        value: number
      ) {
        const kawaseBlurFilter =
          filter as unknown as PIXI.filters.KawaseBlurFilter;
        if (parameterName === 'pixelizeX') {
          kawaseBlurFilter.pixelSizeX = value;
        } else if (parameterName === 'pixelizeY') {
          kawaseBlurFilter.pixelSizeY = value;
        } else if (parameterName === 'blur') {
          kawaseBlurFilter.strength = value;
        } else if (parameterName === 'quality') {
          kawaseBlurFilter.quality = value;
        }
      }
      getDoubleParameter(filter: PIXI.Filter, parameterName: string): number {
        const kawaseBlurFilter =
          filter as unknown as PIXI.filters.KawaseBlurFilter;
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
        const kawaseBlurFilter =
          filter as unknown as PIXI.filters.KawaseBlurFilter;
        return {
          px: kawaseBlurFilter.pixelSizeX,
          py: kawaseBlurFilter.pixelSizeY,
          b: kawaseBlurFilter.strength,
          q: kawaseBlurFilter.quality,
        };
      }
      updateFromNetworkSyncData(
        filter: PIXI.Filter,
        data: KawaseBlurFilterNetworkSyncData
      ) {
        const kawaseBlurFilter =
          filter as unknown as PIXI.filters.KawaseBlurFilter;
        kawaseBlurFilter.pixelSizeX = data.px;
        kawaseBlurFilter.pixelSizeY = data.py;
        kawaseBlurFilter.strength = data.b;
        kawaseBlurFilter.quality = data.q;
      }
    })()
  );
}
