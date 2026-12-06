namespace gdjs {
  interface ReflectionFilterExtra {
    _animationTimer: number;
    animationSpeed: number;
    animationFrequency: number;
  }
  interface ReflectionFilterNetworkSyncData {
    b: number;
    ams: number;
    ame: number;
    wls: number;
    wle: number;
    als: number;
    ale: number;
    as: number;
    m: boolean;
  }
  gdjs.PixiFiltersTools.registerFilterCreator(
    'Reflection',
    new (class extends gdjs.PixiFiltersTools.PixiFilterCreator {
      makePIXIFilter(target: EffectsTarget, effectData: EffectData) {
        let time = 0;
        const reflectionFilter = new PIXI.filters.ReflectionFilter({
          mirror: effectData.booleanParameters.mirror,
          boundary: effectData.doubleParameters.boundary,
          amplitude: [
            effectData.doubleParameters.amplitudeStart,
            effectData.doubleParameters.amplitudeEnding,
          ],
          waveLength: [
            effectData.doubleParameters.waveLengthStart,
            effectData.doubleParameters.waveLengthEnding,
          ],
          alpha: [
            effectData.doubleParameters.alphaStart,
            effectData.doubleParameters.alphaEnding,
          ],
          time,
        });
        return reflectionFilter;
      }
      updatePreRender(filter: PIXI.Filter, target: EffectsTarget) {
        const reflectionFilter =
          filter as unknown as PIXI.filters.ReflectionFilter &
            ReflectionFilterExtra;
        if (reflectionFilter.animationSpeed !== 0) {
          reflectionFilter.time +=
            (target.getElapsedTime() / 1000) * reflectionFilter.animationSpeed;
        }
      }
      updateDoubleParameter(
        filter: PIXI.Filter,
        parameterName: string,
        value: number
      ) {
        const reflectionFilter =
          filter as unknown as PIXI.filters.ReflectionFilter &
            ReflectionFilterExtra;
        if (parameterName === 'boundary') {
          reflectionFilter.boundary = value;
        }
        if (parameterName === 'amplitudeStart') {
          reflectionFilter.amplitudeStart = value;
        }
        if (parameterName === 'amplitudeEnding') {
          reflectionFilter.amplitudeEnd = value;
        }
        if (parameterName === 'waveLengthStart') {
          reflectionFilter.wavelengthStart = value;
        }
        if (parameterName === 'waveLengthEnding') {
          reflectionFilter.wavelengthEnd = value;
        }
        if (parameterName === 'alphaStart') {
          reflectionFilter.alphaStart = value;
        }
        if (parameterName === 'alphaEnding') {
          reflectionFilter.alphaEnd = value;
        }
        if (parameterName === 'animationSpeed') {
          reflectionFilter.animationSpeed = value;
        }
      }
      getDoubleParameter(filter: PIXI.Filter, parameterName: string): number {
        const reflectionFilter =
          filter as unknown as PIXI.filters.ReflectionFilter &
            ReflectionFilterExtra;
        if (parameterName === 'boundary') {
          return reflectionFilter.boundary;
        }
        if (parameterName === 'amplitudeStart') {
          return reflectionFilter.amplitudeStart;
        }
        if (parameterName === 'amplitudeEnding') {
          return reflectionFilter.amplitudeEnd;
        }
        if (parameterName === 'waveLengthStart') {
          return reflectionFilter.wavelengthStart;
        }
        if (parameterName === 'waveLengthEnding') {
          return reflectionFilter.wavelengthEnd;
        }
        if (parameterName === 'alphaStart') {
          return reflectionFilter.alphaStart;
        }
        if (parameterName === 'alphaEnding') {
          return reflectionFilter.alphaEnd;
        }
        if (parameterName === 'animationSpeed') {
          return reflectionFilter.animationSpeed;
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
      ) {
        const reflectionFilter =
          filter as unknown as PIXI.filters.ReflectionFilter &
            ReflectionFilterExtra;
        if (parameterName === 'mirror') {
          reflectionFilter.mirror = value;
        }
      }
      getNetworkSyncData(filter: PIXI.Filter): ReflectionFilterNetworkSyncData {
        const reflectionFilter =
          filter as unknown as PIXI.filters.ReflectionFilter &
            ReflectionFilterExtra;
        return {
          b: reflectionFilter.boundary,
          ams: reflectionFilter.amplitudeStart,
          ame: reflectionFilter.amplitudeEnd,
          wls: reflectionFilter.wavelengthStart,
          wle: reflectionFilter.wavelengthEnd,
          als: reflectionFilter.alphaStart,
          ale: reflectionFilter.alphaEnd,
          as: reflectionFilter.animationSpeed,
          m: reflectionFilter.mirror,
        };
      }
      updateFromNetworkSyncData(
        filter: PIXI.Filter,
        data: ReflectionFilterNetworkSyncData
      ) {
        const reflectionFilter =
          filter as unknown as PIXI.filters.ReflectionFilter &
            ReflectionFilterExtra;
        reflectionFilter.boundary = data.b;
        reflectionFilter.amplitudeStart = data.ams;
        reflectionFilter.amplitudeEnd = data.ame;
        reflectionFilter.wavelengthStart = data.wls;
        reflectionFilter.wavelengthEnd = data.wle;
        reflectionFilter.alphaStart = data.als;
        reflectionFilter.alphaEnd = data.ale;
        reflectionFilter.animationSpeed = data.as;
        reflectionFilter.mirror = data.m;
      }
    })()
  );
}
