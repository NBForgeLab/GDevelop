namespace gdjs {
  interface ColorReplaceFilterNetworkSyncData {
    e: number;
    oc: number;
    nc: number;
  }
  gdjs.PixiFiltersTools.registerFilterCreator(
    'ColorReplace',
    new (class extends gdjs.PixiFiltersTools.PixiFilterCreator {
      makePIXIFilter(target: EffectsTarget, effectData: EffectData) {
        const colorReplaceFilter = new PIXI.filters.ColorReplaceFilter();
        return colorReplaceFilter;
      }
      updatePreRender(filter: PIXI.Filter, target: EffectsTarget) {}
      updateDoubleParameter(
        filter: PIXI.Filter,
        parameterName: string,
        value: number
      ) {
        const colorReplaceFilter =
          filter as unknown as PIXI.filters.ColorReplaceFilter;
        if (parameterName === 'epsilon') {
          colorReplaceFilter.tolerance = value;
        }
      }
      getDoubleParameter(filter: PIXI.Filter, parameterName: string): number {
        const colorReplaceFilter =
          filter as unknown as PIXI.filters.ColorReplaceFilter;
        if (parameterName === 'epsilon') {
          return colorReplaceFilter.tolerance;
        }
        return 0;
      }
      updateStringParameter(
        filter: PIXI.Filter,
        parameterName: string,
        value: string
      ) {
        const colorReplaceFilter =
          filter as unknown as PIXI.filters.ColorReplaceFilter;
        if (parameterName === 'originalColor') {
          colorReplaceFilter.originalColor = gdjs.rgbOrHexStringToNumber(value);
        } else if (parameterName === 'newColor') {
          colorReplaceFilter.targetColor = gdjs.rgbOrHexStringToNumber(value);
        }
      }
      updateColorParameter(
        filter: PIXI.Filter,
        parameterName: string,
        value: number
      ): void {
        const colorReplaceFilter =
          filter as unknown as PIXI.filters.ColorReplaceFilter;
        if (parameterName === 'originalColor') {
          colorReplaceFilter.originalColor = value;
        } else if (parameterName === 'newColor') {
          colorReplaceFilter.targetColor = value;
        }
      }
      getColorParameter(filter: PIXI.Filter, parameterName: string): number {
        const colorReplaceFilter =
          filter as unknown as PIXI.filters.ColorReplaceFilter;
        if (parameterName === 'originalColor') {
          return PIXI.Color.shared
            .setValue(colorReplaceFilter.originalColor)
            .toNumber();
        } else if (parameterName === 'newColor') {
          return PIXI.Color.shared
            .setValue(colorReplaceFilter.targetColor)
            .toNumber();
        }
        return 0;
      }
      updateBooleanParameter(
        filter: PIXI.Filter,
        parameterName: string,
        value: boolean
      ) {}
      getNetworkSyncData(
        filter: PIXI.Filter
      ): ColorReplaceFilterNetworkSyncData {
        const colorReplaceFilter =
          filter as unknown as PIXI.filters.ColorReplaceFilter;
        return {
          e: colorReplaceFilter.tolerance,
          oc: PIXI.Color.shared
            .setValue(colorReplaceFilter.originalColor)
            .toNumber(),
          nc: PIXI.Color.shared
            .setValue(colorReplaceFilter.targetColor)
            .toNumber(),
        };
      }
      updateFromNetworkSyncData(
        filter: PIXI.Filter,
        data: ColorReplaceFilterNetworkSyncData
      ) {
        const colorReplaceFilter =
          filter as unknown as PIXI.filters.ColorReplaceFilter;
        colorReplaceFilter.tolerance = data.e;
        colorReplaceFilter.originalColor = data.oc;
        colorReplaceFilter.targetColor = data.nc;
      }
    })()
  );
}
