/*
 * GDevelop JS Platform
 * Copyright 2013-present Florian Rival (Florian.Rival@gmail.com). All rights reserved.
 * This project is released under the MIT License.
 */
namespace gdjs {
  const logger = new gdjs.Logger('Model3DManager');

  const resourceKinds: Array<ResourceKind> = ['model3D'];
  const GLB_MAGIC = 0x46546c67;

  const isGlbBuffer = (data: ArrayBuffer): boolean => {
    if (data.byteLength < 12) return false;
    return new DataView(data).getUint32(0, true) === GLB_MAGIC;
  };

  /**
   * Load, access, and unload the game's registered model3D resources using `@pixi/3d`.
   * Call `loadResource` to download a GLB/GLTF, then `processResource` to make it
   * available through `getModel`.
   * @category Resources > 3D Models
   */
  export class Model3DManager implements gdjs.ResourceManager {
    private _loadedModels = new gdjs.ResourceCache<PIXI3D.Scene3DSource>();
    private _loadedSources = new Set<PIXI3D.Scene3DSource>();
    private _downloadedArrayBuffers = new gdjs.ResourceCache<ArrayBuffer>();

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
      const data = this._downloadedArrayBuffers.get(resource);
      if (!data) {
        return;
      }
      this._downloadedArrayBuffers.delete(resource);
      try {
        const url = this._resourceLoader.getFullUrl(resource.file);
        const basePath = url.substring(0, url.lastIndexOf('/') + 1);
        let json: any;
        let buffers: ArrayBuffer[] = [];

        if (isGlbBuffer(data)) {
          const parsedGlb = PIXI3D.glbToGltf(data);
          json = parsedGlb.json;
          buffers = parsedGlb.buffers;
        } else {
          json = JSON.parse(new TextDecoder().decode(data));
          if (Array.isArray(json.buffers)) {
            buffers = await Promise.all(
              json.buffers.map(async (buf: { uri?: string }) => {
                if (!buf.uri) return new ArrayBuffer(0);
                const resolved = buf.uri.startsWith('data:')
                  ? buf.uri
                  : basePath + buf.uri;
                const resp = await fetch(resolved, {
                  credentials: this._resourceLoader.checkIfCredentialsRequired(
                    resolved
                  )
                    ? 'include'
                    : 'omit',
                });
                return resp.ok ? resp.arrayBuffer() : new ArrayBuffer(0);
              })
            );
          }
        }

        const declaredCount = json.buffers ? json.buffers.length : 0;
        for (let i = buffers.length; i < declaredCount; i++) {
          buffers.push(new ArrayBuffer(0));
        }

        await PIXI3D.normalizeMeshopt(json, buffers);
        const images = await PIXI3D.loadImages(
          json,
          basePath,
          buffers,
          PIXI.Assets.loader
        );
        const source = await PIXI3D.parseGltf(json, buffers, images.textures);
        source._imageUrls.push(...images.urls);
        this._loadedModels.set(resource, source);
        this._loadedSources.add(source);
      } catch (error) {
        logger.error(
          "Can't parse the 3D model file " + resource.file + ', error: ' + error
        );
      }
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
      if (this._loadedModels.get(resource)) {
        return;
      }
      const url = this._resourceLoader.getFullUrl(resource.file);
      try {
        const response = await fetch(url, {
          credentials: this._resourceLoader.checkIfCredentialsRequired(url)
            ? 'include'
            : 'omit',
        });
        if (!response.ok) {
          throw new Error('Network response was not ok');
        }
        const data = await response.arrayBuffer();
        this._downloadedArrayBuffers.set(resource, data);
      } catch (error) {
        logger.error(
          "Can't fetch the 3D model file " + resource.file + ', error: ' + error
        );
        throw error;
      }
    }

    /**
     * Return the loaded `Scene3DSource` or the placeholder model for a missing resource.
     */
    getModel(resourceName: string): PIXI3D.Scene3DSource | undefined {
      return (
        this._loadedModels.getFromName(resourceName) ?? this._invalidModel
      );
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
      for (const source of this._loadedSources) {
        this._destroySource(source);
      }
      this._loadedSources.clear();
      this._loadedModels.clear();
      this._downloadedArrayBuffers.clear();

      if (this._invalidModel) {
        this._invalidModel.destroy();
        this._invalidModel = undefined;
      }
    }

    private _destroySource(source: PIXI3D.Scene3DSource): void {
      if (source.destroyed) return;
      for (const material of source.materials) {
        material?.destroy();
      }
      if (source._imageUrls.length > 0) {
        const retainedUrls = new Set<string>();
        for (const otherSource of this._loadedSources) {
          if (otherSource === source || otherSource.destroyed) continue;
          for (const url of otherSource._imageUrls) {
            retainedUrls.add(url);
          }
        }
        const urlsToUnload = source._imageUrls.filter(
          (url) => !retainedUrls.has(url)
        );
        if (urlsToUnload.length > 0) {
          PIXI.Assets.unload(urlsToUnload).catch(() => {});
        }
      }
      source.destroy();
    }

    unloadResource(resourceData: ResourceData): void {
      const loadedModel = this._loadedModels.getFromName(resourceData.name);
      if (loadedModel) {
        this._loadedSources.delete(loadedModel);
        this._destroySource(loadedModel);
        this._loadedModels.delete(resourceData);
      }

      const downloadedArrayBuffer = this._downloadedArrayBuffers.getFromName(
        resourceData.name
      );
      if (downloadedArrayBuffer) {
        this._downloadedArrayBuffers.delete(resourceData);
      }
    }
  }
}
