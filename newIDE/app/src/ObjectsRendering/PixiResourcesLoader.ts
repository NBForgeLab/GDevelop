import slugs from 'slugs';
import axios from 'axios';
import * as PIXI from 'pixi.js';
import * as PIXI3D from '@pixi/3d';
import { Spine, TextureAtlas } from '@esotericsoftware/spine-pixi-v8';
import ResourcesLoader from '../ResourcesLoader';
import { loadFontFace } from '../Utils/FontFaceLoader';
import { checkIfCredentialsRequired } from '../Utils/CrossOrigin';
import { dracoDecoderPath } from '../Utils/DracoDecoder';
import { type ResourceKind } from '../ResourcesList/ResourceSource';
const gd: libGDevelop = global.gd;

type SpineTextureAtlasOrLoadingError = {
  textureAtlas: TextureAtlas | null | undefined;
  atlasAlias: string | null | undefined;
  loadingError: Error | null | undefined;
  loadingErrorReason:
    | null
    | 'invalid-atlas-resource'
    | 'missing-texture-resources'
    | 'atlas-resource-loading-error';
};

/**
 * Aliases registered into `PIXI.Assets`. Pass them to `Spine.from(...)` to
 * instantiate a Spine container.
 */
export type SpineAliases = {
  skeletonAlias: string;
  atlasAlias: string;
};

export type SpineDataOrLoadingError = {
  aliases: SpineAliases | null | undefined;
  loadingError: Error | null | undefined;
  loadingErrorReason:
    | null
    | 'invalid-spine-resource'
    | 'missing-texture-atlas-name' // Atlas loading error reasons:
    | 'spine-resource-loading-error'
    | 'invalid-atlas-resource'
    | 'missing-texture-resources'
    | 'atlas-resource-loading-error';
};

type ResourcePromise<T> = {
  [resourceName: string]: Promise<T>;
};

export type Loaded3DModel = PIXI3D.Scene3DSource;

const GLB_MAGIC = 0x46546c67;

const isGlbBuffer = (data: ArrayBuffer): boolean => {
  if (data.byteLength < 12) return false;
  return new DataView(data).getUint32(0, true) === GLB_MAGIC;
};

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

const removeMetalnessFromSource = (source: PIXI3D.Scene3DSource) => {
  for (const material of source.materials) {
    if (material instanceof PIXI3D.Material3D) {
      material.metallic = 0;
    }
  }
};

/**
 * Release the GPU memory of a 3D model and its textures.
 */
const dispose3DModel = (model: Loaded3DModel) => {
  if (model.destroyed) return;
  for (const material of model.materials) {
    material?.destroy();
  }
  if (model._imageUrls.length > 0) {
    PIXI.Assets.unload(model._imageUrls).catch(() => {});
  }
  model.destroy();
};

let loadedBitmapFonts: Record<string, { data: unknown }> = {};
let loadedFontFamilies: Record<string, string> = {};

type LoadedTexture = {
  pixiTexture: PIXI.Texture;
  // The URL the texture was loaded from. Left undefined when it's not meaningful
  // for change detection (the invalid placeholder texture, video textures…).
  // When set, it's used to detect whether a resource actually changed and skip
  // reload when we can.
  loadedFromUrl?: string;
};

// The PIXI textures loaded (or loading) for image/video resources, by name.
const loadedOrLoadingPixiTextures = (() => {
  let entriesByResourceName: {
    [resourceName: string]: LoadedTexture;
  } = {};
  return {
    clear() {
      entriesByResourceName = {};
    },
    getAllEntries(): Array<LoadedTexture> {
      return Object.keys(entriesByResourceName).map(
        (resourceName) => entriesByResourceName[resourceName]
      );
    },
    get(resourceName: string): LoadedTexture | undefined {
      return entriesByResourceName[resourceName];
    },
    getPixiTexture(resourceName: string): PIXI.Texture | undefined {
      const entry = entriesByResourceName[resourceName];
      return entry ? entry.pixiTexture : undefined;
    },
    // Store a texture, optionally with the URL it was loaded from. Omit
    // `loadedFromUrl` for textures whose changes must never be detected from the
    // URL (the invalid placeholder, video textures…), so they're always reloaded.
    set({
      resourceName,
      pixiTexture,
      loadedFromUrl,
    }: {
      resourceName: string;
      pixiTexture: PIXI.Texture;
      loadedFromUrl?: string;
    }) {
      entriesByResourceName[resourceName] = { pixiTexture, loadedFromUrl };
    },
    delete(resourceName: string) {
      delete entriesByResourceName[resourceName];
    },
    // Names of resources (other than `resourceName`) whose texture is the
    // very same object, i.e. that point to the same loaded file/URL.
    getResourceNamesSharingPixiTexture(
      resourceName: string,
      pixiTexture: PIXI.Texture
    ): Array<string> {
      return Object.keys(entriesByResourceName).filter(
        (otherName) =>
          otherName !== resourceName &&
          entriesByResourceName[otherName].pixiTexture === pixiTexture
      );
    },
  };
})();

const clearSpineSkeletonDataCache = (prefix?: string): void => {
  const pixiCacheInternal = PIXI.Cache as unknown as {
    _cache?: Map<string, unknown>;
  };
  if (!(pixiCacheInternal._cache instanceof Map)) return;
  for (const [cacheKey, value] of Array.from(
    pixiCacheInternal._cache.entries()
  )) {
    const isSpineSkeleton =
      value &&
      typeof value === 'object' &&
      'bones' in value &&
      'slots' in value;
    if (prefix ? cacheKey.startsWith(prefix) : isSpineSkeleton) {
      PIXI.Cache.remove(cacheKey);
    }
  }
};

const pendingLoadingTextures = new WeakMap<PIXI.Texture, Promise<void>>();

export const isPixiTextureValid = (
  texture: PIXI.Texture | null | undefined
): boolean =>
  !!(
    texture &&
    !pendingLoadingTextures.has(texture) &&
    texture.source &&
    texture.source !== PIXI.Texture.EMPTY.source &&
    (texture.source.resource || texture.source.uploadMethodId !== 'unknown') &&
    !texture.source.destroyed &&
    texture.source.width > 0 &&
    texture.source.height > 0
  );

export const createPixiTextureFromUrl = (
  url: string,
  options?: {
    scaleMode?: 'linear' | 'nearest';
    crossOrigin?: string | null;
    onError?: (error: unknown) => void;
  }
): PIXI.Texture => {
  const texture = new PIXI.Texture();
  if (typeof Image === 'undefined') {
    return texture;
  }
  const image = new Image();
  if (options?.crossOrigin) {
    image.crossOrigin = options.crossOrigin;
  }
  const loadingPromise = new Promise<void>((resolve) => {
    image.onload = () => {
      pendingLoadingTextures.delete(texture);
      if (texture.destroyed) {
        resolve();
        return;
      }
      const source = new PIXI.ImageSource({
        resource: image,
        alphaMode: 'premultiply-alpha-on-upload',
        scaleMode: options?.scaleMode || 'linear',
      });
      texture.source = source;
      texture.update();
      resolve();
    };
    image.onerror = (event) => {
      pendingLoadingTextures.delete(texture);
      options?.onError?.(event);
      resolve();
    };
  });
  pendingLoadingTextures.set(texture, loadingPromise);
  image.src = url;
  return texture;
};

const createVideoTextureFromUrl = (
  url: string,
  crossOrigin: string,
  onError: (error: unknown) => void
): PIXI.Texture => {
  const videoElement = document.createElement('video');
  videoElement.crossOrigin = crossOrigin;
  videoElement.preload = 'auto';
  videoElement.playsInline = true;
  videoElement.src = url;
  const videoSource = new PIXI.VideoSource({
    resource: videoElement,
    autoPlay: false,
    autoLoad: true,
    scaleMode: 'linear',
  });
  const videoTexture = new PIXI.Texture({ source: videoSource });
  videoSource.load().catch(onError);
  return videoTexture;
};

const invalidTexture = createPixiTextureFromUrl('res/invalid_texture.png');
const loadingTexture = createPixiTextureFromUrl(
  'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAgAAAAIAQMAAAD+wSzIAAAAA1BMVEXX19f5cgrAAAAAAXRSTlMz/za5cAAAAApJREFUCNdjQAMAABAAAbSqgB8AAAAASUVORK5CYII='
);
let loadedOrLoading3DTextures: ResourcePromise<PIXI.Texture> = {};
let loadedOrLoading3DMaterials: ResourcePromise<PIXI3D.BaseMaterial3D> = {};
let loadedOrLoading3DModelPromises: ResourcePromise<Loaded3DModel> = {};
let spineAtlasPromises: ResourcePromise<SpineTextureAtlasOrLoadingError> = {};
let spineDataPromises: ResourcePromise<SpineDataOrLoadingError> = {};

/** Promise to serialize reloads of resources, to avoid race conditions. */
let ongoingResourceReloads: Promise<void> | null = null;

/**
 * Ensure only one reload of a resource is being done at a time.
 * Avoid race conditions when multiple SceneEditors are open.
 */
let pendingResourceReloadPromises: {
  [resourceName: string]: Promise<void>;
} = {};

/**
 * Pending cleanup timers for the dedup entries above. We hold each entry for a
 * short window after a reload completes so that other editors which call
 * `reloadResource` shortly after still dedup against the resolved promise
 * instead of starting a fresh `_doReloadResource` that would re-destroy the
 * just-loaded texture (and crash any tab still rendering it).
 */
const pendingResourceReloadCleanupTimers: {
  [resourceName: string]: ReturnType<typeof setTimeout>;
} = {};
const RESOURCE_RELOAD_DEDUP_COOLDOWN_MS = 500;

const createInvalidModel = (): Loaded3DModel => {
  /**
   * The invalid model is a box with magenta (#ff00ff) faces, to be
   * easily spotted if rendered on screen.
   */
  const source = new PIXI3D.Scene3DSource({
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
  source.geometries.push([
    new PIXI3D.CubeGeometry({ width: 1, height: 1, depth: 1 }),
  ]);
  source.materials.push(
    new PIXI3D.FlatMaterial({
      baseColor: '#ff00ff',
      doubleSided: true,
    })
  );
  return source;
};
const invalidModel: Loaded3DModel = createInvalidModel();

let dracoPathConfigured = false;
const ensureDracoDecoderConfigured = () => {
  if (dracoPathConfigured) return;
  dracoPathConfigured = true;
  const resolveUrl = (relativePath: string) =>
    typeof window !== 'undefined' && window.location
      ? new URL(relativePath, window.location.href).href
      : relativePath;
  PIXI3D.setDracoDecoderPath({
    jsUrl: resolveUrl(`${dracoDecoderPath}draco_wasm_wrapper.js`),
    wasmUrl: resolveUrl(`${dracoDecoderPath}draco_decoder.wasm`),
  });
};

const load3DModel = async (
  project: gdProject,
  resourceName: string
): Promise<Loaded3DModel> => {
  if (
    resourceName.length === 0 ||
    !project.getResourcesManager().hasResource(resourceName)
  )
    return invalidModel;

  const resource = project.getResourcesManager().getResource(resourceName);
  if (resource.getKind() !== 'model3D') return invalidModel;

  const url = ResourcesLoader.getResourceFullUrl(project, resourceName, {
    isResourceForPixi: true,
  });

  ensureDracoDecoderConfigured();

  const response = await fetch(url, {
    credentials: checkIfCredentialsRequired(url) ? 'include' : 'same-origin',
  });
  if (!response.ok) {
    throw new Error(
      `Failed to load 3D model "${resourceName}" (${response.status}).`
    );
  }
  const data = await response.arrayBuffer();
  const basePath = url.substring(0, url.lastIndexOf('/') + 1);

  let json: Parameters<typeof PIXI3D.parseGltf>[0];
  let buffers: ArrayBuffer[] = [];
  if (isGlbBuffer(data)) {
    const parsedGlb = PIXI3D.glbToGltf(data);
    json = parsedGlb.json;
    buffers = parsedGlb.buffers;
  } else {
    json = JSON.parse(new TextDecoder().decode(data)) as Parameters<
      typeof PIXI3D.parseGltf
    >[0];
    if (Array.isArray(json.buffers)) {
      buffers = await Promise.all(
        json.buffers.map(async (buf) => {
          if (!buf.uri) return new ArrayBuffer(0);
          const resolved = buf.uri.startsWith('data:')
            ? buf.uri
            : basePath + buf.uri;
          const resp = await fetch(resolved, {
            credentials: checkIfCredentialsRequired(resolved)
              ? 'include'
              : 'same-origin',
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
  removeMetalnessFromSource(source);
  return source;
};

const determineCrossOrigin = (url: string) => {
  // Any resource stored on the GDevelop Cloud buckets needs the "credentials" of the user,
  // i.e: its gdevelop.io cookie, to be passed.
  if (checkIfCredentialsRequired(url)) return 'use-credentials';

  // For other resources, use "anonymous" as done by default by PixiJS. Note that using `false`
  // to not having `crossorigin` at all would NOT work because the browser would taint the
  // loaded resource so that it can't be read/used in a canvas (it's only working for display `<img>` on screen).
  return 'anonymous';
};

const getPixiScaleMode = (
  imageResource: gdImageResource
): 'linear' | 'nearest' => (imageResource.isSmooth() ? 'linear' : 'nearest');

const applyPixiTextureSettings = (
  resource: gdResource,
  texture: PIXI.Texture
) => {
  if (resource.getKind() !== 'image') return;

  texture.source.scaleMode = getPixiScaleMode(gd.asImageResource(resource));
};

const get3DTextureSettingsScaleMode = (
  resource: gdResource
): 'linear' | 'nearest' => {
  if (resource.getKind() !== 'image') return 'linear';
  return getPixiScaleMode(gd.asImageResource(resource));
};

export const readEmbeddedResourcesMapping = (
  resource: gdResource
): Record<string, unknown> | null => {
  const metadataString = resource.getMetadata();
  try {
    const metadata: unknown = JSON.parse(metadataString);
    if (!isRecord(metadata)) {
      return null;
    }
    const embeddedResourcesMapping = metadata.embeddedResourcesMapping;
    if (!isRecord(embeddedResourcesMapping)) {
      return null;
    }

    return embeddedResourcesMapping;
  } catch {
    return null;
  }
};

const getEmbedderResources = (
  project: gdProject,
  embeddedResourceName: string,
  embedderResourceKind: ResourceKind
): Array<gdResource> => {
  const resourcesManager = project.getResourcesManager();
  const embedderResources: Array<gdResource> = [];

  for (const resourceName of resourcesManager
    .getAllResourceNames()
    .toJSArray()) {
    if (embeddedResourceName === resourceName) {
      continue;
    }

    const possibleEmbedderResource = resourcesManager.getResource(resourceName);
    if (possibleEmbedderResource.getKind() !== embedderResourceKind) {
      continue;
    }

    const embeddedResourcesMapping = readEmbeddedResourcesMapping(
      possibleEmbedderResource
    );
    if (!embeddedResourcesMapping) {
      continue;
    }

    const mappedResources = Object.values(embeddedResourcesMapping);
    if (mappedResources.includes(embeddedResourceName)) {
      embedderResources.push(possibleEmbedderResource);
    }
  }

  return embedderResources;
};

/**
 * Expose functions to load PIXI textures or fonts, given the names of
 * resources and a gd.Project.
 *
 * This internally uses ResourcesLoader to get the URL of the resources.
 */
export default class PixiResourcesLoader {
  /**
   * Forget and unload everything that was loaded (typically, when a project is closed).
   *
   * Just dropping the references is not enough: PIXI.Assets (and PIXI.utils caches)
   * keep the textures, and so their decoded images, alive - which would accumulate
   * the textures of every project opened during the session.
   */
  static async burstCache(): Promise<void> {
    const pixiTextureEntries = loadedOrLoadingPixiTextures.getAllEntries();
    const texture3DPromises = Object.keys(loadedOrLoading3DTextures).map(
      (key) => loadedOrLoading3DTextures[key]
    );
    const material3DPromises = Object.keys(loadedOrLoading3DMaterials).map(
      (key) => loadedOrLoading3DMaterials[key]
    );
    const model3DPromises = Object.keys(loadedOrLoading3DModelPromises).map(
      (key) => loadedOrLoading3DModelPromises[key]
    );
    const spineAliases = [
      ...Object.keys(spineAtlasPromises),
      ...Object.keys(spineDataPromises),
    ];

    loadedBitmapFonts = {};
    loadedFontFamilies = {};
    loadedOrLoadingPixiTextures.clear();
    loadedOrLoading3DTextures = {};
    loadedOrLoading3DMaterials = {};
    loadedOrLoading3DModelPromises = {};
    spineAtlasPromises = {};
    spineDataPromises = {};
    ongoingResourceReloads = null;
    pendingResourceReloadPromises = {};

    const logUnloadError = (error: Error) => {
      console.warn('Error while unloading a resource (ignored):', error);
    };

    // Several resources can share the same texture (same file): unload it once.
    const unloadedPixiTextures = new Set<PIXI.Texture>();
    const pixiTextureUnloadPromises = pixiTextureEntries.map(
      async ({ pixiTexture, loadedFromUrl }) => {
        if (
          !pixiTexture ||
          pixiTexture === invalidTexture ||
          pixiTexture === loadingTexture ||
          unloadedPixiTextures.has(pixiTexture)
        )
          return;
        unloadedPixiTextures.add(pixiTexture);

        if (
          loadedFromUrl &&
          PIXI.Assets.cache.has(loadedFromUrl) &&
          PIXI.Assets.cache.get(loadedFromUrl) === pixiTexture
        ) {
          // Loaded with PIXI.Assets.load: let it remove it from its cache.
          await PIXI.Assets.unload(loadedFromUrl);
        } else if (!pixiTexture.destroyed) {
          // Created with PIXI.Texture.from (videos, textures loaded synchronously):
          // destroying the base texture removes it from PIXI.utils caches.
          pixiTexture.destroy(true);
        }
      }
    );

    // 3D textures, materials and models are only cached here (already
    // emptied above): release them when they are loaded, without waiting for
    // it, as some of them may never finish loading (e.g. a failed image).
    texture3DPromises.forEach((promise) =>
      promise.then((texture3D) => {
        if (!texture3D.destroyed) texture3D.destroy(true);
      }, logUnloadError)
    );
    material3DPromises.forEach((promise) =>
      promise.then((material) => material.destroy(), logUnloadError)
    );
    model3DPromises.forEach((promise) =>
      promise.then((model) => {
        if (model !== invalidModel) dispose3DModel(model);
      }, logUnloadError)
    );

    // Wait for PIXI.Assets to forget the unloaded files, so that a file used
    // by the next project (e.g. from the asset store) is loaded again instead
    // of reusing a texture being destroyed.
    await Promise.all([
      ...pixiTextureUnloadPromises.map((promise) =>
        promise.catch(logUnloadError)
      ),
      ...spineAliases.map((alias) =>
        PIXI.Assets.unload(alias).catch(logUnloadError)
      ),
    ]);

    if (spineAliases.length > 0) {
      clearSpineSkeletonDataCache();
      // See _doReloadResource: PIXI.Assets.resolver keeps data passed to `PIXI.Assets.add`.
      PIXI.Assets.resolver.prefer();
    }
  }

  static async _reloadEmbedderResources(
    project: gdProject,
    embeddedResourceName: string,
    embedderResourceKind: ResourceKind
  ) {
    const embeddedResources = getEmbedderResources(
      project,
      embeddedResourceName,
      embedderResourceKind
    );

    if (embeddedResources.length === 0) {
      return;
    }

    console.log(
      `Reloading resources embedding ${embeddedResourceName}: ${embeddedResources
        .map((embeddedResource) => embeddedResource.getName())
        .join(', ')}`
    );
    await Promise.all(
      embeddedResources.map(async (embeddedResource) => {
        const result = await this._doReloadResource(
          project,
          embeddedResource.getName()
        );
        return result;
      })
    );
    console.log(
      `Finished reloading resources embedding ${embeddedResourceName}.`
    );
  }

  static async _doReloadResource(project: gdProject, resourceName: string) {
    const loadedEntry = loadedOrLoadingPixiTextures.get(resourceName);
    const loadedTexture = loadedEntry ? loadedEntry.pixiTexture : undefined;

    // Optimization: if this is an image resource whose resolved URL did not
    // change since it was loaded, its content is identical and there's no need
    // to unload and re-fetch it (which is expensive and visually disruptive).
    // This makes reloading "every resource of an edited object" cheap when only
    // a few of them actually changed: editing one animation no longer re-fetches
    // every other animation's frames.
    //
    // It's only safe to skip when we are *certain* the content is unchanged:
    // - cloud projects: any change yields a new immutable URL;
    // - local files: the URL carries a cache-busting token that only changes
    //   when `burstUrlsCacheForResources`/`burstAllUrlsCache` was called (which
    //   every "resource content changed" code path does).
    // In any other case (texture not loaded yet, invalid/loading texture, no
    // recorded URL, or a non-image resource), we fall back to a full reload.
    //
    // A change of settings (like the smoothing) also does a full reload: the
    // texture is replaced instead of having its parameters changed, as the
    // parameters of a texture already on the GPU are not always taken into
    // account by the scene editor.
    const resourcesManager = project.getResourcesManager();
    if (
      loadedEntry &&
      loadedEntry.loadedFromUrl !== undefined &&
      loadedEntry.pixiTexture !== invalidTexture &&
      loadedEntry.pixiTexture !== loadingTexture &&
      loadedEntry.pixiTexture.source &&
      !loadedEntry.pixiTexture.source.destroyed &&
      resourcesManager.hasResource(resourceName) &&
      resourcesManager.getResource(resourceName).getKind() === 'image'
    ) {
      const currentUrl = ResourcesLoader.getResourceFullUrl(
        project,
        resourceName,
        { isResourceForPixi: true }
      );
      const imageResource = gd.asImageResource(
        resourcesManager.getResource(resourceName)
      );
      if (
        currentUrl === loadedEntry.loadedFromUrl &&
        loadedEntry.pixiTexture.source.scaleMode ===
          getPixiScaleMode(imageResource)
      ) {
        console.info(
          `Resource "${resourceName}" file/URL and settings are unchanged: keeping the already loaded texture (no reload needed).`
        );
        return;
      }
    }

    if (loadedTexture) {
      // Remove the cached texture (and its URL) BEFORE awaiting the unload.
      // PIXI.Assets.unload destroys the BaseTexture synchronously, which sets
      // baseTexture to null on the texture. If getPIXITexture is called before
      // the cache entry is removed, it would return the destroyed texture.
      loadedOrLoadingPixiTextures.delete(resourceName);

      // Check if another resource still references the same texture object
      // (happens when multiple resources point to the same file/URL).
      // If so, skip PIXI.Assets.unload to avoid destroying the shared
      // BaseTexture — the other resource's entry still needs it.
      const otherResourcesWithSameLoadedTexture =
        loadedOrLoadingPixiTextures.getResourceNamesSharingPixiTexture(
          resourceName,
          loadedTexture
        );

      if (otherResourcesWithSameLoadedTexture.length > 0) {
        console.info(
          `Texture for resource "${resourceName}", which being reloaded, is still referenced by other resources: ${otherResourcesWithSameLoadedTexture.join(
            ', '
          )}. Skipping unload for it.`
        );
        return;
      } else {
        // Texture should be unloaded.
        if (
          loadedTexture !== invalidTexture &&
          loadedTexture !== loadingTexture
        ) {
          console.info(
            `Unloading texture cache for resource "${resourceName}".`
          );
          if (
            loadedEntry?.loadedFromUrl &&
            PIXI.Assets.cache.has(loadedEntry.loadedFromUrl) &&
            PIXI.Assets.cache.get(loadedEntry.loadedFromUrl) === loadedTexture
          ) {
            await PIXI.Assets.unload(loadedEntry.loadedFromUrl);
          } else if (!loadedTexture.destroyed) {
            loadedTexture.destroy(true);
          }
        } else {
          console.info(
            `Texture for resource "${resourceName}" was invalid (nothing to unload).`
          );
        }
      }

      // Also reload any resource embedding this resource:
      await this._reloadEmbedderResources(project, resourceName, 'atlas');
    }

    await PixiResourcesLoader.loadTextures(project, [resourceName]);

    if (
      Object.prototype.hasOwnProperty.call(
        loadedOrLoading3DModelPromises,
        resourceName
      )
    ) {
      delete loadedOrLoading3DModelPromises[resourceName];
    }
    if (loadedFontFamilies[resourceName]) {
      delete loadedFontFamilies[resourceName];
    }
    if (loadedBitmapFonts[resourceName]) {
      delete loadedBitmapFonts[resourceName];
    }
    if (
      Object.prototype.hasOwnProperty.call(
        loadedOrLoading3DTextures,
        resourceName
      )
    ) {
      const texture3D = await loadedOrLoading3DTextures[resourceName];
      if (!texture3D.destroyed) texture3D.destroy(true);
      delete loadedOrLoading3DTextures[resourceName];
    }
    if (
      Object.prototype.hasOwnProperty.call(spineAtlasPromises, resourceName)
    ) {
      // TODO: only unload if no other resources pointing to the same Spine Atlas?
      await PIXI.Assets.unload(resourceName).catch(() => {});
      delete spineAtlasPromises[resourceName];

      // Also reload any resource embedding this resource:
      await this._reloadEmbedderResources(project, resourceName, 'spine');
    }
    if (Object.prototype.hasOwnProperty.call(spineDataPromises, resourceName)) {
      // Drop SkeletonData entries cached by Spine.from for this skeleton alias,
      // so that next instantiation re-parses with the (possibly updated) atlas.
      const cachePrefix = `${resourceName}-`;
      clearSpineSkeletonDataCache(cachePrefix);

      await PIXI.Assets.unload(resourceName);
      delete spineDataPromises[resourceName];

      // This line allows us to avoid issue https://github.com/pixijs/pixijs/issues/10069.
      // PIXI.Assets.resolver caches data that was passed to `PIXI.Assets.add`, even if resource was unloaded.
      // So every time we unload spine resources, we need to call it to clean the resolver cache
      // and pick up fresh data next time we call `getSpineData`.
      PIXI.Assets.resolver.prefer();
    }

    const matchingMaterialCacheKeys = Object.keys(
      loadedOrLoading3DMaterials
    ).filter((key) => key.startsWith(resourceName));
    if (matchingMaterialCacheKeys.length > 0) {
      await Promise.all(
        matchingMaterialCacheKeys.map(async (key) => {
          const material = await loadedOrLoading3DMaterials[key];
          material.destroy();
          delete loadedOrLoading3DMaterials[key];
        })
      );
    }
  }

  static async reloadResource(project: gdProject, resourceName: string) {
    // If a reload for this specific resource is already pending (still
    // running, or recently completed within the cooldown window), wait for
    // it instead of queuing a duplicate. This prevents a race condition when
    // multiple SceneEditors are open: both get notified of a resource change
    // and both call reloadResource. Without deduplication, the second reload
    // would unload the texture that was just freshly loaded by the first,
    // destroying textures that active renderers are already using.
    if (
      Object.prototype.hasOwnProperty.call(
        pendingResourceReloadPromises,
        resourceName
      )
    ) {
      await pendingResourceReloadPromises[resourceName];
      return;
    }

    const currentReload = (ongoingResourceReloads || Promise.resolve()).then(
      () => {
        console.log(`Starting reload of resource "${resourceName}".`);
        return this._doReloadResource(project, resourceName);
      }
    );
    ongoingResourceReloads = currentReload;
    pendingResourceReloadPromises[resourceName] = currentReload;
    try {
      await currentReload;
    } finally {
      console.log(`Finished reload of resource "${resourceName}".`);
      // Keep the dedup entry alive for a short cooldown so other editors
      // calling reloadResource right after completion still dedup against
      // the resolved promise. The timer is cancelled if a fresh reload is
      // requested in the meantime.
      if (
        Object.prototype.hasOwnProperty.call(
          pendingResourceReloadCleanupTimers,
          resourceName
        )
      ) {
        clearTimeout(pendingResourceReloadCleanupTimers[resourceName]);
      }
      pendingResourceReloadCleanupTimers[resourceName] = setTimeout(() => {
        if (pendingResourceReloadPromises[resourceName] === currentReload) {
          delete pendingResourceReloadPromises[resourceName];
        }
        delete pendingResourceReloadCleanupTimers[resourceName];
      }, RESOURCE_RELOAD_DEDUP_COOLDOWN_MS);
      if (ongoingResourceReloads === currentReload) {
        ongoingResourceReloads = null;
        console.log(`No more reload are queued.`);
      }
    }
  }
  /**
   * (Re)load the PIXI texture represented by the given resources.
   */
  static async loadTextures(
    project: gdProject,
    resourceNames: Array<string>
  ): Promise<void> {
    const resourcesManager = project.getResourcesManager();

    const imageResources = resourceNames
      .map((resourceName) => {
        if (!resourcesManager.hasResource(resourceName)) {
          return null;
        }
        const resource = resourcesManager.getResource(resourceName);
        if (resource.getKind() !== 'image') {
          return null;
        }
        return resource;
      })
      .filter((resource): resource is gdResource => Boolean(resource));
    const videoResources = resourceNames
      .map((resourceName) => {
        if (!resourcesManager.hasResource(resourceName)) {
          return null;
        }
        const resource = resourcesManager.getResource(resourceName);
        if (resource.getKind() !== 'video') {
          return null;
        }
        return resource;
      })
      .filter((resource): resource is gdResource => Boolean(resource));

    const allResources = [...imageResources, ...videoResources];
    if (allResources.length === 0) {
      return;
    }

    console.log(
      `Loading textures for resources ${allResources
        .map((resource) => resource.getName())
        .join(', ')}...`
    );

    await Promise.all([
      ...imageResources.map(async (resource) => {
        const resourceName = resource.getName();
        try {
          const url = ResourcesLoader.getResourceFullUrl(
            project,
            resourceName,
            {
              isResourceForPixi: true,
            }
          );
          PIXI.Assets.setPreferences({
            preferWorkers: false,
            preferCreateImageBitmap: false,
            crossOrigin: determineCrossOrigin(url),
          });
          const loadedTexture = await PIXI.Assets.load(url);
          if (!loadedTexture) {
            throw new Error(
              `Texture loading for "${url}" returned null/undefined.`
            );
          }

          loadedOrLoadingPixiTextures.set({
            resourceName,
            pixiTexture: loadedTexture,
            loadedFromUrl: url,
          });
          // TODO What if 2 assets share the same file with different settings?
          applyPixiTextureSettings(resource, loadedTexture);
        } catch (error) {
          loadedOrLoadingPixiTextures.set({
            resourceName,
            pixiTexture: invalidTexture,
          });
          console.error(
            `Unable to load file ${resource.getFile()} for image resource ${resourceName}:`,
            error ? error : '(unknown error)'
          );
        }
      }),
      ...videoResources.map(async (resource) => {
        const resourceName = resource.getName();
        try {
          const url = ResourcesLoader.getResourceFullUrl(
            project,
            resourceName,
            {
              isResourceForPixi: true,
            }
          );

          const videoTexture = createVideoTextureFromUrl(
            url,
            determineCrossOrigin(url),
            (error) => {
              console.error(
                `Unable to load video texture from url ${url}:`,
                error
              );
              loadedOrLoadingPixiTextures.set({
                resourceName,
                pixiTexture: invalidTexture,
              });
            }
          );
          loadedOrLoadingPixiTextures.set({
            resourceName,
            pixiTexture: videoTexture,
          });
        } catch (error) {
          console.error(
            `Unable to load file ${resource.getFile()} for video resource ${resourceName}:`,
            error ? error : '(unknown error)'
          );
        }
      }),
    ]);
  }

  /**
   * Return the PIXI texture represented by the given resource.
   * If not loaded, it will load it.
   * @returns The PIXI.Texture to be used. It can be loading, so you
   * should listen to PIXI.Texture `update` event, and refresh your object
   * if this event is triggered.
   */
  static getPIXITexture(
    project: gdProject,
    resourceName: string
  ): PIXI.Texture {
    const existingPixiTexture =
      loadedOrLoadingPixiTextures.getPixiTexture(resourceName);
    if (existingPixiTexture) {
      // Extra safety: If the texture's source was destroyed somehow,
      // evict it from the cache and recreate it below.
      if (!existingPixiTexture.source || existingPixiTexture.source.destroyed) {
        console.warn(
          `Texture for resource "${resourceName}" was requested but destroyed. Evicting it from the cache and recreating it.`
        );
        loadedOrLoadingPixiTextures.delete(resourceName);

        // Then we let the new texture be loaded below.
      } else {
        return existingPixiTexture;
      }
    }

    if (
      resourceName.length === 0 ||
      !project.getResourcesManager().hasResource(resourceName)
    )
      return invalidTexture;

    const resource = project.getResourcesManager().getResource(resourceName);
    if (resource.getKind() !== 'image') return invalidTexture;

    const url = ResourcesLoader.getResourceFullUrl(project, resourceName, {
      isResourceForPixi: true,
    });
    const pixiTexture = createPixiTextureFromUrl(url, {
      crossOrigin: determineCrossOrigin(url),
      scaleMode: getPixiScaleMode(gd.asImageResource(resource)),
      onError: (error) => {
        console.error(`Unable to load texture from url ${url}:`, error);
        loadedOrLoadingPixiTextures.set({
          resourceName,
          pixiTexture: invalidTexture,
        });
      },
    });
    loadedOrLoadingPixiTextures.set({
      resourceName,
      pixiTexture,
      loadedFromUrl: url,
    });

    applyPixiTextureSettings(resource, pixiTexture);

    if (!pixiTexture.source || pixiTexture.source.destroyed) {
      console.error(
        `Texture for resource "${resourceName}" was requested, loaded, but still has no source.`
      );
      return invalidTexture;
    }

    return pixiTexture;
  }

  /**
   * Return the PixiJS texture configured for 3D use (with repeat wrapping)
   * associated to the specified resource name.
   */
  static async get3DTexture(
    project: gdProject,
    resourceName: string
  ): Promise<PIXI.Texture> {
    const loadedOrLoadingPromise = loadedOrLoading3DTextures[resourceName];
    if (loadedOrLoadingPromise) return loadedOrLoadingPromise;

    const loadingPromise = (async (): Promise<PIXI.Texture> => {
      let pixiTexture = PixiResourcesLoader.getPIXITexture(
        project,
        resourceName
      );

      if (!isPixiTextureValid(pixiTexture)) {
        const pending = pendingLoadingTextures.get(pixiTexture);
        if (pending) {
          await pending;
        } else {
          await new Promise<void>((resolve) => {
            pixiTexture.once('update', () => resolve());
          });
        }
        pixiTexture = PixiResourcesLoader.getPIXITexture(project, resourceName);
      }

      const image = pixiTexture.source.resource;
      if (
        !(image instanceof HTMLImageElement) &&
        !(image instanceof HTMLCanvasElement) &&
        !(typeof ImageBitmap !== 'undefined' && image instanceof ImageBitmap)
      ) {
        throw new Error(
          `Can't load texture for resource "${resourceName}" as it's not an image.`
        );
      }

      const resource = project.getResourcesManager().getResource(resourceName);
      const scaleMode = get3DTextureSettingsScaleMode(resource);
      const repeatingSource = new PIXI.ImageSource({
        resource: image,
        addressMode: 'repeat',
        autoGenerateMipmaps: true,
        scaleMode,
        label: `${resourceName}:3d`,
      });
      const texture3D = new PIXI.Texture({
        source: repeatingSource,
        label: `${resourceName}:3d`,
      });

      return texture3D;
    })().catch((error) => {
      if (loadedOrLoading3DTextures[resourceName] === loadingPromise) {
        delete loadedOrLoading3DTextures[resourceName];
      }
      throw error;
    });

    return (loadedOrLoading3DTextures[resourceName] = loadingPromise);
  }

  /**
   * Return the `@pixi/3d` material associated to the specified resource name.
   */
  static async get3DMaterial(
    project: gdProject,
    resourceName: string,
    {
      useTransparentTexture,
      forceBasicMaterial,
    }: {
      useTransparentTexture: boolean;
      forceBasicMaterial: boolean;
    }
  ): Promise<PIXI3D.BaseMaterial3D> {
    const cacheKey = `${resourceName}|transparent:${useTransparentTexture.toString()}|basic:${forceBasicMaterial.toString()}`;
    const loadedOrLoadingPromise = loadedOrLoading3DMaterials[cacheKey];
    if (loadedOrLoadingPromise) return loadedOrLoadingPromise;

    const materialPromise = this.get3DTexture(project, resourceName)
      .then((baseColorTexture) => {
        const alphaMode = useTransparentTexture ? 'blend' : 'opaque';
        const doubleSided = useTransparentTexture;
        return forceBasicMaterial
          ? new PIXI3D.FlatMaterial({
              baseColorTexture,
              alphaMode,
              doubleSided,
              vertexColors: true,
            })
          : new PIXI3D.Material3D({
              baseColorTexture,
              alphaMode,
              doubleSided,
              metallic: 0,
              vertexColors: true,
            });
      })
      .catch((error) => {
        if (loadedOrLoading3DMaterials[cacheKey] === materialPromise) {
          delete loadedOrLoading3DMaterials[cacheKey];
        }
        throw error;
      });

    return (loadedOrLoading3DMaterials[cacheKey] = materialPromise);
  }

  /**
   * Return the `@pixi/3d` model source associated to the specified resource name.
   * @param project The project
   * @param resourceName The name of the resource
   * @returns The requested model source.
   */
  static get3DModel(
    project: gdProject,
    resourceName: string
  ): Promise<Loaded3DModel> {
    const promise = loadedOrLoading3DModelPromises[resourceName];
    if (promise) return promise;

    const loadingPromise = load3DModel(project, resourceName);
    loadedOrLoading3DModelPromises[resourceName] = loadingPromise;
    return loadingPromise;
  }

  /**
   * Pre-load the texture atlas for a Spine asset and register it in PIXI.Assets
   * under the resource name as alias.
   *
   * The texture pages already loaded by ImageManager are forwarded via the
   * `data.images` metadata so the v7 atlas loader does not re-fetch them.
   *
   * @param project The project
   * @param spineTextureAtlasName The name of the atlas texture resource.
   */
  static async _getSpineTextureAtlas(
    project: gdProject,
    spineTextureAtlasName: string
  ): Promise<SpineTextureAtlasOrLoadingError> {
    const promise = spineAtlasPromises[spineTextureAtlasName];
    if (promise) return promise;

    if (!spineTextureAtlasName) {
      return {
        textureAtlas: null,
        atlasAlias: null,
        loadingError: null,
        loadingErrorReason: 'invalid-atlas-resource',
      };
    }

    const resourceManager = project.getResourcesManager();
    if (
      spineTextureAtlasName.length === 0 ||
      !resourceManager.hasResource(spineTextureAtlasName)
    ) {
      return {
        textureAtlas: null,
        atlasAlias: null,
        loadingError: null,
        loadingErrorReason: 'invalid-atlas-resource',
      };
    }

    const resource = resourceManager.getResource(spineTextureAtlasName);
    if (resource.getKind() !== 'atlas') {
      return {
        textureAtlas: null,
        atlasAlias: null,
        loadingError: null,
        loadingErrorReason: 'invalid-atlas-resource',
      };
    }

    const embeddedResourcesMapping = readEmbeddedResourcesMapping(resource);
    const textureAtlasMappingEntries = embeddedResourcesMapping
      ? Object.entries(embeddedResourcesMapping)
      : [];
    if (!textureAtlasMappingEntries.length) {
      return {
        textureAtlas: null,
        atlasAlias: null,
        loadingError: null,
        loadingErrorReason: 'missing-texture-resources',
      };
    }

    // The v8 atlas loader expects TextureSource instances when sharing pages
    // with already-loaded textures; wait for pending page images first so we
    // never bind Pixi's 1x1 Texture.EMPTY source.
    const imageTextures = textureAtlasMappingEntries
      .filter(
        (entry): entry is [string, string] => typeof entry[1] === 'string'
      )
      .map(([relatedPath, resourceName]) => ({
        relatedPath,
        pixiTexture: this.getPIXITexture(project, resourceName),
      }));
    await Promise.all(
      imageTextures.map(async ({ pixiTexture }) => {
        const pending = pendingLoadingTextures.get(pixiTexture);
        if (pending) {
          await pending;
        }
      })
    );
    const images = imageTextures.reduce<Record<string, PIXI.TextureSource>>(
      (imagesMapping, { relatedPath, pixiTexture }) => {
        imagesMapping[relatedPath] = pixiTexture.source;
        return imagesMapping;
      },
      {}
    );

    return (spineAtlasPromises[spineTextureAtlasName] = new Promise(
      (resolve) => {
        const atlasUrl = ResourcesLoader.getResourceFullUrl(
          project,
          spineTextureAtlasName,
          {
            isResourceForPixi: true,
          }
        );
        PIXI.Assets.setPreferences({
          preferWorkers: false,
          crossOrigin: checkIfCredentialsRequired(atlasUrl)
            ? 'use-credentials'
            : 'anonymous',
        });
        PIXI.Assets.add({
          alias: spineTextureAtlasName,
          src: atlasUrl,
          data: { images },
        });
        PIXI.Assets.load(spineTextureAtlasName).then(
          (textureAtlas) => {
            resolve({
              textureAtlas,
              atlasAlias: spineTextureAtlasName,
              loadingError: null,
              loadingErrorReason: null,
            });
          },
          (err) => {
            console.error(
              `Error while loading Spine atlas "${spineTextureAtlasName}": ${err}.\nCheck if you selected the correct pair of atlas and image files.`
            );
            resolve({
              textureAtlas: null,
              atlasAlias: null,
              loadingError: err,
              loadingErrorReason: 'atlas-resource-loading-error',
            });
          }
        );
      }
    ));
  }

  /**
   * Pre-load a Spine skeleton (`.json`/`.skel`) and its atlas, registering both
   * in `PIXI.Assets`. The returned aliases can be passed directly to
   * `Spine.from(...)` to instantiate a Spine container.
   *
   * @param project The project
   * @param spineName The name of the spine resource
   */
  static async getSpineData(
    project: gdProject,
    spineName: string
  ): Promise<SpineDataOrLoadingError> {
    const promise = spineDataPromises[spineName];
    if (promise) return promise;

    const resourceManager = project.getResourcesManager();
    if (!spineName || !resourceManager.hasResource(spineName)) {
      return {
        aliases: null,
        loadingError: null,
        loadingErrorReason: 'invalid-spine-resource',
      };
    }

    const resource = resourceManager.getResource(spineName);
    if (resource.getKind() !== 'spine') {
      return {
        aliases: null,
        loadingError: null,
        loadingErrorReason: 'invalid-spine-resource',
      };
    }

    const embeddedResourcesMapping = readEmbeddedResourcesMapping(resource);
    const spineTextureAtlasName = embeddedResourcesMapping
      ? Object.values(embeddedResourcesMapping)[0]
      : null;
    if (typeof spineTextureAtlasName !== 'string') {
      return {
        aliases: null,
        loadingError: null,
        loadingErrorReason: 'missing-texture-atlas-name',
      };
    }

    return (spineDataPromises[spineName] = new Promise((resolve) => {
      this._getSpineTextureAtlas(project, spineTextureAtlasName).then(
        (textureAtlasOrLoadingError) => {
          if (!textureAtlasOrLoadingError.atlasAlias) {
            return resolve({
              aliases: null,
              loadingError: textureAtlasOrLoadingError.loadingError,
              loadingErrorReason: textureAtlasOrLoadingError.loadingErrorReason,
            });
          }

          const atlasAlias = textureAtlasOrLoadingError.atlasAlias;
          const spineUrl = ResourcesLoader.getResourceFullUrl(
            project,
            spineName,
            {
              isResourceForPixi: true,
            }
          );
          PIXI.Assets.setPreferences({
            preferWorkers: false,
            crossOrigin: checkIfCredentialsRequired(spineUrl)
              ? 'use-credentials'
              : 'anonymous',
          });
          PIXI.Assets.add({
            alias: spineName,
            src: spineUrl,
          });
          PIXI.Assets.load(spineName).then(
            () => {
              resolve({
                aliases: { skeletonAlias: spineName, atlasAlias },
                loadingError: null,
                loadingErrorReason: null,
              });
            },
            (err) => {
              console.error(
                `Error while loading Spine data "${spineName}": ${err}.\nCheck if you selected correct files. Note that spine-pixi-v8 supports skeletons exported from Spine 4.2/4.3.`
              );
              resolve({
                aliases: null,
                loadingError: err,
                loadingErrorReason: 'spine-resource-loading-error',
              });
            }
          );
        }
      );
    }));
  }

  /**
   * Instantiate a Spine container from the loaded skeleton + atlas resources.
   * Returns `null` if the resource cannot be loaded.
   *
   * @param project The project
   * @param spineName The name of the spine resource
   */
  static async createSpine(
    project: gdProject,
    spineName: string
  ): Promise<Spine | null> {
    const result = await this.getSpineData(project, spineName);
    if (!result.aliases) {
      console.error(
        `Unable to load Spine "${spineName}" (${
          result.loadingErrorReason || 'unknown reason'
        })`,
        result.loadingError
      );
      return null;
    }
    try {
      return Spine.from({
        skeleton: result.aliases.skeletonAlias,
        atlas: result.aliases.atlasAlias,
      });
    } catch (error) {
      console.error(
        `Exception while instantiating Spine "${spineName}":`,
        error
      );
      return null;
    }
  }

  /**
   * Return the PIXI video texture represented by the given resource.
   * If not loaded, it will load it.
   * @returns The PIXI.Texture to be used. It can be loading, so you
   * should listen to PIXI.Texture `update` event, and refresh your object
   * if this event is triggered.
   */
  static getPIXIVideoTexture(
    project: gdProject,
    resourceName: string
  ): PIXI.Texture {
    const existingPixiTexture =
      loadedOrLoadingPixiTextures.getPixiTexture(resourceName);
    if (existingPixiTexture) {
      // Extra safety: If the texture's source was destroyed somehow,
      // evict it from the cache and recreate it below.
      if (!existingPixiTexture.source || existingPixiTexture.source.destroyed) {
        console.warn(
          `Texture for resource "${resourceName}" was requested but destroyed. Evicting it from the cache and recreating it.`
        );
        loadedOrLoadingPixiTextures.delete(resourceName);

        // Then we let the new texture be loaded below.
      } else {
        return existingPixiTexture;
      }
    }

    if (
      resourceName.length === 0 ||
      !project.getResourcesManager().hasResource(resourceName)
    )
      return invalidTexture;

    const resource = project.getResourcesManager().getResource(resourceName);
    if (resource.getKind() !== 'video') return invalidTexture;

    const url = ResourcesLoader.getResourceFullUrl(project, resourceName, {
      isResourceForPixi: true,
    });

    const videoTexture = createVideoTextureFromUrl(
      url,
      determineCrossOrigin(url),
      (error) => {
        console.error(`Unable to load video texture from url ${url}:`, error);
        loadedOrLoadingPixiTextures.set({
          resourceName,
          pixiTexture: invalidTexture,
        });
      }
    );

    loadedOrLoadingPixiTextures.set({
      resourceName,
      pixiTexture: videoTexture,
    });

    return videoTexture;
  }

  /**
   * Load the given font from its url/filename.
   * @returns a Promise that resolves with the font-family to be used
   * to render a text with the font.
   */
  static loadFontFamily(
    project: gdProject,
    resourceName: string
  ): Promise<string> {
    // Avoid reloading a font if it's already cached
    if (loadedFontFamilies[resourceName]) {
      return Promise.resolve(loadedFontFamilies[resourceName]);
    }

    const fontFamily = slugs(resourceName);
    let fullFilename = null;
    if (
      resourceName.length > 0 &&
      project.getResourcesManager().hasResource(resourceName)
    ) {
      const resource = project.getResourcesManager().getResource(resourceName);
      if (resource.getKind() === 'font') {
        fullFilename = ResourcesLoader.getResourceFullUrl(
          project,
          resourceName,
          {
            isResourceForPixi: true,
          }
        );
      }
    } else {
      // Compatibility with GD <= 5.0-beta56
      // Assume resourceName is just the filename to the font
      fullFilename = ResourcesLoader.getFullUrl(project, resourceName, {
        isResourceForPixi: true,
      });
      // end of compatibility code
    }

    if (!fullFilename) {
      // If no resource is found/resource is not a font, default to Arial,
      // as done by the game engine too.
      return Promise.resolve('Arial');
    }

    return loadFontFace(fontFamily, fullFilename).then((loadedFace) => {
      loadedFontFamilies[resourceName] = fontFamily;

      return fontFamily;
    });
  }

  /**
   * Get the font family name for the given font resource.
   * The font won't be loaded.
   * @returns The font-family to be used to render a text with the font.
   */
  static getFontFamily(project: gdProject, resourceName: string): string {
    if (loadedFontFamilies[resourceName]) {
      return loadedFontFamilies[resourceName];
    }

    const fontFamily = slugs(resourceName);
    return fontFamily;
  }

  /**
   * Get the data from a bitmap font file (fnt/xml) resource in the IDE.
   */
  static getBitmapFontData(
    project: gdProject,
    resourceName: string
  ): Promise<unknown> {
    if (loadedBitmapFonts[resourceName]) {
      return Promise.resolve(loadedBitmapFonts[resourceName].data);
    }

    if (
      resourceName.length === 0 ||
      !project.getResourcesManager().hasResource(resourceName)
    )
      return Promise.reject(
        new Error(`Can't find resource called ${resourceName}.`)
      );

    const resource = project.getResourcesManager().getResource(resourceName);
    if (resource.getKind() !== 'bitmapFont')
      return Promise.reject(
        new Error(
          `The resource called ${resourceName} is not a bitmap font file. Require .fnt or .xml format.`
        )
      );

    const fullUrl = ResourcesLoader.getResourceFullUrl(project, resourceName, {
      isResourceForPixi: true,
    });
    if (!fullUrl) {
      return Promise.reject(
        new Error(
          `The resource called ${resourceName} was no found.\nThe default bitmap font will be used.`
        )
      );
    }

    return axios
      .get<unknown>(fullUrl, {
        withCredentials: checkIfCredentialsRequired(fullUrl),
      })
      .then((response) => {
        loadedBitmapFonts[resourceName] = response;
        return response.data;
      });
  }

  static getInvalidPIXITexture(): PIXI.Texture {
    return invalidTexture;
  }

  static getLoadingPIXITexture(): PIXI.Texture {
    return loadingTexture;
  }

  /**
   * Get the data from a json resource in the IDE.
   */
  static getResourceJsonData(
    project: gdProject,
    resourceName: string
  ): Promise<unknown> {
    if (
      resourceName.length === 0 ||
      !project.getResourcesManager().hasResource(resourceName)
    )
      return Promise.reject(
        new Error(`Can't find resource called ${resourceName}.`)
      );

    const resource = project.getResourcesManager().getResource(resourceName);
    if (
      resource.getKind() !== 'json' &&
      resource.getKind() !== 'tilemap' &&
      resource.getKind() !== 'tileset'
    )
      return Promise.reject(
        new Error(`The resource called ${resourceName} is not a json file.`)
      );

    const fullUrl = ResourcesLoader.getResourceFullUrl(project, resourceName, {
      isResourceForPixi: true,
    });
    return axios
      .get<unknown>(fullUrl, {
        withCredentials: checkIfCredentialsRequired(fullUrl),
      })
      .then((response) => response.data);
  }
}
