import type {
  GltfFormat,
  Scene3DSource,
  loadImages,
  parseGltf,
} from '@pixi/3d';
import type { Loader } from 'pixi.js';

export const parseModel3DWithOwnedTextures = async (
  pixi: { Loader: typeof Loader; Assets: { loader: Loader } },
  pixi3D: { loadImages: typeof loadImages; parseGltf: typeof parseGltf },
  json: GltfFormat,
  buffers: ArrayBuffer[],
  modelUrl: URL
): Promise<Scene3DSource> => {
  // glTF sets sampler state on the textures it receives. Each source owns its
  // textures, while references within that source can still share its loader cache.
  const loader = new pixi.Loader();
  loader.parsers.push(...pixi.Assets.loader.parsers);
  const model = {
    ...json,
    images: json.images?.map((image) =>
      image.uri ? { ...image, uri: new URL(image.uri, modelUrl).href } : image
    ),
    // Pixi picks supported alternative image formats by rewriting texture.source.
    textures: json.textures?.map((texture) => ({ ...texture })),
  };
  const images = await pixi3D.loadImages(model, '', buffers, loader);
  let source: Scene3DSource;
  try {
    source = await pixi3D.parseGltf(model, buffers, images.textures);
  } catch (error) {
    await loader.unload(images.urls);
    throw error;
  }
  // Transfer ownership to the source. Pixi checks this loader's cache when
  // a texture is destroyed, which would otherwise evict the same URL globally.
  loader.reset();
  return source;
};
