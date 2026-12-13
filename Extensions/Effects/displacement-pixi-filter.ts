namespace gdjs {
  class DisplacementMap extends PIXI.DisplacementFilter {
    private readonly map: PIXI.Sprite;
    constructor(
      private target: EffectsTarget,
      public resourceName: string
    ) {
      const sprite = new PIXI.Sprite(
        gdjs.PixiFiltersTools.createFilterTexture(target, resourceName, true)
      );
      super({ sprite });
      this.map = sprite;
    }
    setResource(name: string): void {
      if (name === this.resourceName) return;
      const next = gdjs.PixiFiltersTools.createFilterTexture(
        this.target,
        name,
        true
      );
      const previous = this.map.texture;
      this.map.texture = next;
      this.resources.uMapTexture = next.source;
      this.resources.uMapSampler = next.source.style;
      this.resourceName = name;
      previous.destroy(true);
    }
    destroy(): void {
      super.destroy();
      this.map.destroy({ texture: true, textureSource: true });
    }
  }
  interface DisplacementFilterNetworkSyncData {
    resource: string;
    sx: number;
    sy: number;
  }
  gdjs.PixiFiltersTools.registerFilterCreator(
    'Displacement',
    new (class extends gdjs.PixiFiltersTools.PixiFilterCreator {
      makePIXIFilter(target: EffectsTarget, effectData: EffectData) {
        return new DisplacementMap(
          target,
          effectData.stringParameters.displacementMapTexture
        );
      }
      updatePreRender(filter: PIXI.Filter, target: EffectsTarget) {}
      updateDoubleParameter(
        filter: PIXI.Filter,
        parameterName: string,
        value: number
      ) {
        const displacementFilter = filter as unknown as PIXI.DisplacementFilter;
        if (parameterName === 'scaleX') {
          displacementFilter.scale.x = value;
        }
        if (parameterName === 'scaleY') {
          displacementFilter.scale.y = value;
        }
      }
      getDoubleParameter(filter: PIXI.Filter, parameterName: string): number {
        const displacementFilter = filter as unknown as PIXI.DisplacementFilter;
        if (parameterName === 'scaleX') {
          return displacementFilter.scale.x;
        }
        if (parameterName === 'scaleY') {
          return displacementFilter.scale.y;
        }
        return 0;
      }
      updateStringParameter(
        filter: PIXI.Filter,
        parameterName: string,
        value: string
      ) {
        if (parameterName === 'displacementMapTexture')
          (filter as DisplacementMap).setResource(value);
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
      ) {}
      getNetworkSyncData(
        filter: PIXI.Filter
      ): DisplacementFilterNetworkSyncData {
        const displacementFilter = filter as unknown as PIXI.DisplacementFilter;
        return {
          resource: (filter as DisplacementMap).resourceName,
          sx: displacementFilter.scale.x,
          sy: displacementFilter.scale.y,
        };
      }
      updateFromNetworkSyncData(
        filter: PIXI.Filter,
        data: DisplacementFilterNetworkSyncData
      ) {
        const displacementFilter = filter as unknown as PIXI.DisplacementFilter;
        (filter as DisplacementMap).setResource(data.resource);
        displacementFilter.scale.x = data.sx;
        displacementFilter.scale.y = data.sy;
      }
    })()
  );
}
