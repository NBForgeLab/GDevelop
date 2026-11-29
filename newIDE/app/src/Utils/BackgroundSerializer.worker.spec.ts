// Run the classic worker script with its real message handler and an isolated heap.
import fs from 'fs';
import path from 'path';
import vm from 'vm';
import { transformSync } from 'esbuild';

const rawWorkerSource = fs.readFileSync(
  path.join(__dirname, 'BackgroundSerializer.worker.ts'),
  'utf8'
);
const { code: workerSource } = transformSync(rawWorkerSource, {
  loader: 'ts',
  format: 'iife',
});

type MockWorkerGd = {
  _malloc: (size: number) => number;
  _free?: jest.Mock;
  HEAPU8: Uint8Array;
  BinarySerializer?: {
    deserializeBinarySnapshot: () => { ptr: number; delete: jest.Mock };
  };
  Serializer?: {
    toJSON: () => string;
  };
};

async function runWorkerSave(gd: MockWorkerGd) {
  const self: {
    postMessage: jest.Mock;
    onmessage?: (event: {
      data: {
        type: string;
        binary: Uint8Array;
        requestId: number;
      };
    }) => Promise<void>;
  } = { postMessage: jest.fn() };
  vm.runInNewContext(workerSource, {
    self,
    Uint8Array,
    importScripts: () => {},
    initializeGDevelopJs: async () => gd,
  });
  if (!self.onmessage) {
    throw new Error('Worker did not register self.onmessage.');
  }
  await self.onmessage({
    data: {
      type: 'SERIALIZE_TO_JSON',
      binary: Uint8Array.of(1),
      requestId: 1,
    },
  });
  return self.postMessage.mock.calls[0][0];
}

describe('background serializer worker resource ownership', () => {
  it('rejects allocation failure before writing to the heap', async () => {
    const gd: MockWorkerGd = { _malloc: () => 0, HEAPU8: new Uint8Array(8) };
    const reply = await runWorkerSave(gd);
    expect(reply.type).toBe('ERROR');
    expect(gd.HEAPU8[0]).toBe(0);
  });

  it('frees the worker input when deserialization throws', async () => {
    const gd: MockWorkerGd = {
      _malloc: () => 4,
      _free: jest.fn(),
      HEAPU8: new Uint8Array(8),
      BinarySerializer: {
        deserializeBinarySnapshot() {
          throw new Error('Read failed');
        },
      },
    };
    expect((await runWorkerSave(gd)).message).toBe('Read failed');
    expect(gd._free?.mock.calls).toEqual([[4]]);
  });

  it('releases the decoded element when JSON conversion throws', async () => {
    const element = { ptr: 8, delete: jest.fn() };
    const gd: MockWorkerGd = {
      _malloc: () => 4,
      _free: jest.fn(),
      HEAPU8: new Uint8Array(8),
      BinarySerializer: { deserializeBinarySnapshot: () => element },
      Serializer: {
        toJSON() {
          throw new Error('Conversion failed');
        },
      },
    };
    expect((await runWorkerSave(gd)).message).toBe('Conversion failed');
    expect(element.delete).toHaveBeenCalledTimes(1);
  });
});

async function resolveWorkerAssetUrls({
  workerLocationHref,
  baseUrl,
}: {
  workerLocationHref: string;
  baseUrl?: string;
}): Promise<{ scriptUrl: string; wasmUrl: string }> {
  let scriptUrl = '';
  let wasmUrl = '';
  const self: {
    location?: { href: string };
    postMessage: jest.Mock;
    onmessage?: (event: {
      data: {
        type: string;
        binary: Uint8Array;
        requestId: number;
        versionWithHash: string;
        baseUrl?: string;
      };
    }) => Promise<void>;
  } = {
    location: { href: workerLocationHref },
    postMessage: jest.fn(),
  };

  vm.runInNewContext(workerSource, {
    self,
    URL,
    Uint8Array,
    importScripts: (url: string) => {
      scriptUrl = url;
    },
    initializeGDevelopJs: async (options?: {
      locateFile?: (filePath: string, prefix: string) => string;
    }) => {
      wasmUrl = options?.locateFile ? options.locateFile('libGD.wasm', '') : '';
      return {
        _malloc: () => 4,
        _free: jest.fn(),
        HEAPU8: new Uint8Array(8),
        BinarySerializer: {
          deserializeBinarySnapshot: () => ({ ptr: 8, delete: jest.fn() }),
        },
        Serializer: { toJSON: () => '{}' },
      };
    },
  });

  if (!self.onmessage) {
    throw new Error('Worker did not register self.onmessage.');
  }

  await self.onmessage({
    data: {
      type: 'SERIALIZE_TO_JSON',
      binary: Uint8Array.of(1),
      requestId: 1,
      versionWithHash: 'v1',
      baseUrl,
    },
  });

  return { scriptUrl, wasmUrl };
}

describe('background serializer worker asset URL resolution', () => {
  it('resolves against explicit subpath baseUrl', async () => {
    const urls = await resolveWorkerAssetUrls({
      workerLocationHref:
        'https://example.com/editor/assets/BackgroundSerializer.worker-abc.js',
      baseUrl: 'https://example.com/editor/',
    });
    expect(urls).toEqual({
      scriptUrl: 'https://example.com/editor/libGD.js?cache-buster=v1',
      wasmUrl: 'https://example.com/editor/libGD.wasm?cache-buster=v1',
    });
  });

  it('resolves against explicit file:// baseUrl', async () => {
    const urls = await resolveWorkerAssetUrls({
      workerLocationHref:
        'file:///app/www/assets/BackgroundSerializer.worker-abc.js',
      baseUrl: 'file:///app/www/',
    });
    expect(urls).toEqual({
      scriptUrl: 'file:///app/www/libGD.js?cache-buster=v1',
      wasmUrl: 'file:///app/www/libGD.wasm?cache-buster=v1',
    });
  });

  it('falls back cleanly from built /assets/ worker location', async () => {
    const urls = await resolveWorkerAssetUrls({
      workerLocationHref:
        'https://example.com/editor/assets/BackgroundSerializer.worker-abc.js',
    });
    expect(urls).toEqual({
      scriptUrl: 'https://example.com/editor/libGD.js?cache-buster=v1',
      wasmUrl: 'https://example.com/editor/libGD.wasm?cache-buster=v1',
    });
  });

  it('falls back cleanly from Vite dev classic worker location', async () => {
    const urls = await resolveWorkerAssetUrls({
      workerLocationHref:
        'http://127.0.0.1:3000/@gdevelop-classic-worker/src/Utils/BackgroundSerializer.worker.ts',
    });
    expect(urls).toEqual({
      scriptUrl: 'http://127.0.0.1:3000/libGD.js?cache-buster=v1',
      wasmUrl: 'http://127.0.0.1:3000/libGD.wasm?cache-buster=v1',
    });
  });
});
