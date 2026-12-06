namespace gdjs {
  interface NightFilterNetworkSyncData {
    i: number;
    o: number;
  }
  /** @internal - should not have been exported? */
  export class NightPixiFilter extends PIXI.Filter {
    uniforms: { intensity: number; opacity: number };

    constructor() {
      const vertexShader = `
        in vec2 aPosition;
        out vec2 vTextureCoord;

        uniform vec4 uInputSize;
        uniform vec4 uOutputFrame;
        uniform vec4 uOutputTexture;

        vec4 filterVertexPosition( void )
        {
          vec2 position = aPosition * uOutputFrame.zw + uOutputFrame.xy;
          position.x = position.x * (2.0 / uOutputTexture.x) - 1.0;
          position.y = position.y * (2.0 * uOutputTexture.z / uOutputTexture.y) - uOutputTexture.z;
          return vec4(position, 0.0, 1.0);
        }

        vec2 filterTextureCoord( void )
        {
          return aPosition * (uOutputFrame.zw * uInputSize.zw);
        }

        void main(void)
        {
          gl_Position = filterVertexPosition();
          vTextureCoord = filterTextureCoord();
        }
      `;
      const fragmentShader = [
        'precision mediump float;',
        '',
        'in vec2 vTextureCoord;',
        'out vec4 finalColor;',
        'uniform sampler2D uTexture;',
        'uniform float intensity;',
        'uniform float opacity;',
        '',
        'void main(void)',
        '{',
        '   mat3 nightMatrix = mat3(-2.0 * intensity, -1.0 * intensity, 0, -1.0 * intensity, 0, 1.0 * intensity, 0, 1.0 * intensity, 2.0 * intensity);',
        '   finalColor = texture(uTexture, vTextureCoord);',
        '   finalColor.rgb = mix(finalColor.rgb, nightMatrix * finalColor.rgb, opacity);',
        '}',
      ].join('\n');
      super({
        glProgram: PIXI.GlProgram.from({
          vertex: vertexShader,
          fragment: fragmentShader,
          name: 'night-filter',
        }),
        resources: {
          nightUniforms: {
            intensity: { value: 1, type: 'f32' },
            opacity: { value: 1, type: 'f32' },
          },
        },
      });
      this.uniforms = this.resources.nightUniforms.uniforms;
    }
  }
  gdjs.PixiFiltersTools.registerFilterCreator(
    'Night',
    new (class extends gdjs.PixiFiltersTools.PixiFilterCreator {
      makePIXIFilter(target: EffectsTarget, effectData: EffectData) {
        const filter = new gdjs.NightPixiFilter();
        return filter;
      }
      updatePreRender(filter: PIXI.Filter, target: EffectsTarget) {}
      updateDoubleParameter(
        filter: PIXI.Filter,
        parameterName: string,
        value: number
      ) {
        if (parameterName !== 'intensity' && parameterName !== 'opacity') {
          return;
        }
        const nightFilter = filter as gdjs.NightPixiFilter;
        nightFilter.uniforms[parameterName] = gdjs.PixiFiltersTools.clampValue(
          value,
          0,
          1
        );
      }
      getDoubleParameter(filter: PIXI.Filter, parameterName: string): number {
        const nightFilter = filter as gdjs.NightPixiFilter;
        if (parameterName === 'intensity' || parameterName === 'opacity') {
          return nightFilter.uniforms[parameterName];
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
      getNetworkSyncData(filter: PIXI.Filter): NightFilterNetworkSyncData {
        const nightFilter = filter as gdjs.NightPixiFilter;
        return {
          i: nightFilter.uniforms.intensity,
          o: nightFilter.uniforms.opacity,
        };
      }
      updateFromNetworkSyncData(
        filter: PIXI.Filter,
        data: NightFilterNetworkSyncData
      ) {
        const nightFilter = filter as gdjs.NightPixiFilter;
        nightFilter.uniforms.intensity = data.i;
        nightFilter.uniforms.opacity = data.o;
      }
    })()
  );
}
