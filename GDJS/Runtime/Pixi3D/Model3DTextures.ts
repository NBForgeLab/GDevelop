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
  const images = json.images?.map((image) =>
    image.uri ? { ...image, uri: new URL(image.uri, modelUrl).href } : image
  );
  // Pixi chooses alternative image formats by rewriting texture.source.
  const textures = json.textures?.map((texture) => ({ ...texture }));
  const textureIndicesBySampler = new Map<number | undefined, number[]>();
  textures?.forEach((texture, index) => {
    const indices = textureIndicesBySampler.get(texture.sampler);
    if (indices) indices.push(index);
    else textureIndicesBySampler.set(texture.sampler, [index]);
  });

  const loadedTextures: Awaited<ReturnType<typeof loadImages>>['textures'] = [];
  const loadedUrlsByLoader = new Map<Loader, string[]>();
  try {
    if (textures) {
      // Sampler state lives on the Pixi texture source, so different samplers
      // need separate loader caches even when they refer to the same image.
      const loadGroup = async (indices: number[]) => {
        const loader = new pixi.Loader();
        loader.parsers.push(...pixi.Assets.loader.parsers);
        const groupTextures = indices.map((index) => textures[index]);
        const loaded = await pixi3D.loadImages(
          { ...json, images, textures: groupTextures },
          '',
          buffers,
          loader
        );
        loadedUrlsByLoader.set(loader, loaded.urls);

        // Keep the glTF texture indices used by materials and remap only images.
        const imageOffset = loadedTextures.length;
        for (const texture of groupTextures) {
          const imageIndex = texture.source;
          if (imageIndex === undefined || !loaded.textures[imageIndex]) {
            throw new Error('Missing image for glTF texture.');
          }
          loadedTextures[imageOffset + imageIndex] =
            loaded.textures[imageIndex];
          texture.source = imageOffset + imageIndex;
        }
      };
      // Wait for every group before cleanup, including groups that finish after a failure.
      const results = await Promise.all(
        Array.from(textureIndicesBySampler.values(), (indices) =>
          loadGroup(indices).catch((error: unknown) => ({ error }))
        )
      );
      const failure = results.find((result) => result !== undefined);
      if (failure) throw failure.error;
    }

    const source = await pixi3D.parseGltf(
      { ...json, images, textures },
      buffers,
      loadedTextures
    );
    // Transfer ownership to the source without leaving URL cache entries behind.
    for (const loader of loadedUrlsByLoader.keys()) loader.reset();
    return source;
  } catch (error) {
    await Promise.all(
      Array.from(loadedUrlsByLoader, ([loader, urls]) =>
        loader.unload(urls).catch(() => {})
      )
    );
    throw error;
  }
};
