namespace gdjs {
  const logger = new gdjs.Logger('Filters');

  /**
   * @category Core Engine > Effects
   */
  export namespace PixiFiltersTools {
    /** Compare normalized shader controls at the precision used by uniforms. */
    export const normalizedColorControl = (value: number): number =>
      Number.isFinite(value)
        ? Math.fround(Math.max(-1, Math.min(1, value)))
        : 0;

    /** Effect-specific sampling must never mutate the image manager's shared source. */
    export const createFilterTexture = (
      target: EffectsTarget,
      name: string,
      repeat: boolean
    ): PIXI.Texture => {
      const original = target
        .getRuntimeScene()
        .getGame()
        .getImageManager()
        .getPIXITexture(name);
      const source = new PIXI.ImageSource({
        resource: original.source.resource,
        resolution: original.source.resolution,
        alphaMode: original.source.alphaMode,
        scaleMode: original.source.scaleMode,
        addressMode: repeat ? 'repeat' : 'clamp-to-edge',
        autoGenerateMipmaps: false,
      });
      return new PIXI.Texture({ source, label: name });
    };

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
      return Number.isInteger(value) &&
        value >= min &&
        value <= max &&
        (value - min) % 2 === 0
        ? value
        : min;
    };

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
    export type ViewSettings = Partial<
      Pick<
        PIXI3D.View3D,
        | 'toneMapping'
        | 'exposure'
        | 'fog'
        | 'background'
        | 'environment'
        | 'shadowQuality'
        | 'shadowFilter'
      >
    > & {
      shadowsEnabled?: boolean;
      toneExposure?: number;
      skyEnvironment?: PIXI.CubeTexture;
    };

    export interface Filter {
      getViewSettings?(): ViewSettings;
      isViewSettingsAttached?(target: EffectsTarget): boolean;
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
       * Apply the effect on the PixiJS container.
       * Called after the effect is initialized.
       */
      applyEffect(target: EffectsTarget): boolean;
      removeEffect(target: EffectsTarget): boolean;
      /** Release resources when permanently retired, never on disable. */
      destroy?(): void;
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

      getFilterIndex(target: EffectsTarget): number {
        const object = target.getRendererObject() as PIXI.Container | null;
        return object?.filters?.indexOf(this.pixiFilter) ?? -1;
      }

      destroy(): void {
        this.pixiFilter.destroy();
      }

      /** Keep unrelated container filters in their existing order on replacement. */
      moveToIndex(target: EffectsTarget, index: number): void {
        if (index < 0) return;
        const object = target.getRendererObject() as PIXI.Container | null;
        if (!object?.filters) return;
        const current = object.filters.indexOf(this.pixiFilter);
        if (current < 0 || current === index) return;
        const filters = [...object.filters];
        filters.splice(current, 1);
        filters.splice(index, 0, this.pixiFilter);
        object.filters = filters;
      }

      applyEffect(target: EffectsTarget): boolean {
        const rendererObject = target.getRendererObject() as
          PIXI.Container | null | undefined;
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
          PIXI.Container | null | undefined;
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
     * @category Core Engine > Effects
     */
    export abstract class PostProcessingFilter<
      T extends PIXI3D.Pass3D,
    > implements Filter {
      private _world: gdjs.SceneView3D | null = null;
      private _retired = false;

      constructor(
        protected _target: EffectsTarget,
        private readonly _name: string,
        private _pass: T
      ) {
        this._pass.enabled = false;
      }
      get pass(): T {
        return this._pass;
      }
      // Only construction-time settings need a new instance. Swap at the
      // pre-render boundary to combine edits and keep the original pass order.
      protected replacePass(next: T): void {
        const previous = this._pass;
        if (this._retired) {
          next.destroy();
          return;
        }
        next.enabled = previous.enabled;
        try {
          this._world?.replacePostProcessingPass(previous, next);
        } catch (error) {
          next.destroy();
          throw error;
        }
        this._pass = next;
        previous.destroy();
      }
      isEnabled(target: EffectsTarget): boolean {
        return this._world === target && this.pass.enabled;
      }
      setEnabled(target: EffectsTarget, enabled: boolean): boolean {
        if (target !== this._world)
          return enabled ? this.applyEffect(target) : false;
        if (this.pass.enabled !== enabled) {
          this.pass.enabled = enabled;
          // @pixi/3d 0.1.0 tracks enabled flags with a 32-bit mask.
          // Above that limit a change can alias another enabled pass.
          const view = this._world?.view;
          if (view && view.passes.length > 32) view.passes = [...view.passes];
        }
        return true;
      }
      applyEffect(target: EffectsTarget): boolean {
        if (
          this._retired ||
          !(target instanceof gdjs.SceneView3D)
        )
          return false;
        if (this._world === target) return this.setEnabled(target, true);
        if (this._world) this.removeEffect(this._world);
        this._target = target;
        this._world = target;
        this.pass.enabled = true;
        target.addPostProcessingPass(this.pass, this._name);
        return true;
      }
      removeEffect(target: EffectsTarget): boolean {
        if (!this._world) return true;
        if (target !== this._world) return false;
        this._world.removePostProcessingPass(this.pass);
        this._world = null;
        this.pass.enabled = false;
        return true;
      }
      destroy(): void {
        if (this._retired) return;
        if (this._world) this.removeEffect(this._world);
        this.pass.destroy();
        this._retired = true;
      }
      updatePreRender(target: EffectsTarget): void {}
      updateStringParameter(name: string, value: string): void {}
      updateBooleanParameter(name: string, value: boolean): void {}
      updateColorParameter(name: string, value: number): void {}
      getColorParameter(name: string): number {
        return 0;
      }
      abstract updateDoubleParameter(name: string, value: number): void;
      abstract getDoubleParameter(name: string): number;
      abstract getNetworkSyncData(): EffectNetworkSyncData;
      abstract updateFromNetworkSyncData(data: unknown): void;
    }

    /** A setting belongs to the layer view. Resolve competing owners on changes only. */
    export abstract class ViewSettingsFilter implements Filter {
      private _world: gdjs.SceneView3D | null = null;
      protected refreshView(): void {
        this._world?.resolveViewSettings();
      }
      abstract getViewSettings(): ViewSettings;
      isViewSettingsAttached(target: EffectsTarget): boolean {
        return target === this._world;
      }
      isEnabled(target: EffectsTarget): boolean {
        return target === this._world;
      }
      setEnabled(target: EffectsTarget, enabled: boolean): boolean {
        if (this.isEnabled(target) === enabled) return true;
        return enabled ? this.applyEffect(target) : this.removeEffect(target);
      }
      applyEffect(target: EffectsTarget): boolean {
        if (
          !(target instanceof gdjs.SceneView3D)
        )
          return false;
        if (this._world && this._world !== target)
          this.removeEffect(this._world);
        this._world = target;
        this.refreshView();
        return true;
      }
      removeEffect(target: EffectsTarget): boolean {
        if (!this._world) return true;
        if (target !== this._world) return false;
        const renderer = this._world;
        this._world = null;
        renderer.resolveViewSettings();
        return true;
      }
      updatePreRender(target: EffectsTarget): void {}
      updateStringParameter(name: string, value: string): void {}
      updateBooleanParameter(name: string, value: boolean): void {}
      updateColorParameter(name: string, value: number): void {}
      getColorParameter(name: string): number {
        return 0;
      }
      abstract updateDoubleParameter(name: string, value: number): void;
      abstract getDoubleParameter(name: string): number;
      abstract getNetworkSyncData(): EffectNetworkSyncData;
      abstract updateFromNetworkSyncData(data: unknown): void;
    }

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
