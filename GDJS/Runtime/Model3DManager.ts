/*
 * GDevelop JS Platform
 * Copyright 2013-present Florian Rival (Florian.Rival@gmail.com). All rights reserved.
 * This project is released under the MIT License.
 */
namespace gdjs {
  const logger = new gdjs.Logger('Model3DManager');

  const resourceKinds: Array<ResourceKind> = ['model3D'];

  type Model3DAsset = {
    file: string;
    url: string;
    resourceNames: Set<string>;
    download?: Promise<ArrayBuffer>;
    processing?: Promise<void>;
    source?: PIXI3D.Scene3DSource;
  };

  /**
   * Load, access, and unload the game's registered model3D resources using `@pixi/3d`.
   * Call `loadResource` to download a GLB/GLTF, then `processResource` to make it
   * available through `getModel`.
   * @category Resources > 3D Models
   */
  export class Model3DManager implements gdjs.ResourceManager {
    private _assetsByFile = new Map<string, Model3DAsset>();
    private _assetsByName = new Map<string, Model3DAsset>();

    _resourceLoader: gdjs.ResourceLoader;
    _invalidModel: PIXI3D.Scene3DSource | undefined;

    /**
     * @param resourceLoader The resources loader of the game.
     */
    constructor(resourceLoader: gdjs.ResourceLoader) {
      this._resourceLoader = resourceLoader;

      if (typeof PIXI3D !== 'undefined') {
        const runtimeFilesBaseUrl =
          resourceLoader.getRuntimeGame().getAdditionalOptions()
            .runtimeFilesBaseUrl || './';
        const dracoBaseUrl = runtimeFilesBaseUrl + 'pixi-renderers/draco/gltf/';
        PIXI3D.setDracoDecoderPath({
          jsUrl: gdjs.Pixi3DTools.resolveAbsoluteUrl(
            dracoBaseUrl + 'draco_wasm_wrapper.js'
          ),
          wasmUrl: gdjs.Pixi3DTools.resolveAbsoluteUrl(
            dracoBaseUrl + 'draco_decoder.wasm'
          ),
        });

        // The invalid model is a unit box with magenta (#ff00ff) faces.
        const fallbackSource = new PIXI3D.Scene3DSource({
          defaultScene: 0,
          scenes: [{ children: [0] }],
          nodes: [
            {
              label: 'InvalidModel',
              children: [],
              geometry: 0,
              materials: [0],
            },
          ],
        });
        fallbackSource.geometries.push([
          new PIXI3D.CubeGeometry({ width: 1, height: 1, depth: 1 }),
        ]);
        fallbackSource.materials.push(
          new PIXI3D.FlatMaterial({
            baseColor: 0xff00ff,
            doubleSided: true,
          })
        );
        this._invalidModel = fallbackSource;
      }
    }

    getResourceKinds(): ResourceKind[] {
      return resourceKinds;
    }

    async processResource(resourceName: string): Promise<void> {
      const asset = this._assetsByName.get(resourceName);
      if (!asset || !asset.download) return;

      const pending = asset.download;
      asset.processing ??= this._parseModel(asset.url, pending)
        .then(
          (source) => {
            if (asset.resourceNames.size === 0) source.destroy();
            else asset.source = source;
          },
          (error) => {
            // Leave the fallback available and let the scene load its other resources.
            logger.error(`Unable to process 3D model "${asset.file}".`, error);
          }
        )
        .finally(() => {
          if (asset.download === pending) asset.download = undefined;
          asset.processing = undefined;
        });
      await asset.processing;
    }

    private async _parseModel(
      url: string,
      download: Promise<ArrayBuffer>
    ): Promise<PIXI3D.Scene3DSource> {
      const data = await download;
      const modelUrl = new URL(url, document.baseURI);
      const { json, buffers } = await PIXI3D.decodeModel3DData(
        PIXI3D,
        data,
        modelUrl,
        (bufferUrl, index) =>
          this._download(bufferUrl, `3D model buffer ${index}`)
      );
      return PIXI3D.parseModel3DWithOwnedTextures(
        PIXI,
        PIXI3D,
        json,
        buffers,
        modelUrl
      );
    }

    private _download(
      url: string,
      description = '3D model data'
    ): Promise<ArrayBuffer> {
      return PIXI3D.fetchModel3DData(
        url,
        this._resourceLoader.checkIfCredentialsRequired(url)
          ? 'include'
          : 'omit',
        description
      );
    }

    async loadResource(resourceName: string): Promise<void> {
      const resource = this._resourceLoader.getResource(resourceName);
      if (!resource) {
        logger.warn(
          'Unable to find 3D model for resource "' + resourceName + '".'
        );
        return;
      }
      if (typeof PIXI3D === 'undefined') {
        return;
      }
      let asset = this._assetsByName.get(resourceName);
      // Keep live sources until unload, but retry unresolved resources with their current file.
      if (asset && !asset.source && asset.file !== resource.file) {
        this._releaseAsset(resourceName, asset);
        asset = undefined;
      }
      asset ??= this._assetsByFile.get(resource.file);
      if (!asset) {
        asset = {
          file: resource.file,
          url: this._resourceLoader.getFullUrl(resource.file),
          resourceNames: new Set(),
        };
        this._assetsByFile.set(resource.file, asset);
      }
      this._assetsByName.set(resourceName, asset);
      asset.resourceNames.add(resourceName);
      if (asset.source) return;

      const pending = (asset.download ??= this._download(asset.url));
      try {
        await pending;
      } catch (error) {
        if (asset.download === pending) asset.download = undefined;
        throw error;
      }
    }

    /**
     * Return the loaded `Scene3DSource` or the placeholder model for a missing resource.
     */
    getModel(resourceName: string): PIXI3D.Scene3DSource | undefined {
      return this._assetsByName.get(resourceName)?.source ?? this._invalidModel;
    }

    /**
     * Get a model for callers that require `@pixi/3d` to have been loaded.
     * @internal
     */
    getRequiredModel(resourceName: string): PIXI3D.Scene3DSource {
      const model = this.getModel(resourceName);
      if (!model) {
        throw new Error(
          'Cannot get 3D model "' +
            resourceName +
            '" because @pixi/3d is not loaded.'
        );
      }
      return model;
    }

    /**
     * Clear the models and downloaded buffers in this manager.
     */
    dispose(): void {
      for (const asset of this._assetsByFile.values()) {
        asset.resourceNames.clear();
        asset.source?.destroy();
      }
      this._assetsByFile.clear();
      this._assetsByName.clear();

      if (this._invalidModel) {
        this._invalidModel.destroy();
        this._invalidModel = undefined;
      }
    }

    unloadResource(resourceData: ResourceData): void {
      const asset = this._assetsByName.get(resourceData.name);
      if (asset) this._releaseAsset(resourceData.name, asset);
    }

    private _releaseAsset(resourceName: string, asset: Model3DAsset): void {
      this._assetsByName.delete(resourceName);
      asset.resourceNames.delete(resourceName);
      if (asset.resourceNames.size > 0) return;
      this._assetsByFile.delete(asset.file);
      asset.source?.destroy();
    }
  }
}
