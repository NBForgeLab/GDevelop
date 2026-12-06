// IMPORTANT: this file is compiled as a worker entry point (by Vite / worker-loader).
import * as PIXI from 'pixi.js';
import * as PIXI3D from '@pixi/3d';

PIXI.DOMAdapter.set(PIXI.WebWorkerAdapter);

type DracoDecoderFiles = {
  dracoWasmWrapperJs: ArrayBuffer;
  dracoDecoderWasm: ArrayBuffer;
};

const GLB_MAGIC = 0x46546c67;

const isGlbBuffer = (data: ArrayBuffer): boolean => {
  if (data.byteLength < 12) return false;
  return new DataView(data).getUint32(0, true) === GLB_MAGIC;
};

const removeMetalnessFromSource = (source: PIXI3D.Scene3DSource) => {
  for (const material of source.materials) {
    if (material instanceof PIXI3D.Material3D) {
      material.metallic = 0;
    }
  }
};

const disposeSource = (source: PIXI3D.Scene3DSource) => {
  if (source.destroyed) return;
  for (const material of source.materials) {
    material?.destroy();
  }
  for (const texture of source.textures) {
    if (texture && !texture.destroyed) {
      const resource = texture.source?.resource;
      if (
        typeof ImageBitmap !== 'undefined' &&
        resource instanceof ImageBitmap
      ) {
        resource.close();
      }
      texture.destroy(true);
    }
  }
  source.destroy();
};

const computeModelBounds = (node: PIXI3D.Container3D): PIXI3D.Box => {
  const box = new PIXI3D.Box();
  const worldMatrix = new PIXI3D.Matrix4();
  const corner = new PIXI3D.Vector3();
  node.traverse((child: PIXI3D.Container3D) => {
    if (!(child instanceof PIXI3D.Mesh3D) || !child.geometry) {
      return;
    }
    child.getGlobalTransform(worldMatrix);
    const positions = PIXI3D.getAttributeData(child.geometry, 'aPosition', 3);
    for (let i = 0; i + 2 < positions.length; i += 3) {
      corner
        .set(positions[i], positions[i + 1], positions[i + 2])
        .applyMatrix4(worldMatrix);
      box.expandByPoint(corner);
    }
  });
  return box;
};

// Worker message types
const MESSAGE_TYPES = {
  RENDER_MODEL: 'RENDER_MODEL',
  RENDER_COMPLETE: 'RENDER_COMPLETE',
  RENDER_ERROR: 'RENDER_ERROR',
  INIT: 'INIT',
} as const;

type WorkerInMessage =
  | {
      type: typeof MESSAGE_TYPES.INIT;
      dracoDecoderFiles?: DracoDecoderFiles | null;
      resourceUrl?: string;
    }
  | {
      type: typeof MESSAGE_TYPES.RENDER_MODEL;
      resourceUrl: string;
      resourceData: ArrayBuffer;
      basePath: string;
    };

let renderer: PIXI.WebGLRenderer | null = null;
const width = 128;
const height = 128;
const previewTextureSize = 128;
let offscreenCanvas: OffscreenCanvas | null = null;
let view3D: PIXI3D.View3D | null = null;

/**
 * Configure Draco decoder using preloaded ArrayBuffers wrapped as blob URLs,
 * because Web Workers cannot fetch `file://` URLs directly in Electron.
 */
const configureDracoDecoder = (dracoDecoderFiles: DracoDecoderFiles) => {
  const jsUrl = URL.createObjectURL(
    new Blob([dracoDecoderFiles.dracoWasmWrapperJs], {
      type: 'text/javascript',
    })
  );
  const wasmUrl = URL.createObjectURL(
    new Blob([dracoDecoderFiles.dracoDecoderWasm], {
      type: 'application/wasm',
    })
  );
  PIXI3D.setDracoDecoderPath({ jsUrl, wasmUrl });
};

type WorkerGltfJson = Parameters<typeof PIXI3D.parseGltf>[0];

const loadWorkerGltfImages = async (
  json: WorkerGltfJson,
  buffers: ArrayBuffer[],
  basePath: string
): Promise<PIXI.Texture[]> => {
  if (!Array.isArray(json.images)) return [];
  return Promise.all(
    json.images.map(async (image) => {
      try {
        let blob: Blob;
        if (image.bufferView !== undefined && Array.isArray(json.bufferViews)) {
          const bv = json.bufferViews[image.bufferView];
          const buf = buffers[bv.buffer];
          if (!buf) return PIXI.Texture.WHITE;
          const bytes = new Uint8Array(buf, bv.byteOffset ?? 0, bv.byteLength);
          blob = new Blob([bytes], { type: image.mimeType || 'image/png' });
        } else if (image.uri) {
          const url = image.uri.startsWith('data:')
            ? image.uri
            : basePath + image.uri;
          const resp = await fetch(url);
          if (!resp.ok) return PIXI.Texture.WHITE;
          blob = await resp.blob();
        } else {
          return PIXI.Texture.WHITE;
        }
        const bitmap = await createImageBitmap(blob, {
          resizeWidth: previewTextureSize,
          resizeHeight: previewTextureSize,
          resizeQuality: 'low',
        });
        return new PIXI.Texture({
          source: new PIXI.ImageSource({
            resource: bitmap,
            alphaMode: 'premultiply-alpha-on-upload',
            autoGenerateMipmaps: true,
          }),
        });
      } catch {
        return PIXI.Texture.WHITE;
      }
    })
  );
};

// Set up the renderer when worker is initialized
const initRenderer = async (
  dracoDecoderFiles: DracoDecoderFiles | null | undefined
): Promise<boolean> => {
  offscreenCanvas = new OffscreenCanvas(width, height);

  const webglRenderer = new PIXI.WebGLRenderer();
  await webglRenderer.init({
    canvas: offscreenCanvas as unknown as HTMLCanvasElement,
    width,
    height,
    antialias: true,
    clearBeforeRender: true,
    backgroundAlpha: 0,
  });
  renderer = webglRenderer;

  view3D = new PIXI3D.View3D({
    width,
    height,
    camera: new PIXI3D.Camera3D({ fov: 45, near: 0.01, far: 1000 }),
    environment: {
      skyColor: 0xffffff,
      groundColor: 0x404040,
      up: { x: 0, y: 0.7071, z: 0.7071 },
      // Match Three.js HemisphereLight scaling, which divided intensity by Math.PI.
      intensity: 1 / Math.PI,
    },
  });

  if (dracoDecoderFiles) {
    try {
      configureDracoDecoder(dracoDecoderFiles);
    } catch (error) {
      // Without the Draco decoder, only non-Draco models can be rendered.
      console.error('Unable to configure the Draco decoder:', error);
    }
  }

  return true;
};

// Render a 3D model to the offscreen canvas and return the blob object URL.
const renderModel = async (
  _resourceUrl: string,
  resourceData: ArrayBuffer,
  basePath: string
): Promise<string> => {
  if (!renderer || !view3D || !offscreenCanvas) {
    throw new Error('Renderer not initialized');
  }

  let json: WorkerGltfJson;
  let buffers: ArrayBuffer[] = [];
  if (isGlbBuffer(resourceData)) {
    const parsedGlb = PIXI3D.glbToGltf(resourceData);
    json = parsedGlb.json;
    buffers = parsedGlb.buffers;
  } else {
    json = JSON.parse(new TextDecoder().decode(resourceData)) as WorkerGltfJson;
    if (Array.isArray(json.buffers)) {
      buffers = await Promise.all(
        json.buffers.map(async (buf) => {
          if (!buf.uri) return new ArrayBuffer(0);
          const url = buf.uri.startsWith('data:')
            ? buf.uri
            : basePath + buf.uri;
          try {
            const resp = await fetch(url);
            return resp.ok ? resp.arrayBuffer() : new ArrayBuffer(0);
          } catch {
            return new ArrayBuffer(0);
          }
        })
      );
    }
  }

  const declaredCount = json.buffers ? json.buffers.length : 0;
  for (let i = buffers.length; i < declaredCount; i++) {
    buffers.push(new ArrayBuffer(0));
  }

  await PIXI3D.normalizeMeshopt(json, buffers);
  const textures = await loadWorkerGltfImages(json, buffers, basePath);
  const source = await PIXI3D.parseGltf(json, buffers, textures);
  removeMetalnessFromSource(source);

  const model = new PIXI3D.Model3D(source);
  try {
    const box = computeModelBounds(model);
    if (box.isEmpty()) {
      throw new Error('The 3D model has no visible mesh.');
    }

    const size = box.getSize(new PIXI3D.Vector3());
    const center = box.getCenter(new PIXI3D.Vector3());
    const maxDim = Math.max(size.x, size.y, size.z);
    if (!(maxDim > 0)) {
      throw new Error('The 3D model has no visible mesh.');
    }

    const scale = 1 / maxDim;
    model.scale.set(scale, scale, scale);
    model.position.x = -center.x * scale;
    model.position.z = -center.z * scale;
    model.position.y = -(center.y - size.y / 2) * scale;

    const scaledSize = size.clone().multiplyScalar(scale);
    const target = new PIXI3D.Vector3(0, scaledSize.y / 2, 0);
    const viewDirection = new PIXI3D.Vector3(-1, 1, 2).normalize();
    const camera = view3D.camera;
    camera.position.copyFrom(target).add(viewDirection);
    camera.lookAt(target);

    const tanHalfVerticalFov = Math.tan(((camera.fov / 2) * Math.PI) / 180);
    const tanHalfHorizontalFov = tanHalfVerticalFov * (width / height);
    const inverseCameraRotation = camera.quaternion.clone().inverse();
    let cameraDistance = 0;
    const corner = new PIXI3D.Vector3();
    for (const cornerX of [-scaledSize.x / 2, scaledSize.x / 2]) {
      for (const cornerY of [-scaledSize.y / 2, scaledSize.y / 2]) {
        for (const cornerZ of [-scaledSize.z / 2, scaledSize.z / 2]) {
          corner
            .set(cornerX, cornerY, cornerZ)
            .applyQuaternion(inverseCameraRotation);
          cameraDistance = Math.max(
            cameraDistance,
            corner.z + Math.abs(corner.x) / tanHalfHorizontalFov,
            corner.z + Math.abs(corner.y) / tanHalfVerticalFov
          );
        }
      }
    }
    const frameMargin = 1.1;
    camera.position
      .copyFrom(target)
      .addScaledVector(viewDirection, cameraDistance * frameMargin);
    camera.lookAt(target);

    view3D.root.addChild(model);
    renderer.render({ container: view3D, clear: true });
    view3D.root.removeChild(model);

    const blob = await offscreenCanvas.convertToBlob();
    return URL.createObjectURL(blob);
  } finally {
    model.removeFromParent();
    model.destroy({ children: true, geometry: false, material: false });
    disposeSource(source);
  }
};

// Handle messages from the main thread
self.onmessage = async (event: MessageEvent<WorkerInMessage>) => {
  const data = event.data;
  const { type, resourceUrl } = data;

  try {
    switch (data.type) {
      case MESSAGE_TYPES.INIT: {
        let success = false;
        try {
          success = await initRenderer(data.dracoDecoderFiles);
        } catch (error) {
          console.error("Can't initialize the 3D model renderer:", error);
        }
        self.postMessage({ type: MESSAGE_TYPES.INIT, success });
        break;
      }

      case MESSAGE_TYPES.RENDER_MODEL: {
        if (!renderer) {
          throw new Error('Renderer not initialized');
        }

        const { resourceData, basePath } = data;
        const screenshot = await renderModel(
          data.resourceUrl,
          resourceData,
          basePath
        );
        self.postMessage({
          type: MESSAGE_TYPES.RENDER_COMPLETE,
          resourceUrl: data.resourceUrl,
          screenshot,
        });
        break;
      }

      default:
        console.warn('Unknown message type:', type);
    }
  } catch (error) {
    self.postMessage({
      type: MESSAGE_TYPES.RENDER_ERROR,
      resourceUrl,
      error: error instanceof Error ? error.message : 'Unknown error',
      originalEvent: JSON.stringify(event.data),
    });
  }
};

const Resource3DPreviewWorkerConstructor = {} as unknown as {
  new (): Worker;
};
export default Resource3DPreviewWorkerConstructor;
