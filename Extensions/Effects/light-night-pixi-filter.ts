namespace gdjs {
  /** @internal - should not have been exported? */
  export interface LightNightFilterExtra {
    o: number;
  }
  /** @internal - should not have been exported? */
  export class LightNightPixiFilter extends PIXI.Filter {
    uniforms: { opacity: number };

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
        'uniform float opacity;',
        '',
        'void main(void)',
        '{',
        '   mat3 nightMatrix = mat3(0.6, 0, 0, 0, 0.7, 0, 0, 0, 1.3);',
        '   finalColor = texture(uTexture, vTextureCoord);',
        '   finalColor.rgb = mix(finalColor.rgb, nightMatrix * finalColor.rgb, opacity);',
        '}',
      ].join('\n');
      super({
        glProgram: PIXI.GlProgram.from({
          vertex: vertexShader,
          fragment: fragmentShader,
          name: 'light-night-filter',
        }),
        resources: {
          lightNightUniforms: {
            opacity: { value: 1, type: 'f32' },
          },
        },
      });
      this.uniforms = this.resources.lightNightUniforms.uniforms;
    }
  }
  gdjs.PixiFiltersTools.registerFilterCreator(
    'LightNight',
    new (class extends gdjs.PixiFiltersTools.PixiFilterCreator {
      makePIXIFilter(target: EffectsTarget, effectData: EffectData) {
        const filter = new gdjs.LightNightPixiFilter();
        return filter;
      }
      updatePreRender(filter: PIXI.Filter, target: EffectsTarget) {}
      updateDoubleParameter(
        filter: PIXI.Filter,
        parameterName: string,
        value: number
      ) {
        const lightNightFilter = filter as gdjs.LightNightPixiFilter;
        if (parameterName === 'opacity') {
          lightNightFilter.uniforms.opacity = gdjs.PixiFiltersTools.clampValue(
            value,
            0,
            1
          );
        }
      }
      getDoubleParameter(filter: PIXI.Filter, parameterName: string): number {
        const lightNightFilter = filter as gdjs.LightNightPixiFilter;
        if (parameterName === 'opacity') {
          return lightNightFilter.uniforms.opacity;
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
      getNetworkSyncData(filter: PIXI.Filter): LightNightFilterExtra {
        const lightNightFilter = filter as gdjs.LightNightPixiFilter;
        return {
          o: lightNightFilter.uniforms.opacity,
        };
      }
      updateFromNetworkSyncData(
        filter: PIXI.Filter,
        data: LightNightFilterExtra
      ) {
        const lightNightFilter = filter as gdjs.LightNightPixiFilter;
        lightNightFilter.uniforms.opacity = data.o;
      }
    })()
  );
}
