namespace gdjs {
  interface DropShadowFilterExtra {
    _distance: number;
    _rotation: number;
  }
  interface DropShadowFilterNetworkSyncData {
    b: number;
    q: number;
    a: number;
    d: number;
    r: number;
    p: number;
    c: number;
    so: boolean;
  }
  const updateOffset = (
    dropShadowFilter: PIXI.filters.DropShadowFilter & DropShadowFilterExtra
  ) => {
    const angleRad = gdjs.toRad(dropShadowFilter._rotation);
    dropShadowFilter.offsetX = Math.cos(angleRad) * dropShadowFilter._distance;
    dropShadowFilter.offsetY = Math.sin(angleRad) * dropShadowFilter._distance;
  };
  gdjs.PixiFiltersTools.registerFilterCreator(
    'DropShadow',
    new (class extends gdjs.PixiFiltersTools.PixiFilterCreator {
      makePIXIFilter(target: EffectsTarget, effectData: EffectData) {
        const dropShadowFilter =
          new PIXI.filters.DropShadowFilter() as unknown as PIXI.filters.DropShadowFilter &
            DropShadowFilterExtra;
        dropShadowFilter._distance = 0;
        dropShadowFilter._rotation = 0;
        return dropShadowFilter;
      }
      updatePreRender(filter: PIXI.Filter, target: EffectsTarget) {}
      updateDoubleParameter(
        filter: PIXI.Filter,
        parameterName: string,
        value: number
      ) {
        const dropShadowFilter =
          filter as unknown as PIXI.filters.DropShadowFilter &
            DropShadowFilterExtra;
        if (parameterName === 'blur') {
          dropShadowFilter.blur = value;
        } else if (parameterName === 'quality') {
          dropShadowFilter.quality = value;
        } else if (parameterName === 'alpha') {
          dropShadowFilter.alpha = value;
        } else if (parameterName === 'distance') {
          dropShadowFilter._distance = value;
          updateOffset(dropShadowFilter);
        } else if (parameterName === 'rotation') {
          dropShadowFilter._rotation = value;
          updateOffset(dropShadowFilter);
        } else if (parameterName === 'padding') {
          dropShadowFilter.padding = value;
        }
      }
      getDoubleParameter(filter: PIXI.Filter, parameterName: string): number {
        const dropShadowFilter =
          filter as unknown as PIXI.filters.DropShadowFilter &
            DropShadowFilterExtra;
        if (parameterName === 'blur') {
          return dropShadowFilter.blur;
        }
        if (parameterName === 'quality') {
          return dropShadowFilter.quality;
        }
        if (parameterName === 'alpha') {
          return dropShadowFilter.alpha;
        }
        if (parameterName === 'distance') {
          return dropShadowFilter._distance;
        }
        if (parameterName === 'rotation') {
          return dropShadowFilter._rotation;
        }
        if (parameterName === 'padding') {
          return dropShadowFilter.padding;
        }
        return 0;
      }
      updateStringParameter(
        filter: PIXI.Filter,
        parameterName: string,
        value: string
      ) {
        const dropShadowFilter =
          filter as unknown as PIXI.filters.DropShadowFilter &
            DropShadowFilterExtra;
        if (parameterName === 'color') {
          dropShadowFilter.color = gdjs.rgbOrHexStringToNumber(value);
        }
      }
      updateColorParameter(
        filter: PIXI.Filter,
        parameterName: string,
        value: number
      ): void {
        const dropShadowFilter =
          filter as unknown as PIXI.filters.DropShadowFilter &
            DropShadowFilterExtra;
        if (parameterName === 'color') {
          dropShadowFilter.color = value;
        }
      }
      getColorParameter(filter: PIXI.Filter, parameterName: string): number {
        const dropShadowFilter =
          filter as unknown as PIXI.filters.DropShadowFilter &
            DropShadowFilterExtra;
        if (parameterName === 'color') {
          return PIXI.Color.shared.setValue(dropShadowFilter.color).toNumber();
        }
        return 0;
      }
      updateBooleanParameter(
        filter: PIXI.Filter,
        parameterName: string,
        value: boolean
      ) {
        const dropShadowFilter =
          filter as unknown as PIXI.filters.DropShadowFilter &
            DropShadowFilterExtra;
        if (parameterName === 'shadowOnly') {
          dropShadowFilter.shadowOnly = value;
        }
      }
      getNetworkSyncData(filter: PIXI.Filter): DropShadowFilterNetworkSyncData {
        const dropShadowFilter =
          filter as unknown as PIXI.filters.DropShadowFilter &
            DropShadowFilterExtra;
        return {
          b: dropShadowFilter.blur,
          q: dropShadowFilter.quality,
          a: dropShadowFilter.alpha,
          d: dropShadowFilter._distance,
          r: dropShadowFilter._rotation,
          p: dropShadowFilter.padding,
          c: PIXI.Color.shared.setValue(dropShadowFilter.color).toNumber(),
          so: dropShadowFilter.shadowOnly,
        };
      }
      updateFromNetworkSyncData(
        filter: PIXI.Filter,
        data: DropShadowFilterNetworkSyncData
      ) {
        const dropShadowFilter =
          filter as unknown as PIXI.filters.DropShadowFilter &
            DropShadowFilterExtra;
        dropShadowFilter.blur = data.b;
        dropShadowFilter.quality = data.q;
        dropShadowFilter.alpha = data.a;
        dropShadowFilter._distance = data.d;
        dropShadowFilter._rotation = data.r;
        updateOffset(dropShadowFilter);
        dropShadowFilter.padding = data.p;
        dropShadowFilter.color = data.c;
        dropShadowFilter.shadowOnly = data.so;
      }
    })()
  );
}
