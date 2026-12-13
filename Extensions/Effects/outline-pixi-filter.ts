namespace gdjs {
  interface OutlineFilterNetworkSyncData {
    t: number;
    p: number;
    c: number;
  }
  gdjs.PixiFiltersTools.registerFilterCreator(
    'Outline',
    new (class extends gdjs.PixiFiltersTools.PixiFilterCreator {
      makePIXIFilter(target: EffectsTarget, effectData: EffectData) {
        const outlineFilter = new PIXI.filters.OutlineFilter();
        return outlineFilter;
      }
      updatePreRender(filter: PIXI.Filter, target: EffectsTarget) {}
      updateDoubleParameter(
        filter: PIXI.Filter,
        parameterName: string,
        value: number
      ) {
        const outlineFilter = filter as unknown as PIXI.filters.OutlineFilter;
        if (parameterName === 'thickness') {
          const extra = outlineFilter.padding - outlineFilter.thickness;
          outlineFilter.thickness = Math.max(0, value);
          outlineFilter.padding += extra;
        } else if (parameterName === 'padding') {
          outlineFilter.padding = outlineFilter.thickness + Math.max(0, value);
        }
      }
      getDoubleParameter(filter: PIXI.Filter, parameterName: string): number {
        const outlineFilter = filter as unknown as PIXI.filters.OutlineFilter;
        if (parameterName === 'thickness') {
          return outlineFilter.thickness;
        }
        if (parameterName === 'padding') {
          return outlineFilter.padding - outlineFilter.thickness;
        }
        return 0;
      }
      updateStringParameter(
        filter: PIXI.Filter,
        parameterName: string,
        value: string
      ) {
        const outlineFilter = filter as unknown as PIXI.filters.OutlineFilter;
        if (parameterName === 'color') {
          outlineFilter.color = gdjs.rgbOrHexStringToNumber(value);
        }
      }
      updateColorParameter(
        filter: PIXI.Filter,
        parameterName: string,
        value: number
      ): void {
        const outlineFilter = filter as unknown as PIXI.filters.OutlineFilter;
        if (parameterName === 'color') {
          outlineFilter.color = value;
        }
      }
      getColorParameter(filter: PIXI.Filter, parameterName: string): number {
        const outlineFilter = filter as unknown as PIXI.filters.OutlineFilter;
        if (parameterName === 'color') {
          return PIXI.Color.shared.setValue(outlineFilter.color).toNumber();
        }
        return 0;
      }
      updateBooleanParameter(
        filter: PIXI.Filter,
        parameterName: string,
        value: boolean
      ) {}
      getNetworkSyncData(filter: PIXI.Filter): OutlineFilterNetworkSyncData {
        const outlineFilter = filter as unknown as PIXI.filters.OutlineFilter;
        return {
          t: outlineFilter.thickness,
          p: outlineFilter.padding - outlineFilter.thickness,
          c: PIXI.Color.shared.setValue(outlineFilter.color).toNumber(),
        };
      }
      updateFromNetworkSyncData(
        filter: PIXI.Filter,
        data: OutlineFilterNetworkSyncData
      ) {
        const outlineFilter = filter as unknown as PIXI.filters.OutlineFilter;
        outlineFilter.thickness = data.t;
        outlineFilter.padding = outlineFilter.thickness + data.p;
        outlineFilter.color = data.c;
      }
    })()
  );
}
