//A simple PIXI filter doing some color changes
namespace gdjs {
  const logger = new gdjs.Logger('Dummy effect');

  type DummyFilterNetworkSyncData = {
    opacity: number;
  };

  class DummyPixiFilter extends PIXI.Filter {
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
          name: 'dummy-effect-filter',
        }),
        resources: {
          dummyUniforms: {
            opacity: { value: 1, type: 'f32' },
          },
        },
      });
      this.uniforms = this.resources.dummyUniforms.uniforms;
    }
  }

  // Register the effect type and associate it with a "filter creator" object, containing
  // functions to create and manipulate the filter.
  // Don't forget your extension name in the effect type!
  gdjs.PixiFiltersTools.registerFilterCreator(
    'MyDummyExtension::DummyEffect',
    new (class extends gdjs.PixiFiltersTools.PixiFilterCreator {
      // MakePIXIFilter should return a PIXI.Filter, that will be applied on the PIXI.Container (for layers)
      // or the PIXI.DisplayObject (for objects).
      makePIXIFilter(
        layer: gdjs.EffectsTarget,
        effectData: EffectData
      ): PIXI.Filter {
        const filter = new DummyPixiFilter();

        // If you need to store the time or some state, you can set it up now:
        // filter._time = 0;
        // But be careful about the existing member of the filter (consider
        // updating the filter uniforms directly).

        // You can also access to the effect properties, classified by type:
        // `effectData.doubleParameters.opacity`
        // `effectData.stringParameters.someImage`
        // `effectData.stringParameters.someColor`
        // `effectData.booleanParameters.someBoolean`
        logger.info(
          'The PIXI texture found for the Dummy Effect (not actually used):',
          (
            layer
              .getRuntimeScene()
              .getGame()
              .getImageManager() as gdjs.PixiImageManager
          ).getPIXITexture(effectData.stringParameters.someImage)
        );
        return filter;
      }
      // Function called at every frame, after events and before the frame is rendered.
      updatePreRender(filter: PIXI.Filter, layer: gdjs.EffectsTarget) {
        // If your filter depends on the time, you can get the elapsed time
        // with `layer.getElapsedTime()`.
        // You can update the uniforms or other state of the filter.
      }
      // Function that will be called to update a (number) parameter of the PIXI filter with a new value
      updateDoubleParameter(
        filter: PIXI.Filter,
        parameterName: string,
        value: number
      ) {
        const dummyFilter = filter as DummyPixiFilter;
        if (parameterName === 'opacity') {
          dummyFilter.uniforms.opacity = gdjs.PixiFiltersTools.clampValue(
            value,
            0,
            1
          );
        }
      }
      getDoubleParameter(filter: PIXI.Filter, parameterName: string): number {
        const dummyFilter = filter as DummyPixiFilter;
        if (parameterName === 'opacity') {
          return dummyFilter.uniforms.opacity;
        }
        return 0;
      }
      // Function that will be called to update a (string) parameter of the PIXI filter with a new value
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
      // Function that will be called to update a (boolean) parameter of the PIXI filter with a new value
      updateBooleanParameter(
        filter: PIXI.Filter,
        parameterName: string,
        value: boolean
      ) {}
      getNetworkSyncData(filter: PIXI.Filter): DummyFilterNetworkSyncData {
        const dummyFilter = filter as DummyPixiFilter;
        return { opacity: dummyFilter.uniforms.opacity };
      }
      updateFromNetworkSyncData(
        filter: PIXI.Filter,
        data: DummyFilterNetworkSyncData
      ) {
        const dummyFilter = filter as DummyPixiFilter;
        dummyFilter.uniforms.opacity = data.opacity;
      }
    })()
  );
}
