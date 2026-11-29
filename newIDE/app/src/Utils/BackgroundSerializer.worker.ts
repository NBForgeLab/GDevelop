declare function importScripts(...urls: string[]): void;
declare function initializeGDevelopJs(options?: {
  locateFile?: (path: string, prefix: string) => string;
}): Promise<libGDevelop>;

type BackgroundSerializerWorkerInMessage = {
  type?: string;
  binary?: Uint8Array | ArrayBuffer;
  requestId?: number;
  versionWithHash?: string;
  baseUrl?: string;
};

let modulePromise: Promise<libGDevelop> | null = null;

const log = (message: string) => {
  console.log(`[BackgroundSerializerWorker] ${message}`);
};

const getErrorMessage = (error: unknown): string => {
  if (error instanceof Error) {
    return error.message;
  }
  if (
    error &&
    typeof error === 'object' &&
    'message' in error &&
    typeof (error as { message: unknown }).message === 'string'
  ) {
    return (error as { message: string }).message;
  }
  return String(error);
};

const resolveAssetUrl = (assetPath: string, baseUrl?: string): string => {
  const normalizedPath = assetPath.replace(/^\/+/, '');
  if (typeof URL === 'function') {
    if (baseUrl) {
      return new URL(normalizedPath, baseUrl).href;
    }
    const workerHref =
      typeof self !== 'undefined' && self.location ? self.location.href : '';
    if (workerHref) {
      if (workerHref.includes('/@gdevelop-classic-worker/')) {
        return new URL(`/${normalizedPath}`, workerHref).href;
      }
      if (/\/assets\/[^/]+$/.test(workerHref)) {
        return new URL(`../${normalizedPath}`, workerHref).href;
      }
      return new URL(normalizedPath, workerHref).href;
    }
  }
  return `/${normalizedPath}`;
};

const getLibGDevelop = (
  versionWithHash?: string,
  baseUrl?: string
): Promise<libGDevelop> => {
  if (modulePromise) return modulePromise;

  modulePromise = new Promise<libGDevelop>((resolve, reject) => {
    try {
      const url = resolveAssetUrl(
        `libGD.js?cache-buster=${versionWithHash}`,
        baseUrl
      );
      // Load libGD.js in the worker context.
      importScripts(url);

      if (typeof initializeGDevelopJs !== 'function') {
        reject(new Error('Missing initializeGDevelopJs in worker'));
        return;
      }

      initializeGDevelopJs({
        // Override the resolved URL for the .wasm file,
        // to ensure a new version is fetched when the version changes.
        locateFile: (path: string, _prefix: string) => {
          // This function is called by Emscripten to locate the .wasm file only.
          // Resolve relative to the app root rather than the worker script subdirectory.
          return resolveAssetUrl(
            `${path}?cache-buster=${versionWithHash}`,
            baseUrl
          );
        },
      })
        .then((module) => {
          resolve(module);
        })
        .catch(reject);
    } catch (error) {
      reject(error);
      return;
    }
  }).catch((error) => {
    modulePromise = null;
    throw error;
  });

  return modulePromise;
};

const unserializeBinarySnapshotToJson = (
  gd: libGDevelop,
  binary: Uint8Array | ArrayBuffer
): string => {
  const binaryArray =
    binary instanceof Uint8Array ? binary : new Uint8Array(binary);
  const binarySize = binaryArray.byteLength || binaryArray.length;

  // Allocate memory in Emscripten heap and copy binary data
  const binaryPtr = gd._malloc(binarySize);
  if (!binaryPtr) throw new Error('Failed to allocate binary snapshot buffer.');

  let element: gdSerializerElement;
  try {
    gd.HEAPU8.set(binaryArray, binaryPtr);
    element = gd.BinarySerializer.deserializeBinarySnapshot(
      binaryPtr,
      binarySize
    );
  } finally {
    gd._free(binaryPtr);
  }

  if (element.ptr === 0) {
    throw new Error('Failed to deserialize binary snapshot.');
  }

  try {
    return gd.Serializer.toJSON(element);
  } finally {
    element.delete();
  }
};

self.onmessage = async (
  event: MessageEvent<BackgroundSerializerWorkerInMessage>
) => {
  const { type, binary, requestId, versionWithHash, baseUrl } =
    event.data || {};

  const startTime = Date.now();

  log(`Request #${requestId} received (${type}).`);
  if (type !== 'SERIALIZE_TO_JSON' && type !== 'SERIALIZE_TO_JS_OBJECT') return;

  try {
    const gd = await getLibGDevelop(versionWithHash, baseUrl);
    if (!binary) {
      throw new Error('Missing binary payload.');
    }

    const json = unserializeBinarySnapshotToJson(gd, binary);
    const result = type === 'SERIALIZE_TO_JSON' ? json : JSON.parse(json);

    log(`Request #${requestId} done in ${Date.now() - startTime}ms.`);

    self.postMessage({
      type: 'DONE',
      result,
      requestId,
      duration: Date.now() - startTime,
    });
  } catch (error) {
    self.postMessage({
      type: 'ERROR',
      requestId,
      message: getErrorMessage(error),
    });
  }
};

const BackgroundSerializerWorkerConstructor = null as unknown as {
  new (): Worker;
};
export default BackgroundSerializerWorkerConstructor;
