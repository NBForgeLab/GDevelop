import VersionMetadata from '../Version/VersionMetadata';
import { copyBinarySnapshot } from './copyBinarySnapshot';
import { createBackgroundSerializerWorker } from './BackgroundSerializerWorkerFactory';
import { isPlainRecord } from './SafeExtractor';

const gd: libGDevelop = (global as typeof globalThis & { gd: libGDevelop }).gd;

type BackgroundSerializerWorkerOutMessage =
  | { type: 'DONE'; requestId: number; result: unknown }
  | { type: 'ERROR'; requestId: number; message: string };

let serializerWorker: Worker | null = null;
let nextRequestId = 1;
const pendingRequests: Map<
  number,
  { resolve: (result: unknown) => void; reject: (error: Error) => void }
> = new Map();

const log = (message: string) => {
  console.log(`[BackgroundSerializer] ${message}`);
};

const getAppBaseUrl = (): string | undefined => {
  const rawBase =
    (typeof document !== 'undefined' && document.baseURI) ||
    (typeof window !== 'undefined' &&
      window.location &&
      window.location.href) ||
    '';
  if (!rawBase) {
    return undefined;
  }
  try {
    return new URL('./', rawBase).href;
  } catch {
    return undefined;
  }
};

const getOrCreateBackgroundSerializerWorker = (): Worker => {
  if (serializerWorker) {
    return serializerWorker;
  }

  serializerWorker = createBackgroundSerializerWorker();

  // Set up message handler
  serializerWorker.onmessage = (
    event: MessageEvent<BackgroundSerializerWorkerOutMessage>
  ) => {
    const data = event.data;

    const pending = pendingRequests.get(data.requestId);
    if (!pending) {
      console.warn(
        `[BackgroundSerializer] Received message for unknown request ID #${data.requestId}.`
      );
      return;
    }
    pendingRequests.delete(data.requestId);

    if (data.type === 'DONE') {
      pending.resolve(data.result);
      return;
    }
    pending.reject(new Error(data.message || 'Unknown error'));
  };

  serializerWorker.onerror = (error) => {
    console.error('[BackgroundSerializer] Worker sent an error.', error);
  };

  return serializerWorker;
};

const sendMessageToBackgroundSerializerWorker = (message: {
  type: 'SERIALIZE_TO_JSON' | 'SERIALIZE_TO_JS_OBJECT';
  binary: Uint8Array;
  versionWithHash: string;
  baseUrl?: string;
}): Promise<unknown> => {
  const worker = getOrCreateBackgroundSerializerWorker();

  return new Promise((resolve, reject) => {
    const requestId = nextRequestId++;
    pendingRequests.set(requestId, { resolve, reject });
    worker.postMessage({ ...message, requestId });
  });
};

export function serializeInBackground(
  type: 'SERIALIZE_TO_JSON',
  serializable: gdSerializable
): Promise<string>;
export function serializeInBackground(
  type: 'SERIALIZE_TO_JS_OBJECT',
  serializable: gdSerializable
): Promise<Record<string, unknown>>;
export function serializeInBackground(
  type: 'SERIALIZE_TO_JSON' | 'SERIALIZE_TO_JS_OBJECT',
  serializable: gdSerializable
): Promise<string | Record<string, unknown>>;
export async function serializeInBackground(
  type: 'SERIALIZE_TO_JSON' | 'SERIALIZE_TO_JS_OBJECT',
  serializable: gdSerializable
): Promise<string | Record<string, unknown>> {
  const startTime = Date.now();
  const element = new gd.SerializerElement();
  let serializeToEndTime: number;
  let binaryBuffer: Uint8Array;
  try {
    if (!serializable.serializeTo) {
      throw new Error('Serializable object does not expose serializeTo.');
    }
    serializable.serializeTo(element);
    serializeToEndTime = Date.now();
    binaryBuffer = copyBinarySnapshot(element);
  } finally {
    element.delete();
  }

  const binaryBufferEndTime = Date.now();
  log(
    `Spent ${binaryBufferEndTime - startTime}ms on main thread (including ${
      serializeToEndTime - startTime
    }ms for SerializerElement serialization and ${
      binaryBufferEndTime - serializeToEndTime
    }ms for BinaryBuffer preparation).`
  );

  const result = await sendMessageToBackgroundSerializerWorker({
    type,
    binary: binaryBuffer,
    versionWithHash: VersionMetadata.versionWithHash,
    baseUrl: getAppBaseUrl(),
  });

  const workerPromiseEndTime = Date.now();
  log(
    `The worker returned in ${workerPromiseEndTime - binaryBufferEndTime}ms.`
  );

  if (type === 'SERIALIZE_TO_JSON') {
    if (typeof result !== 'string') {
      throw new Error(
        '[BackgroundSerializer] Expected string result for SERIALIZE_TO_JSON.'
      );
    }
    return result;
  }

  if (!isPlainRecord(result)) {
    throw new Error(
      '[BackgroundSerializer] Expected object result for SERIALIZE_TO_JS_OBJECT.'
    );
  }
  return result;
}

export const serializeToJSONInBackground = async (
  serializable: gdSerializable
): Promise<string> => {
  return serializeInBackground('SERIALIZE_TO_JSON', serializable);
};

export const serializeToJSObjectInBackground = async (
  serializable: gdSerializable
): Promise<Record<string, unknown>> => {
  return serializeInBackground('SERIALIZE_TO_JS_OBJECT', serializable);
};
