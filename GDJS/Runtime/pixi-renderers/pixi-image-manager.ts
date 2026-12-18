/*
 * GDevelop JS Platform
 * Copyright 2013-2016 Florian Rival (Florian.Rival@gmail.com). All rights reserved.
 * This project is released under the MIT License.
 */
namespace gdjs {
  const logger = new gdjs.Logger('PIXI Image manager');

  const logFileLoadingError = (file: string, error: Error | undefined) => {
    logger.error(
      'Unable to load file ' + file + ' with error:',
      error ? error : '(unknown error)'
    );
  };

  const applyTextureSettings = (
    texture: PIXI.Texture | undefined,
    resourceData: ResourceData
  ) => {
    if (!texture) return;

    if (!resourceData.smoothed) {
      texture.source.scaleMode = 'nearest';
    }
  };

  const resourceKinds: Array<ResourceKind> = ['image', 'video'];

  // Image and video resources are accessed via texture.source.resource in PixiJS v8.

  /**
   * PixiImageManager loads and stores textures that can be used by the Pixi.js renderers.
   * @category Resources > Images/Textures
   */
  export class PixiImageManager implements gdjs.ResourceManager {
    /**
     * The invalid texture is a 8x8 PNG file filled with magenta (#ff00ff), to be
     * easily spotted if rendered on screen.
     */
    private _invalidTexture: PIXI.Texture;

    /**
     * Map associating a resource name to the loaded PixiJS texture.
     */
    private _loadedTextures = new gdjs.ResourceCache<PIXI.Texture>();
    private readonly _loadingTextures = new Map<string, Promise<void>>();

    /**
     * Map associating a resource name to the loaded 3D repeating PixiJS texture.
     */
    private _loadedRepeating3DTextures = new Map<string, PIXI.Texture>();
    private _loaded3DMaterials = new Material3DCache();
    private _loadedCubeTextures = new Map<string, PIXI.CubeTexture>();
    private _loadedCubeTextureKeysByResourceName = new ArrayMap<
      string,
      string
    >();

    private _diskTextures = new Map<float, PIXI.Texture>();
    private _rectangleTextures = new Map<string, PIXI.Texture>();
    private _scaledTextures = new Map<string, PIXI.Texture>();

    private _resourceLoader: gdjs.ResourceLoader;

    static isTextureValid(texture: PIXI.Texture | null | undefined): boolean {
      if (
        !texture ||
        texture.destroyed ||
        !texture.source ||
        texture.source.destroyed
      ) {
        return false;
      }
      const resource = texture.source.resource;
      if (
        typeof HTMLImageElement !== 'undefined' &&
        resource instanceof HTMLImageElement
      ) {
        return resource.complete && resource.naturalWidth > 0;
      }
      if (
        typeof HTMLVideoElement !== 'undefined' &&
        resource instanceof HTMLVideoElement
      ) {
        return resource.readyState >= 1 && resource.videoWidth > 0;
      }
      return texture.source.pixelWidth > 0 && texture.source.pixelHeight > 0;
    }

    /**
     * @param resourceLoader The resources loader of the game.
     */
    constructor(resourceLoader: gdjs.ResourceLoader) {
      this._resourceLoader = resourceLoader;
      const invalidCanvas = document.createElement('canvas');
      invalidCanvas.width = 192;
      invalidCanvas.height = 192;
      const context = invalidCanvas.getContext('2d');
      if (context) {
        context.fillStyle = '#ff00ff';
        context.fillRect(0, 0, 192, 192);
      }
      const invalidSource = new PIXI.ImageSource({
        resource: invalidCanvas,
        label: 'res/invalid_texture.png',
      });
      this._invalidTexture = new PIXI.Texture({
        source: invalidSource,
        label: 'res/invalid_texture.png',
      });
    }

    getResourceKinds(): ResourceKind[] {
      return resourceKinds;
    }

    /**
     * Return the PIXI texture associated to the specified resource name.
     * Returns a placeholder texture if not found.
     * @param resourceName The name of the resource
     * @returns The requested texture, or a placeholder if not found.
     */
    getPIXITexture(resourceName: string): PIXI.Texture {
      const resource = this._getImageResource(resourceName);
      if (!resource) {
        logger.warn(
          'Unable to find texture for resource "' + resourceName + '".'
        );
        return this._invalidTexture;
      }

      const existingTexture = this._loadedTextures.get(resource);
      if (!existingTexture) {
        return this._invalidTexture;
      }
      if (existingTexture.destroyed) {
        logger.error('Texture for ' + resourceName + ' is not valid anymore.');
        return this._invalidTexture;
      }
      if (!PixiImageManager.isTextureValid(existingTexture)) {
        logger.error(
          'Texture for ' +
            resourceName +
            ' is not valid anymore (or never was).'
        );
        return this._invalidTexture;
      }

      return existingTexture;
    }

    /**
     * Return the image of a resource, to read its pixels (like a heightmap).
     * Use `loadResource` to wait for it to be loaded.
     * @param resourceName The name of the resource
     * @returns The image, or null if it's not loaded (yet).
     */
    getImageSource(resourceName: string): HTMLImageElement | null {
      const resource = this._getImageResource(resourceName);
      const texture = resource && this._loadedTextures.get(resource);
      if (!PixiImageManager.isTextureValid(texture)) {
        return null;
      }
      const image = texture!.source.resource;
      return image instanceof HTMLImageElement ? image : null;
    }

    /**
     * Return the PIXI texture associated to the specified resource name.
     * If not found in the loaded textures, this method will try to load it.
     * Warning: this method should only be used in specific cases that cannot rely on
     * the initial resources loading of the game, such as the splashscreen.
     * @param resourceName The name of the resource
     * @returns The requested texture, or a placeholder if not valid.
     */
    getOrLoadPIXITexture(resourceName: string): PIXI.Texture {
      const resource = this._getImageResource(resourceName);
      if (!resource) {
        logger.warn(
          'Unable to find texture for resource "' + resourceName + '".'
        );
        return this._invalidTexture;
      }

      const existingTexture = this._loadedTextures.get(resource);
      if (existingTexture) {
        if (PixiImageManager.isTextureValid(existingTexture)) {
          return existingTexture;
        } else {
          logger.error(
            'Texture for ' +
              resourceName +
              ' is not valid anymore (or never was).'
          );
          return this._invalidTexture;
        }
      }

      logger.log('Loading texture for resource "' + resourceName + '"...');
      const file = resource.file;
      const url = this._resourceLoader.getFullUrl(file);
      const image = new Image();
      // Note that using `false` to not having `crossorigin` at all would NOT work
      // because the browser would taint the loaded resource so that it can't be
      // read/used in a canvas (it's only working for display `<img>` on screen).
      image.crossOrigin = this._resourceLoader.checkIfCredentialsRequired(file)
        ? 'use-credentials'
        : 'anonymous';
      const source = new PIXI.ImageSource({
        resource: image,
        label: url,
      });
      const texture = new PIXI.Texture({ source, label: url, dynamic: true });
      image.addEventListener('load', () => {
        if (!source.destroyed) {
          source.update();
        }
      });
      image.addEventListener('error', (error) => {
        logFileLoadingError(
          file,
          error instanceof Error
            ? error
            : new Error(`Failed to load image resource "${file}".`)
        );
      });
      image.src = url;
      applyTextureSettings(texture, resource);

      this._loadedTextures.set(resource, texture);
      return texture;
    }

    /**
     * Return the PixiJS texture configured for 3D use (supporting repeat wrapping
     * without mutating 2D sprite texture settings).
     */
    get3DTexture(resourceName: string, repeat: boolean = false): PIXI.Texture {
      const baseTexture = this.getPIXITexture(resourceName);
      if (!repeat) {
        return baseTexture;
      }
      const existing = this._loadedRepeating3DTextures.get(resourceName);
      if (existing && !existing.destroyed) {
        return existing;
      }
      const resource = this._getImageResource(resourceName);
      const image = this._getImageSource(resourceName);
      const scaleMode = resource && !resource.smoothed ? 'nearest' : 'linear';
      const repeatingSource = new PIXI.ImageSource({
        resource: image,
        addressMode: 'repeat',
        autoGenerateMipmaps: true,
        scaleMode,
        label: `${resourceName}:repeat`,
      });
      const repeatingTexture = new PIXI.Texture({
        source: repeatingSource,
        label: `${resourceName}:repeat`,
      });
      this._loadedRepeating3DTextures.set(resourceName, repeatingTexture);
      return repeatingTexture;
    }

    private _getImageSource(
      resourceName: string
    ): HTMLImageElement | HTMLCanvasElement {
      const pixiTexture = this.getPIXITexture(resourceName);
      const pixiRenderer = this._resourceLoader._runtimeGame
        .getRenderer()
        .getPIXIRenderer();
      if (!pixiRenderer) throw new Error('No PIXI renderer was found.');

      const image = pixiTexture.source.resource;
      if (
        !(image instanceof HTMLImageElement) &&
        !(image instanceof HTMLCanvasElement)
      ) {
        throw new Error(
          `Can't load texture for resource "${resourceName}" as it's not an image.`
        );
      }
      return image;
    }

    /**
     * Return a `PIXI.CubeTexture` for 3D skybox / environment lighting.
     */
    getCubeTexture(
      rightResourceName: string,
      leftResourceName: string,
      topResourceName: string,
      bottomResourceName: string,
      frontResourceName: string,
      backResourceName: string
    ): PIXI.CubeTexture {
      // Face names can contain separators. Preserve both order and boundaries.
      const key = JSON.stringify([rightResourceName,leftResourceName,topResourceName,bottomResourceName,frontResourceName,backResourceName]);
      const loadedCubeTexture = this._loadedCubeTextures.get(key);
      if (loadedCubeTexture && !loadedCubeTexture.destroyed) {
        return loadedCubeTexture;
      }

      const right = this._getImageSource(rightResourceName);
      const left = this._getImageSource(leftResourceName);
      const top = this._getImageSource(topResourceName);
      const bottom = this._getImageSource(bottomResourceName);
      const front = this._getImageSource(frontResourceName);
      const back = this._getImageSource(backResourceName);

      const resource = this._getImageResource(rightResourceName);
      const cubeTexture = PIXI.CubeTexture.from({
        faces: { right, left, top, bottom, front, back },
        scaleMode: resource && !resource.smoothed ? 'nearest' : 'linear',
      });

      this._loadedCubeTextures.set(key, cubeTexture);
      this._loadedCubeTextureKeysByResourceName.add(rightResourceName, key);
      this._loadedCubeTextureKeysByResourceName.add(leftResourceName, key);
      this._loadedCubeTextureKeysByResourceName.add(topResourceName, key);
      this._loadedCubeTextureKeysByResourceName.add(bottomResourceName, key);
      this._loadedCubeTextureKeysByResourceName.add(frontResourceName, key);
      this._loadedCubeTextureKeysByResourceName.add(backResourceName, key);

      return cubeTexture;
    }

    /**
     * Return a `@pixi/3d` material associated to the specified resource name.
     */
    getMaterial3D(
      resourceName: string,
      options: {
        useTransparentTexture: boolean;
        forceBasicMaterial: boolean;
        vertexColors?: boolean;
        repeat?: boolean;
      }
    ): PIXI3D.BaseMaterial3D {
      const normalizedOptions = {
        useTransparentTexture: !!options.useTransparentTexture,
        forceBasicMaterial: !!options.forceBasicMaterial,
        vertexColors: !!options.vertexColors,
        repeat: !!options.repeat,
      };
      const loadedMaterial = this._loaded3DMaterials.get(
        resourceName,
        normalizedOptions
      );
      if (loadedMaterial) return loadedMaterial;

      const baseColorTexture = this.get3DTexture(
        resourceName,
        normalizedOptions.repeat
      );
      const alphaMode = normalizedOptions.useTransparentTexture
        ? 'blend'
        : 'opaque';
      const doubleSided = normalizedOptions.useTransparentTexture;
      const material = normalizedOptions.forceBasicMaterial
        ? new PIXI3D.FlatMaterial({
            baseColorTexture,
            alphaMode,
            doubleSided,
            vertexColors: normalizedOptions.vertexColors,
          })
        : new PIXI3D.Material3D({
            baseColorTexture,
            alphaMode,
            doubleSided,
            metallic: 0,
            vertexColors: normalizedOptions.vertexColors,
          });
      this._loaded3DMaterials.set(resourceName, normalizedOptions, material);
      return material;
    }

    /**
     * Return the PIXI video texture associated to the specified resource name.
     * Returns a placeholder texture if not found.
     * @param resourceName The name of the resource to get.
     */
    getPIXIVideoTexture(resourceName: string) {
      if (resourceName === '') {
        return this._invalidTexture;
      }
      const resource = this._getImageResource(resourceName);
      if (!resource) {
        logger.warn(
          'Unable to find video texture for resource "' + resourceName + '".'
        );
        return this._invalidTexture;
      }

      const texture = this._loadedTextures.get(resource);
      if (!texture) {
        return this._invalidTexture;
      }
      return texture;
    }

    private _getImageResource = (resourceName: string): ResourceData | null => {
      const resource = this._resourceLoader.getResource(resourceName);
      return resource && this.getResourceKinds().includes(resource.kind)
        ? resource
        : null;
    };

    /**
     * Return a PIXI texture which can be used as a placeholder when no
     * suitable texture can be found.
     */
    getInvalidPIXITexture(): PIXI.Texture {
      return this._invalidTexture;
    }

    /**
     * Load the specified resources, so that textures are loaded and can then be
     * used by calling `getPIXITexture`.
     */
    async loadResource(resourceName: string): Promise<void> {
      const resource = this._resourceLoader.getResource(resourceName);
      if (!resource) {
        logger.warn(
          'Unable to find texture for resource "' + resourceName + '".'
        );
        return;
      }
      await this._loadTexture(resource);
    }

    async processResource(resourceName: string): Promise<void> {
      // Do nothing because images are light enough to be parsed in background.
    }

    /**
     * Load the specified resources, so that textures are loaded and can then be
     * used by calling `getPIXITexture`.
     */
    async _loadTexture(resource: ResourceData): Promise<void> {
      if (this._loadedTextures.get(resource)) return;
      // Concurrent requests for aliases must share the same texture, just
      // like requests made after the first load has completed.
      const pending = this._loadingTextures.get(resource.file);
      if (pending) {
        await pending;
        if (this._loadedTextures.get(resource)) return;
      }
      const loading = this._loadUncachedTexture(resource);
      this._loadingTextures.set(resource.file, loading);
      try {
        await loading;
      } finally {
        this._loadingTextures.delete(resource.file);
      }
    }

    private async _loadUncachedTexture(resource: ResourceData): Promise<void> {
      const resourceUrl = this._resourceLoader.getFullUrl(resource.file);
      try {
        if (resource.kind === 'video') {
          // For videos, we want to preload them so they are available as soon as we want to use them.
          const videoElement = document.createElement('video');
          videoElement.crossOrigin =
            this._resourceLoader.checkIfCredentialsRequired(resource.file)
              ? 'use-credentials'
              : 'anonymous';
          videoElement.autoplay = false;
          videoElement.preload = 'auto';
          videoElement.playsInline = true;
          videoElement.src = resourceUrl;

          const videoSource = new PIXI.VideoSource({
            resource: videoElement,
            autoLoad: false,
            autoPlay: false,
            label: resourceUrl,
          });
          await videoSource.load();

          const texture = new PIXI.Texture({
            source: videoSource,
            label: resourceUrl,
          });
          this._loadedTextures.set(resource, texture);
          applyTextureSettings(texture, resource);
        } else {
          const image = new Image();
          image.crossOrigin = this._resourceLoader.checkIfCredentialsRequired(
            resource.file
          )
            ? 'use-credentials'
            : 'anonymous';
          await new Promise<void>((resolve, reject) => {
            const onLoad = () => {
              cleanup();
              resolve();
            };
            const onError = (error: Event) => {
              cleanup();
              reject(error);
            };
            const cleanup = () => {
              image.removeEventListener('load', onLoad);
              image.removeEventListener('error', onError);
            };
            image.addEventListener('load', onLoad);
            image.addEventListener('error', onError);
            image.src = resourceUrl;
          });

          const source = new PIXI.ImageSource({
            resource: image,
            label: resourceUrl,
          });
          const loadedTexture = new PIXI.Texture({
            source,
            label: resourceUrl,
          });
          this._loadedTextures.set(resource, loadedTexture);
          // TODO What if 2 assets share the same file with different settings?
          applyTextureSettings(loadedTexture, resource);
        }
      } catch (error) {
        logFileLoadingError(resource.file, error as Error);
        throw error;
      }
    }

    /**
     * Return a texture containing a circle filled with white.
     * @param radius The circle radius
     * @param pixiRenderer The renderer used to generate the texture
     */
    getOrCreateDiskTexture(
      radius: float,
      pixiRenderer: PIXI.Renderer
    ): PIXI.Texture {
      let particleTexture = this._diskTextures.get(radius);
      if (!particleTexture) {
        const graphics = new PIXI.Graphics();
        graphics.circle(0, 0, radius);
        graphics.fill({ color: gdjs.rgbToHexNumber(255, 255, 255), alpha: 1 });
        particleTexture = pixiRenderer.generateTexture(graphics);
        graphics.destroy();

        this._diskTextures.set(radius, particleTexture);
      }
      return particleTexture;
    }

    /**
     * Return a texture filled with white.
     * @param width The texture width
     * @param height The texture height
     * @param pixiRenderer The renderer used to generate the texture
     */
    getOrCreateRectangleTexture(
      width: float,
      height: float,
      pixiRenderer: PIXI.Renderer
    ): PIXI.Texture {
      const key = `${width}_${height}`;
      let particleTexture = this._rectangleTextures.get(key);
      if (!particleTexture) {
        const graphics = new PIXI.Graphics();
        graphics.rect(0, 0, width, height);
        graphics.fill({ color: gdjs.rgbToHexNumber(255, 255, 255), alpha: 1 });
        particleTexture = pixiRenderer.generateTexture(graphics);
        graphics.destroy();

        this._rectangleTextures.set(key, particleTexture);
      }
      return particleTexture;
    }

    /**
     * Return a texture rescaled according to given dimensions.
     * @param width The texture width
     * @param height The texture height
     * @param pixiRenderer The renderer used to generate the texture
     */
    getOrCreateScaledTexture(
      imageResourceName: string,
      width: float,
      height: float,
      pixiRenderer: PIXI.Renderer
    ): PIXI.Texture {
      const key = `${imageResourceName}_${width}_${height}`;
      let particleTexture = this._scaledTextures.get(key);
      if (!particleTexture) {
        // Wrap the sprite in a container so PixiJS v8 `generateTexture` honors
        // the child sprite's scaled transform rather than its unscaled local bounds.
        const container = new PIXI.Container();
        const sprite = new PIXI.Sprite(this.getPIXITexture(imageResourceName));
        sprite.width = width;
        sprite.height = height;
        container.addChild(sprite);
        particleTexture = pixiRenderer.generateTexture(container);
        container.destroy({ children: true });

        this._scaledTextures.set(key, particleTexture);
      }
      return particleTexture;
    }

    /**
     * To be called when the game is disposed.
     * Clear caches of loaded textures and materials.
     */
    dispose(): void {
      for (const texture of this._loadedTextures.getValues()) {
        if (texture && texture !== this._invalidTexture && !texture.destroyed) {
          texture.destroy(true);
        }
      }
      this._loadedTextures.clear();

      for (const tex of this._loadedRepeating3DTextures.values()) {
        if (!tex.destroyed) {
          tex.destroy(true);
        }
      }
      this._loadedRepeating3DTextures.clear();
      for (const cubeTexture of this._loadedCubeTextures.values()) {
        if (!cubeTexture.destroyed) {
          cubeTexture.destroy(true);
        }
      }
      this._loadedCubeTextures.clear();
      this._loadedCubeTextureKeysByResourceName.clear();

      this._loaded3DMaterials.disposeAll();

      for (const pixiTexture of this._diskTextures.values()) {
        if (pixiTexture.destroyed) {
          continue;
        }

        pixiTexture.destroy(true);
      }
      this._diskTextures.clear();

      for (const pixiTexture of this._rectangleTextures.values()) {
        if (pixiTexture.destroyed) {
          continue;
        }

        pixiTexture.destroy(true);
      }
      this._rectangleTextures.clear();

      for (const pixiTexture of this._scaledTextures.values()) {
        if (pixiTexture.destroyed) {
          continue;
        }

        pixiTexture.destroy(true);
      }
      this._scaledTextures.clear();
    }

    unloadResource(resourceData: ResourceData): void {
      const resourceName = resourceData.name;
      const texture = this._loadedTextures.getFromName(resourceName);
      if (texture) {
        const hasNoRemainingAliases = this._loadedTextures.delete(resourceData);
        if (
          hasNoRemainingAliases &&
          texture !== this._invalidTexture &&
          !texture.destroyed
        ) {
          texture.destroy(true);
        }
      }

      const repeatTex = this._loadedRepeating3DTextures.get(resourceName);
      if (repeatTex) {
        if (!repeatTex.destroyed) {
          repeatTex.destroy(true);
        }
        this._loadedRepeating3DTextures.delete(resourceName);
      }

      this._loaded3DMaterials.dispose(resourceName);

      const cubeTextureKeys =
        this._loadedCubeTextureKeysByResourceName.getValuesFor(resourceName);
      if (cubeTextureKeys) {
        for (const cubeTextureKey of [...cubeTextureKeys]) {
          const cubeTexture = this._loadedCubeTextures.get(cubeTextureKey);
          if (cubeTexture) {
            if (!cubeTexture.destroyed) {
              cubeTexture.destroy(true);
            }
            this._loadedCubeTextures.delete(cubeTextureKey);
          }
          this._loadedCubeTextureKeysByResourceName.removeValueFromAll(
            cubeTextureKey
          );
        }
      }
    }
  }

  class ArrayMap<K, V> {
    map = new Map<K, Array<V>>();

    getValuesFor(key: K): Array<V> | undefined {
      return this.map.get(key);
    }

    add(key: K, value: V): void {
      let values = this.map.get(key);
      if (!values) {
        values = [];
        this.map.set(key, values);
      }
      if (!values.includes(value)) {
        values.push(value);
      }
    }

    removeValueFromAll(value: V): void {
      for (const [key, values] of this.map.entries()) {
        const index = values.indexOf(value);
        if (index !== -1) {
          values.splice(index, 1);
          if (values.length === 0) {
            this.map.delete(key);
          }
        }
      }
    }

    delete(key: K): void {
      this.map.delete(key);
    }

    deleteValuesFor(key: K): void {
      this.delete(key);
    }

    clear(): void {
      this.map.clear();
    }
  }

  class Material3DCache {
    private _flaggedMaterials = new Map<string, PIXI3D.BaseMaterial3D>();
    private _materialFlaggedKeys = new ArrayMap<string, string>();

    get(
      resourceName: string,
      {
        useTransparentTexture,
        forceBasicMaterial,
        vertexColors,
        repeat,
      }: {
        useTransparentTexture: boolean;
        forceBasicMaterial: boolean;
        vertexColors: boolean;
        repeat: boolean;
      }
    ): PIXI3D.BaseMaterial3D | null {
      const flaggedKey = `${resourceName}|${useTransparentTexture ? 1 : 0}|${
        forceBasicMaterial ? 1 : 0
      }|${vertexColors ? 1 : 0}|${repeat ? 1 : 0}`;
      return this._flaggedMaterials.get(flaggedKey) || null;
    }

    set(
      resourceName: string,
      {
        useTransparentTexture,
        forceBasicMaterial,
        vertexColors,
        repeat,
      }: {
        useTransparentTexture: boolean;
        forceBasicMaterial: boolean;
        vertexColors: boolean;
        repeat: boolean;
      },
      material: PIXI3D.BaseMaterial3D
    ): void {
      const cacheKey = `${resourceName}|${useTransparentTexture ? 1 : 0}|${
        forceBasicMaterial ? 1 : 0
      }|${vertexColors ? 1 : 0}|${repeat ? 1 : 0}`;
      this._flaggedMaterials.set(cacheKey, material);
      this._materialFlaggedKeys.add(resourceName, cacheKey);
    }

    dispose(resourceName: string): void {
      const flaggedKeys = this._materialFlaggedKeys.getValuesFor(resourceName);
      if (flaggedKeys) {
        for (const flaggedKey of flaggedKeys) {
          const material = this._flaggedMaterials.get(flaggedKey);
          if (material) {
            material.destroy();
          }
          this._flaggedMaterials.delete(flaggedKey);
        }
      }
      this._materialFlaggedKeys.deleteValuesFor(resourceName);
    }

    disposeAll(): void {
      for (const material of this._flaggedMaterials.values()) {
        material.destroy();
      }
      this._flaggedMaterials.clear();
      this._materialFlaggedKeys.clear();
    }
  }

  //Register the class to let the engine use it.
  /** @category Resources > Images/Textures */
  export const ImageManager = gdjs.PixiImageManager;
  /** @category Resources > Images/Textures */
  export type ImageManager = gdjs.PixiImageManager;
}
