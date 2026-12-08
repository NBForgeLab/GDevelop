// Keep strict TypeScript types while testing the Web Worker lifecycle in Node/Jest.

const mockPostMessage = jest.fn();
const mockDomAdapterSet = jest.fn();
const mockWebGLRendererInit = jest.fn();
const mockWebGLRendererRender = jest.fn();
const mockSetDracoDecoderPath = jest.fn();
const mockParseGltf = jest.fn();
const mockDecodeModel3DData = jest.fn();
const mockFetchModel3DData = jest.fn();
const mockPrepareSkinnedModelSource = jest.fn();
const mockGetAttributeData = jest.fn();

class MockImageBitmap {
  close = jest.fn();
}

class MockImageSource {
  resource: unknown;
  destroyed = false;
  constructor(options: { resource?: unknown }) {
    this.resource = options?.resource;
  }
}

class MockTexture {
  static WHITE = new MockTexture({ source: new MockImageSource({}) });
  source: MockImageSource;
  destroyed = false;
  destroy = jest.fn((_destroySource?: boolean) => {
    this.destroyed = true;
    if (this.source) {
      this.source.destroyed = true;
    }
  });
  constructor(options: { source: MockImageSource }) {
    this.source = options.source;
  }
}

class MockVector3 {
  x: number;
  y: number;
  z: number;
  constructor(x = 0, y = 0, z = 0) {
    this.x = x;
    this.y = y;
    this.z = z;
  }
  set(x: number, y: number, z: number) {
    this.x = x;
    this.y = y;
    this.z = z;
    return this;
  }
  copyFrom(v: MockVector3) {
    this.x = v.x;
    this.y = v.y;
    this.z = v.z;
    return this;
  }
  add(v: MockVector3) {
    this.x += v.x;
    this.y += v.y;
    this.z += v.z;
    return this;
  }
  addScaledVector(v: MockVector3, s: number) {
    this.x += v.x * s;
    this.y += v.y * s;
    this.z += v.z * s;
    return this;
  }
  multiplyScalar(s: number) {
    this.x *= s;
    this.y *= s;
    this.z *= s;
    return this;
  }
  normalize() {
    return this;
  }
  applyMatrix4() {
    return this;
  }
  applyQuaternion() {
    return this;
  }
  clone() {
    return new MockVector3(this.x, this.y, this.z);
  }
}

class MockBox {
  private _empty = true;
  private _min = new MockVector3(0, 0, 0);
  private _max = new MockVector3(0, 0, 0);
  isEmpty() {
    return this._empty;
  }
  expandByPoint(p: MockVector3) {
    if (this._empty) {
      this._empty = false;
      this._min.copyFrom(p);
      this._max.copyFrom(p);
    } else {
      this._min.x = Math.min(this._min.x, p.x);
      this._min.y = Math.min(this._min.y, p.y);
      this._min.z = Math.min(this._min.z, p.z);
      this._max.x = Math.max(this._max.x, p.x);
      this._max.y = Math.max(this._max.y, p.y);
      this._max.z = Math.max(this._max.z, p.z);
    }
  }
  getSize(out: MockVector3) {
    return out.set(
      this._max.x - this._min.x,
      this._max.y - this._min.y,
      this._max.z - this._min.z
    );
  }
  getCenter(out: MockVector3) {
    return out.set(
      (this._min.x + this._max.x) / 2,
      (this._min.y + this._max.y) / 2,
      (this._min.z + this._max.z) / 2
    );
  }
}

class MockMaterial3D {
  metallic = 1;
  destroyed = false;
  destroy = jest.fn(() => {
    this.destroyed = true;
  });
}

class MockMesh3D {
  geometry = {};
  getGlobalTransform = jest.fn();
}

class MockModel3D {
  source: MockScene3DSource;
  scale = { set: jest.fn() };
  position = { x: 0, y: 0, z: 0 };
  removeFromParent = jest.fn();
  destroy = jest.fn();
  constructor(source: MockScene3DSource) {
    this.source = source;
  }
  traverse(cb: (node: unknown) => void) {
    for (const child of this.source.meshes) {
      cb(child);
    }
  }
}

class MockScene3DSource {
  materials: MockMaterial3D[];
  textures: MockTexture[];
  meshes: MockMesh3D[];
  destroyed = false;
  destroy = jest.fn(() => {
    this.destroyed = true;
  });
  constructor(
    textures: MockTexture[] = [],
    materials: MockMaterial3D[] = [],
    meshes: MockMesh3D[] = []
  ) {
    this.textures = textures;
    this.materials = materials;
    this.meshes = meshes;
  }
}

jest.mock('pixi.js', () => ({
  DOMAdapter: { set: mockDomAdapterSet },
  WebWorkerAdapter: {},
  Buffer: class {},
  ImageSource: MockImageSource,
  Texture: MockTexture,
  WebGLRenderer: class {
    init = mockWebGLRendererInit;
    render = mockWebGLRendererRender;
  },
}));

jest.mock('@pixi/3d', () => ({
  setDracoDecoderPath: mockSetDracoDecoderPath,
  parseGltf: mockParseGltf,
  getAttributeData: mockGetAttributeData,
  Vector3: MockVector3,
  Matrix4: class {},
  Box: MockBox,
  Material3D: MockMaterial3D,
  Mesh3D: MockMesh3D,
  Model3D: MockModel3D,
  Geometry3D: class {},
  Camera3D: class {
    fov = 45;
    position = new MockVector3();
    quaternion = { clone: () => ({ inverse: () => ({}) }) };
    lookAt = jest.fn();
  },
  View3D: class {
    camera: unknown;
    root = {
      addChild: jest.fn(),
      removeChild: jest.fn(),
    };
    constructor(opts: { camera: unknown }) {
      this.camera = opts.camera;
    }
  },
}));

jest.mock('../../../../../GDJS/Runtime/Pixi3D/Model3DData', () => ({
  decodeModel3DData: mockDecodeModel3DData,
  fetchModel3DData: mockFetchModel3DData,
}));

jest.mock('../../../../../GDJS/Runtime/Pixi3D/Model3DTextures', () => ({
  prepareSkinnedModelSource: mockPrepareSkinnedModelSource,
}));

describe('Resource3DPreview.worker', () => {
  let workerSelf: {
    onmessage: ((event: { data: unknown }) => Promise<void>) | null;
    postMessage: jest.Mock;
  };
  let createdBitmaps: MockImageBitmap[];
  const originalSelf = (globalThis as { self?: unknown }).self;
  const originalOffscreenCanvas = (globalThis as { OffscreenCanvas?: unknown })
    .OffscreenCanvas;
  const originalImageBitmap = (globalThis as { ImageBitmap?: unknown })
    .ImageBitmap;
  const originalCreateImageBitmap = (
    globalThis as { createImageBitmap?: unknown }
  ).createImageBitmap;
  const originalCreateObjectURL = URL.createObjectURL;

  beforeAll(() => {
    workerSelf = {
      onmessage: null,
      postMessage: mockPostMessage,
    };
    (globalThis as { self?: unknown }).self = workerSelf;
    (globalThis as { OffscreenCanvas?: unknown }).OffscreenCanvas = class {
      convertToBlob = jest.fn(async () => new Blob(['png']));
    };
    (globalThis as { ImageBitmap?: unknown }).ImageBitmap = MockImageBitmap;
    (globalThis as { createImageBitmap?: unknown }).createImageBitmap =
      jest.fn();
    URL.createObjectURL = jest.fn(() => 'blob:mock-preview');
    require('./Resource3DPreview.worker');
  });

  afterAll(() => {
    (globalThis as { self?: unknown }).self = originalSelf;
    (globalThis as { OffscreenCanvas?: unknown }).OffscreenCanvas =
      originalOffscreenCanvas;
    (globalThis as { ImageBitmap?: unknown }).ImageBitmap = originalImageBitmap;
    (globalThis as { createImageBitmap?: unknown }).createImageBitmap =
      originalCreateImageBitmap;
    URL.createObjectURL = originalCreateObjectURL;
  });

  beforeEach(async () => {
    createdBitmaps = [];
    MockTexture.WHITE = new MockTexture({ source: new MockImageSource({}) });
    mockWebGLRendererInit.mockResolvedValue(undefined);
    mockWebGLRendererRender.mockImplementation(() => {});
    mockPrepareSkinnedModelSource.mockImplementation((source) => source);
    mockGetAttributeData.mockReturnValue(new Float32Array([0, 0, 0, 1, 1, 1]));
    (
      globalThis as unknown as {
        createImageBitmap: jest.Mock;
      }
    ).createImageBitmap.mockImplementation(async () => {
      const bitmap = new MockImageBitmap();
      createdBitmaps.push(bitmap);
      return bitmap;
    });
    (URL.createObjectURL as jest.Mock).mockReturnValue('blob:mock-preview');

    if (!workerSelf.onmessage) {
      throw new Error('Worker onmessage was not registered');
    }
    await workerSelf.onmessage({
      data: { type: 'INIT', dracoDecoderFiles: null },
    });
    mockPostMessage.mockClear();
  });

  it('destroys loaded textures and closes ImageBitmaps when parseGltf throws', async () => {
    const buffer = new ArrayBuffer(16);
    mockDecodeModel3DData.mockResolvedValue({
      json: {
        bufferViews: [{ buffer: 0, byteOffset: 0, byteLength: 8 }],
        images: [
          { bufferView: 0, mimeType: 'image/png' },
          {/* missing URI/bufferView -> Texture.WHITE fallback */},
        ],
      },
      buffers: [buffer],
    });
    mockParseGltf.mockRejectedValue(new Error('Invalid glTF payload'));

    await workerSelf.onmessage!({
      data: {
        type: 'RENDER_MODEL',
        resourceUrl: 'https://example.com/broken.glb',
        resourceData: buffer,
        modelUrl: 'https://example.com/broken.glb',
      },
    });

    expect(createdBitmaps).toHaveLength(1);
    expect(createdBitmaps[0].close).toHaveBeenCalledTimes(1);
    expect(MockTexture.WHITE.destroyed).toBe(false);
    expect(MockTexture.WHITE.destroy).not.toHaveBeenCalled();
    expect(mockPostMessage).toHaveBeenCalledWith(
      expect.objectContaining({
        type: 'RENDER_ERROR',
        resourceUrl: 'https://example.com/broken.glb',
        error: 'Invalid glTF payload',
      })
    );
  });

  it('destroys unused loaded textures not tracked in source.textures and protects Texture.WHITE', async () => {
    const buffer = new ArrayBuffer(16);
    mockDecodeModel3DData.mockResolvedValue({
      json: {
        bufferViews: [
          { buffer: 0, byteOffset: 0, byteLength: 8 },
          { buffer: 0, byteOffset: 8, byteLength: 8 },
        ],
        images: [
          { bufferView: 0, mimeType: 'image/png' },
          { bufferView: 1, mimeType: 'image/png' }, // Unused by source.textures
          {/* Texture.WHITE fallback */},
        ],
      },
      buffers: [buffer],
    });

    const material = new MockMaterial3D();
    const mesh = new MockMesh3D();
    let capturedSource: MockScene3DSource | null = null;
    mockParseGltf.mockImplementation(
      async (_json: unknown, _buffers: unknown, textures: MockTexture[]) => {
        // Source only references textures[0] and Texture.WHITE fallback textures[2],
        // leaving textures[1] untracked by source.textures.
        capturedSource = new MockScene3DSource(
          [textures[0], textures[2]],
          [material],
          [mesh]
        );
        return capturedSource;
      }
    );

    await workerSelf.onmessage!({
      data: {
        type: 'RENDER_MODEL',
        resourceUrl: 'https://example.com/model.glb',
        resourceData: buffer,
        modelUrl: 'https://example.com/model.glb',
      },
    });

    expect(createdBitmaps).toHaveLength(2);
    expect(createdBitmaps[0].close).toHaveBeenCalledTimes(1);
    expect(createdBitmaps[1].close).toHaveBeenCalledTimes(1);
    expect(MockTexture.WHITE.destroyed).toBe(false);
    expect(MockTexture.WHITE.destroy).not.toHaveBeenCalled();
    expect(material.destroyed).toBe(true);
    expect(capturedSource!.destroyed).toBe(true);
    expect(mockPostMessage).toHaveBeenCalledWith({
      type: 'RENDER_COMPLETE',
      resourceUrl: 'https://example.com/model.glb',
      screenshot: 'blob:mock-preview',
    });
  });

  it('disposes source and loaded textures if Model3D rendering fails with empty bounds', async () => {
    const buffer = new ArrayBuffer(16);
    mockDecodeModel3DData.mockResolvedValue({
      json: {
        bufferViews: [{ buffer: 0, byteOffset: 0, byteLength: 8 }],
        images: [{ bufferView: 0, mimeType: 'image/png' }],
      },
      buffers: [buffer],
    });
    let capturedSource: MockScene3DSource | null = null;
    mockParseGltf.mockImplementation(
      async (_json: unknown, _buffers: unknown, textures: MockTexture[]) => {
        capturedSource = new MockScene3DSource(textures, [], []);
        return capturedSource;
      }
    );

    await workerSelf.onmessage!({
      data: {
        type: 'RENDER_MODEL',
        resourceUrl: 'https://example.com/empty.glb',
        resourceData: buffer,
        modelUrl: 'https://example.com/empty.glb',
      },
    });

    expect(createdBitmaps).toHaveLength(1);
    expect(createdBitmaps[0].close).toHaveBeenCalledTimes(1);
    expect(capturedSource!.destroyed).toBe(true);
    expect(mockPostMessage).toHaveBeenCalledWith(
      expect.objectContaining({
        type: 'RENDER_ERROR',
        resourceUrl: 'https://example.com/empty.glb',
      })
    );
  });
});
