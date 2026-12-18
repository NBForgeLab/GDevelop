namespace gdjs {
  // Preview scripts may register effects before loading their dependencies.
  const defineColorLookup = () =>
    class ColorLookup extends PIXI.filters.ColorMapFilter {
      private texture: PIXI.Texture;
      constructor(
        private target: EffectsTarget,
        public resourceName: string
      ) {
        const texture = gdjs.PixiFiltersTools.createFilterTexture(
          target,
          resourceName,
          false
        );
        super({ colorMap: texture });
        this.texture = texture;
      }
      setResource(name: string): void {
        if (name === this.resourceName) return;
        const next = gdjs.PixiFiltersTools.createFilterTexture(
          this.target,
          name,
          false
        );
        const previous = this.texture;
        this.colorMap = next;
        this.resources.uMapSampler = next.source.style;
        this.texture = next;
        this.resourceName = name;
        previous.destroy(true);
      }
      destroy(): void {
        // ColorMapFilter owns the wrapper. Release its private source after
        // Pixi has disconnected the shader's bind groups.
        const source = this.texture.source;
        super.destroy();
        source?.destroy();
      }
    };
  type ColorLookup = InstanceType<ReturnType<typeof defineColorLookup>>;
  let ColorLookupClass: ReturnType<typeof defineColorLookup> | undefined;

  interface ColorMapFilterNetworkSyncData {
    resource: string;
    mix: number;
    near: boolean;
  }
  gdjs.PixiFiltersTools.registerFilterCreator(
    'ColorMap',
    new (class extends gdjs.PixiFiltersTools.PixiFilterCreator {
      makePIXIFilter(target: EffectsTarget, effectData: EffectData) {
        ColorLookupClass ??= defineColorLookup();
        return new ColorLookupClass(
          target,
          effectData.stringParameters.colorMapTexture
        );
      }
      updatePreRender(filter: PIXI.Filter, target: EffectsTarget) {}
      updateDoubleParameter(
        filter: PIXI.Filter,
        parameterName: string,
        value: number
      ) {
        const colorMapFilter = filter as unknown as PIXI.filters.ColorMapFilter;
        if (parameterName === 'mix') {
          colorMapFilter.mix = gdjs.PixiFiltersTools.clampValue(
            value / 100,
            0,
            1
          );
        }
      }
      getDoubleParameter(filter: PIXI.Filter, parameterName: string): number {
        const colorMapFilter = filter as unknown as PIXI.filters.ColorMapFilter;
        if (parameterName === 'mix') {
          return colorMapFilter.mix * 100;
        }
        return 0;
      }
      updateStringParameter(
        filter: PIXI.Filter,
        parameterName: string,
        value: string
      ) {
        if (parameterName === 'colorMapTexture')
          (filter as ColorLookup).setResource(value);
      }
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
      ) {
        const colorMapFilter = filter as unknown as PIXI.filters.ColorMapFilter;
        if (parameterName === 'nearest') {
          colorMapFilter.nearest = value;
        }
      }
      getNetworkSyncData(filter: PIXI.Filter): ColorMapFilterNetworkSyncData {
        const colorMapFilter = filter as unknown as PIXI.filters.ColorMapFilter;
        return {
          resource: (filter as ColorLookup).resourceName,
          mix: colorMapFilter.mix,
          near: colorMapFilter.nearest,
        };
      }
      updateFromNetworkSyncData(
        filter: PIXI.Filter,
        data: ColorMapFilterNetworkSyncData
      ) {
        const colorMapFilter = filter as unknown as PIXI.filters.ColorMapFilter;
        (filter as ColorLookup).setResource(data.resource);
        colorMapFilter.mix = data.mix;
        colorMapFilter.nearest = data.near;
      }
    })()
  );
}
