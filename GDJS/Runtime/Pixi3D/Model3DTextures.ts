import type {
  Geometry3D,
  GltfFormat,
  Scene3DSource,
  loadImages,
  parseGltf,
} from '@pixi/3d';
import type { Attribute, Buffer, Loader, TypedArray } from 'pixi.js';

type BufferConstructor = typeof Buffer;
type Geometry3DConstructor = typeof Geometry3D;

const clonePixiBuffer = (
  sourceBuffer: Buffer,
  BufferCtor: BufferConstructor
): Buffer => {
  const data = sourceBuffer.data;
  const DataCtor = data.constructor as new (source: TypedArray) => TypedArray;
  return new BufferCtor({
    data: new DataCtor(data),
    usage: sourceBuffer.descriptor.usage,
    label: sourceBuffer.descriptor.label,
    shrinkToFit: sourceBuffer.shrinkToFit,
  });
};

const cloneDynamicGeometry = (
  sourceGeometry: Geometry3D,
  BufferCtor: BufferConstructor,
  Geometry3DCtor: Geometry3DConstructor
): Geometry3D => {
  const clonedBuffers = new Map<Buffer, Buffer>();
  const getClonedBuffer = (buf: Buffer): Buffer => {
    let cloned = clonedBuffers.get(buf);
    if (!cloned) {
      cloned = clonePixiBuffer(buf, BufferCtor);
      clonedBuffers.set(buf, cloned);
    }
    return cloned;
  };

  const attributes: Record<string, Attribute> = {};
  for (const [name, attr] of Object.entries(sourceGeometry.attributes)) {
    attributes[name] = {
      ...attr,
      buffer: getClonedBuffer(attr.buffer),
    };
  }

  const indices = sourceGeometry.indexBuffer
    ? getClonedBuffer(sourceGeometry.indexBuffer)
    : undefined;

  const morphTargets = sourceGeometry._morphTargets
    ? sourceGeometry._morphTargets.map((target) => ({
        positions: new Float32Array(target.positions),
        ...(target.normals
          ? { normals: new Float32Array(target.normals) }
          : {}),
      }))
    : undefined;

  return new Geometry3DCtor({
    attributes,
    indices,
    indexCount: sourceGeometry.indexCount,
    topology: sourceGeometry.topology,
    bounds3D: sourceGeometry.bounds3D.clone(),
    morphTargets,
    dynamic: true,
  });
};

const markGeometryDynamic = (
  geometry: Geometry3D,
  emptyGeometry: Geometry3D | undefined
): void => {
  if (geometry === emptyGeometry || geometry.dynamic) return;
  const wasPacked = geometry._geometryAtlasAllocation !== null;
  // Marking skinned geometries dynamic disables @pixi/3d's bind-pose sphere
  // culling without disabling global View3D culling or altering bounds3D.
  (geometry as { dynamic: boolean }).dynamic = true;
  if (wasPacked) {
    geometry.unload();
  }
  if (geometry._geometryDataStore && geometry._geometryDataIndex >= 0) {
    geometry._geometryDataStore.set(geometry);
  }
};

/**
 * Prepare a loaded `Scene3DSource` so skinned meshes bypass bind-pose frustum
 * culling without disabling global culling or breaking `bounds3D`. If a glTF
 * mesh is shared between skinned and unskinned nodes, skinned nodes receive an
 * isolated dynamic geometry clone while unskinned nodes keep static culling.
 */
export const prepareSkinnedModelSource = (
  source: Scene3DSource,
  deps?: {
    Buffer?: BufferConstructor;
    Geometry3D?: Geometry3DConstructor;
  }
): Scene3DSource => {
  const nodes = source?._descriptor?.nodes;
  const geometries = source?.geometries;
  if (!nodes || !geometries) return source;

  const skinnedMeshIndices = new Set<number>();
  const unskinnedMeshIndices = new Set<number>();
  for (const node of nodes) {
    if (node.geometry === undefined) continue;
    if (node.skin !== undefined) {
      skinnedMeshIndices.add(node.geometry);
    } else {
      unskinnedMeshIndices.add(node.geometry);
    }
  }
  if (skinnedMeshIndices.size === 0) return source;

  const remappedSkinnedMeshes = new Map<number, number>();
  for (const meshIndex of skinnedMeshIndices) {
    const primitives = geometries[meshIndex];
    if (!primitives) continue;

    if (!unskinnedMeshIndices.has(meshIndex)) {
      for (const primitive of primitives) {
        const geometryCtor =
          deps?.Geometry3D ??
          (primitive.constructor as Geometry3DConstructor | undefined);
        markGeometryDynamic(primitive, geometryCtor?.EMPTY);
      }
      continue;
    }

    const clonedPrimitives = primitives.map((primitive) => {
      const geometryCtor =
        deps?.Geometry3D ?? (primitive.constructor as Geometry3DConstructor);
      if (primitive === geometryCtor.EMPTY || primitive.dynamic) {
        return primitive;
      }
      const sampleBuffer =
        primitive.indexBuffer ?? Object.values(primitive.attributes)[0]?.buffer;
      const bufferCtor =
        deps?.Buffer ??
        (sampleBuffer?.constructor as BufferConstructor | undefined);
      if (!bufferCtor) {
        markGeometryDynamic(primitive, geometryCtor.EMPTY);
        return primitive;
      }
      return cloneDynamicGeometry(primitive, bufferCtor, geometryCtor);
    });
    const clonedIndex = geometries.length;
    geometries.push(clonedPrimitives);
    remappedSkinnedMeshes.set(meshIndex, clonedIndex);
  }

  if (remappedSkinnedMeshes.size > 0) {
    for (const node of nodes) {
      if (node.skin === undefined || node.geometry === undefined) continue;
      const remapped = remappedSkinnedMeshes.get(node.geometry);
      if (remapped !== undefined) {
        node.geometry = remapped;
      }
    }
  }

  return source;
};

export const parseModel3DWithOwnedTextures = async (
  pixi: {
    Loader: typeof Loader;
    Assets: { loader: Loader };
    Buffer?: typeof Buffer;
  },
  pixi3D: {
    loadImages: typeof loadImages;
    parseGltf: typeof parseGltf;
    Geometry3D?: typeof Geometry3D;
  },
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
    prepareSkinnedModelSource(source, {
      Buffer: pixi.Buffer,
      Geometry3D: pixi3D.Geometry3D,
    });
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
