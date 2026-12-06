namespace gdjs {
  const logger = new gdjs.Logger('Filters');

  /**
   * @category Core Engine > Effects
   */
  export namespace PixiFiltersTools {
    export const clampValue = function (
      value: number,
      min: number,
      max: number
    ) {
      return Math.max(min, Math.min(max, value));
    };

    export const clampKernelSize = function (
      value: number,
      min: number,
      max: number
    ) {
      const len = Math.round((max - min) / 2 + 1);
      const arr = new Array(len);
      for (let i = 0; i < len; i++) {
        arr[i] = min + 2 * i;
      }
      return arr.indexOf(value) !== -1 ? value : min;
    };

    /**
     * Wrap a Three.js shader so that its output colors are never negative.
     * Negative colors become NaN in the sRGB conversion done by the output pass,
     * which is rendered as garbage by some mobile GPUs (e.g. Mali).
     */
    export const clampThreeShaderOutput = <
      T extends { fragmentShader: string },
    >(
      shader: T
    ): T => ({
      ...shader,
      fragmentShader:
        shader.fragmentShader.replace(
          /void\s+main\s*\(\s*\)/,
          'void unclampedMain()'
        ) +
        '\nvoid main() {\n' +
        '  unclampedMain();\n' +
        '  gl_FragColor.rgb = max(gl_FragColor.rgb, 0.0);\n' +
        '}\n',
    });

    const blendModes: Array<PIXI.BLEND_MODES> = [
      'normal',
      'add',
      'multiply',
      'screen',
    ];

    /**
     * Map GDevelop's legacy numeric blend mode (0: Normal, 1: Add, 2: Multiply, 3: Screen)
     * to a PixiJS v8 string blend mode.
     */
    export const getPixiBlendMode = (blendMode: number): PIXI.BLEND_MODES =>
      blendModes[blendMode] || 'normal';

    /**
     * Map a PixiJS v8 string blend mode back to GDevelop's numeric blend mode.
     */
    export const getBlendModeIndex = (blendMode: PIXI.BLEND_MODES): number => {
      const index = blendModes.indexOf(blendMode);
      return index === -1 ? 0 : index;
    };

    const _filterCreators: {
      [filterName: string]: FilterCreator;
    } = {};

    /**
     * Return the creator for the filter with the given name, if any.
     * @param filterName The name of the filter to get
     * @return The filter creator, if any (null otherwise).
     * @category Core Engine > Effects
     */
    export const getFilterCreator = function (
      filterName: string
    ): FilterCreator | null {
      if (_filterCreators.hasOwnProperty(filterName)) {
        return _filterCreators[filterName];
      }
      return null;
    };

    /**
     * Register a new PIXI filter creator, to be used by GDJS.
     * @param filterName The name of the filter to get
     * @param filterCreator The object used to create the filter.
     * @category Core Engine > Effects
     */
    export const registerFilterCreator = function (
      filterName: string,
      filterCreator: FilterCreator
    ) {
      if (_filterCreators.hasOwnProperty(filterName)) {
        logger.warn(
          'Filter "' +
            filterName +
            '" was already registered in gdjs.PixiFiltersTools. Replacing it with the new one.'
        );
      }
      _filterCreators[filterName] = filterCreator;
    };

    /** A wrapper allowing to create an effect. */
    export interface FilterCreator {
      /** Function to call to create the filter */
      makeFilter(target: EffectsTarget, effectData: EffectData): Filter;
    }

    export type PixiFilterNetworkSyncData = {
      ena: boolean;
      fc: unknown;
    };

    /**
     * An effect.
     * @category Core Engine > Effects
     */
    export interface Filter {
      /**
       * Check if an effect is enabled.
       * @return true if the filter is enabled
       */
      isEnabled(target: EffectsTarget): boolean;
      /**
       * Enable an effect.
       * @param enabled Set to true to enable, false to disable
       */
      setEnabled(target: EffectsTarget, enabled: boolean): boolean;
      /**
       * Apply the effect on the PixiJS DisplayObject.
       * Called after the effect is initialized.
       */
      applyEffect(target: EffectsTarget): boolean;
      removeEffect(target: EffectsTarget): boolean;
      /** The function to be called to update the filter at every frame before the rendering. */
      updatePreRender(target: gdjs.EffectsTarget): void;
      /** The function to be called to update a parameter (with a number) */
      updateDoubleParameter(
        //filter: PIXI.Filter,
        parameterName: string,
        value: number
      ): void;
      /** The function to be called to update a parameter (with a string) */
      updateStringParameter(parameterName: string, value: string): void;
      /** The function to be called to update a parameter (with a boolean) */
      updateBooleanParameter(parameterName: string, value: boolean): void;
      updateColorParameter(parameterName: string, value: number): void;
      getDoubleParameter(parameterName: string): number;
      getColorParameter(parameterName: string): number;
      getNetworkSyncData(): EffectNetworkSyncData;
      updateFromNetworkSyncData(syncData: unknown): void;
    }

    /**
     * A wrapper allowing to create a PIXI filter and update it using a common interface
     * @category Effects > Filters
     */
    export abstract class PixiFilterCreator implements FilterCreator {
      /** Function to call to create the filter */
      makeFilter(target: EffectsTarget, effectData: EffectData): Filter {
        const pixiFilter = this.makePIXIFilter(target, effectData);
        if (target.isLightingLayer && target.isLightingLayer()) {
          pixiFilter.blendMode = 'add';
        }
        return new PixiFilter(pixiFilter, this);
      }
      /** Function to call to create the filter */
      abstract makePIXIFilter(
        target: EffectsTarget,
        effectData: EffectData
      ): PIXI.Filter;
      /** The function to be called to update the filter at every frame before the rendering. */
      abstract updatePreRender(
        filter: PIXI.Filter,
        target: gdjs.EffectsTarget
      ): void;
      /** The function to be called to update a parameter (with a number) */
      abstract updateDoubleParameter(
        filter: PIXI.Filter,
        parameterName: string,
        value: number
      ): void;
      /** The function to be called to update a parameter (with a string) */
      abstract updateStringParameter(
        filter: PIXI.Filter,
        parameterName: string,
        value: string
      ): void;
      /** The function to be called to update a parameter (with a boolean) */
      abstract updateBooleanParameter(
        filter: PIXI.Filter,
        parameterName: string,
        value: boolean
      ): void;
      abstract updateColorParameter(
        filter: PIXI.Filter,
        parameterName: string,
        value: number
      ): void;
      abstract getDoubleParameter(
        filter: PIXI.Filter,
        parameterName: string
      ): number;
      abstract getColorParameter(
        filter: PIXI.Filter,
        parameterName: string
      ): number;
      abstract getNetworkSyncData(filter: PIXI.Filter): unknown;
      abstract updateFromNetworkSyncData(
        filter: PIXI.Filter,
        syncData: unknown
      ): void;
    }

    /**
     * An effect used to manipulate a Pixi filter.
     * @category Core Engine > Effects
     */
    export class PixiFilter implements Filter {
      /** The PIXI filter */
      pixiFilter: PIXI.Filter;
      filterCreator: gdjs.PixiFiltersTools.PixiFilterCreator;

      constructor(
        pixiFilter: PIXI.Filter,
        filterCreator: gdjs.PixiFiltersTools.PixiFilterCreator
      ) {
        this.pixiFilter = pixiFilter;
        this.filterCreator = filterCreator;
      }

      isEnabled(target: EffectsTarget): boolean {
        return this.pixiFilter.enabled;
      }

      setEnabled(target: EffectsTarget, enabled: boolean): boolean {
        return (this.pixiFilter.enabled = enabled);
      }

      applyEffect(target: EffectsTarget): boolean {
        const rendererObject = target.getRendererObject() as
          | PIXI.Container
          | null
          | undefined;
        if (!rendererObject) {
          return false;
        }
        rendererObject.filters = (rendererObject.filters || []).concat(
          this.pixiFilter
        );
        return true;
      }

      removeEffect(target: EffectsTarget): boolean {
        const rendererObject = target.getRendererObject() as
          | PIXI.Container
          | null
          | undefined;
        if (!rendererObject) {
          return false;
        }
        rendererObject.filters = (rendererObject.filters || []).filter(
          (pixiFilter) => pixiFilter !== this.pixiFilter
        );
        return true;
      }

      updatePreRender(target: gdjs.EffectsTarget): void {
        this.filterCreator.updatePreRender(this.pixiFilter, target);
      }

      updateDoubleParameter(parameterName: string, value: number): void {
        this.filterCreator.updateDoubleParameter(
          this.pixiFilter,
          parameterName,
          value
        );
      }

      updateStringParameter(parameterName: string, value: string): void {
        this.filterCreator.updateStringParameter(
          this.pixiFilter,
          parameterName,
          value
        );
      }

      updateBooleanParameter(parameterName: string, value: boolean): void {
        this.filterCreator.updateBooleanParameter(
          this.pixiFilter,
          parameterName,
          value
        );
      }

      updateColorParameter(parameterName: string, value: number): void {
        this.filterCreator.updateColorParameter(
          this.pixiFilter,
          parameterName,
          value
        );
      }

      getDoubleParameter(parameterName: string): number {
        return this.filterCreator.getDoubleParameter(
          this.pixiFilter,
          parameterName
        );
      }

      getColorParameter(parameterName: string): number {
        return this.filterCreator.getColorParameter(
          this.pixiFilter,
          parameterName
        );
      }

      getNetworkSyncData(): PixiFilterNetworkSyncData {
        return {
          ena: this.pixiFilter.enabled,
          fc: this.filterCreator.getNetworkSyncData(this.pixiFilter),
        };
      }

      updateFromNetworkSyncData(syncData: unknown): void {
        if (!syncData || typeof syncData !== 'object') {
          return;
        }
        if ('ena' in syncData && typeof syncData.ena === 'boolean') {
          this.pixiFilter.enabled = syncData.ena;
        }
        if ('fc' in syncData) {
          this.filterCreator.updateFromNetworkSyncData(
            this.pixiFilter,
            syncData.fc
          );
        }
      }
    }

    /**
     * Restrict a PixiJS filter so it only modifies pixels inside the bounds of
     * `target`'s content, and exposes those bounds as `uDimensions` in the shader.
     */
    export const applyFilterOnlyOnContentBounds = (
      filter: PIXI.Filter,
      target: EffectsTarget
    ): void => {
      if (!filter.glProgram || !filter.glProgram.vertex || !filter.glProgram.fragment) {
        return;
      }

      const fragment = filter.glProgram.fragment
        .replace(
          /(vTextureCoord|coord)(\.xy)? \* uInputSize\.xy/g,
          '($1 * uInputSize.xy - uContentFrame.xy)'
        )
        .replace(
          'uniform vec2 uDimensions;',
          'uniform vec2 uDimensions;\nuniform vec4 uContentFrame;\n#define uDimensions uContentFrame.zw'
        )
        .replace(
          'finalColor = texture(uTexture, vTextureCoord);',
          `finalColor = texture(uTexture, vTextureCoord);
    vec2 gdevContentCoord = vTextureCoord * uInputSize.xy - uContentFrame.xy;
    if (
      gdevContentCoord.x < 0.0 || gdevContentCoord.y < 0.0 ||
      gdevContentCoord.x >= uContentFrame.z || gdevContentCoord.y >= uContentFrame.w
    ) {
      return;
    }`
        );

      filter.glProgram = PIXI.GlProgram.from({
        vertex: filter.glProgram.vertex,
        fragment,
      });

      const contentFrame = new Float32Array(4);
      const contentBoundsUniforms = new PIXI.UniformGroup({
        uContentFrame: { value: contentFrame, type: 'vec4<f32>' },
      });
      filter.addResource('gdevContentBoundsUniforms', 2, 0);
      filter.groups[2].setResource(contentBoundsUniforms, 0);

      const contentBounds = new PIXI.Bounds();
      const originalApply = filter.apply.bind(filter);
      filter.apply = (filterManager, input, output, clearMode) => {
        const activeFilterData = (
          filterManager as unknown as {
            _activeFilterData?: {
              bounds?: PIXI.Bounds;
              filters?: Array<PIXI.Filter>;
            };
          }
        )._activeFilterData;
        const sourceBounds = activeFilterData?.bounds;
        const sourceMinX = sourceBounds ? sourceBounds.minX : 0;
        const sourceMinY = sourceBounds ? sourceBounds.minY : 0;
        const sourceMaxX = sourceBounds ? sourceBounds.maxX : input.frame.width;
        const sourceMaxY = sourceBounds ? sourceBounds.maxY : input.frame.height;

        const rendererObject = target.getRendererObject();
        contentBounds.clear();
        if (rendererObject instanceof PIXI.Container) {
          rendererObject.getBounds(true, contentBounds);
        }

        if (contentBounds.width > 0 && contentBounds.height > 0) {
          let totalPadding = 0;
          if (activeFilterData?.filters) {
            for (const f of activeFilterData.filters) {
              if (f.enabled) {
                totalPadding += f.padding | 0;
              }
            }
          }
          if (totalPadding > 0) {
            contentBounds.pad(totalPadding);
          }
          contentBounds.fitBounds(sourceMinX, sourceMaxX, sourceMinY, sourceMaxY);
          const width = Math.max(0, contentBounds.width);
          const height = Math.max(0, contentBounds.height);
          contentFrame[0] = width > 0 ? contentBounds.minX - sourceMinX : 0;
          contentFrame[1] = height > 0 ? contentBounds.minY - sourceMinY : 0;
          contentFrame[2] = width;
          contentFrame[3] = height;
        } else {
          contentFrame[0] = 0;
          contentFrame[1] = 0;
          contentFrame[2] = 0;
          contentFrame[3] = 0;
        }
        contentBoundsUniforms.update();
        originalApply(filterManager, input, output, clearMode);
      };
    };

    /**
     * @category Core Engine > Effects
     */
    export class EmptyFilter implements Filter {
      isEnabled(target: EffectsTarget): boolean {
        return false;
      }
      setEnabled(target: EffectsTarget, enabled: boolean): boolean {
        return false;
      }
      applyEffect(target: EffectsTarget): boolean {
        return false;
      }
      removeEffect(target: EffectsTarget): boolean {
        return false;
      }
      updatePreRender(target: gdjs.EffectsTarget): void {}
      updateDoubleParameter(parameterName: string, value: number): void {}
      updateStringParameter(parameterName: string, value: string): void {}
      updateBooleanParameter(parameterName: string, value: boolean): void {}
      updateColorParameter(parameterName: string, value: number): void {}
      getDoubleParameter(parameterName: string): number {
        return 0;
      }
      getColorParameter(parameterName: string): number {
        return 0;
      }
      getNetworkSyncData(): Record<string, never> {
        return {};
      }
      updateFromNetworkSyncData(syncData: unknown): void {}
    }
  }
}
