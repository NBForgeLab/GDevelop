declare global {
  var GD_STARTUP_TIMES: Array<[string, number]> | undefined;
  var initializeGDevelopJs:
    | ((options?: {
        wasmBinary?: Uint8Array | Buffer;
        locateFile?: (path: string, prefix: string) => string;
      }) => Promise<libGDevelop>)
    | undefined;
  var PIXI: typeof import('pixi.js-legacy') | undefined;
}

export {};
