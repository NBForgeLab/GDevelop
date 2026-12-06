import type { GltfFormat, glbToGltf, normalizeMeshopt } from '@pixi/3d';

const GLB_MAGIC = 0x46546c67;

export const fetchModel3DData = async (
  url: string,
  credentials: RequestCredentials,
  description: string
): Promise<ArrayBuffer> => {
  const response = await fetch(url, { credentials });
  if (!response.ok) {
    throw new Error(`Unable to load ${description} (HTTP ${response.status}).`);
  }
  return response.arrayBuffer();
};

/** Decodes GLB and glTF data, including external and embedded buffers. */
export const decodeModel3DData = async (
  pixi3D: {
    glbToGltf: typeof glbToGltf;
    normalizeMeshopt: typeof normalizeMeshopt;
  },
  data: ArrayBuffer,
  modelUrl: URL,
  loadBuffer: (url: string, index: number) => Promise<ArrayBuffer>
): Promise<{ json: GltfFormat; buffers: ArrayBuffer[] }> => {
  const isGlb =
    data.byteLength >= 12 &&
    new DataView(data).getUint32(0, true) === GLB_MAGIC;
  const glb = isGlb ? pixi3D.glbToGltf(data) : null;
  const json: GltfFormat = glb
    ? glb.json
    : JSON.parse(new TextDecoder().decode(data));
  const buffers = await Promise.all(
    (json.buffers ?? []).map(async (buffer, index) => {
      const contents = buffer.uri
        ? await loadBuffer(new URL(buffer.uri, modelUrl).href, index)
        : glb?.buffers[index];
      if (contents) {
        if (contents.byteLength < buffer.byteLength) {
          throw new Error(
            `3D model buffer ${index}: expected at least ${buffer.byteLength} bytes, received ${contents.byteLength}.`
          );
        }
        return contents;
      }
      // Meshopt fallback buffers can omit their bytes when supplied by the decoder.
      if (
        buffer.extensions?.EXT_meshopt_compression?.fallback ||
        buffer.extensions?.KHR_meshopt_compression?.fallback
      ) {
        return new ArrayBuffer(0);
      }
      throw new Error(`3D model buffer ${index} has no URI or embedded data.`);
    })
  );
  await pixi3D.normalizeMeshopt(json, buffers);
  return { json, buffers };
};
