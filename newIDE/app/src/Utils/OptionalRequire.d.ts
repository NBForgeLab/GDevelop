type NodeFsModule = typeof import('fs');
type NodePathModule = typeof import('path');
type NodeOsModule = typeof import('os');
type NodeProcessModule = typeof import('process') & {
  getSystemVersion?: () => string;
};
type NodeModuleModule = typeof import('module') & {
  _load?: (request: string, parent: unknown, isMain: boolean) => unknown;
};

interface FsExtraModule extends NodeFsModule {
  ensureDir(dir: string): Promise<void>;
  ensureDirSync(dir: string): void;
  emptyDirSync(dir: string): void;
  mkdirsSync(dir: string): void;
  copySync(src: string, dest: string): void;
  outputFileSync(file: string, data: string | NodeJS.ArrayBufferView): void;
  removeSync(path: string): void;
  writeFile: NodeFsModule['writeFile'] &
    ((file: string, data: string | NodeJS.ArrayBufferView) => Promise<void>);
}

interface ArchiverArchive {
  pointer(): number;
  on(event: string, listener: (err: unknown) => void): this;
  pipe(destination: NodeJS.WritableStream): NodeJS.WritableStream;
  directory(dirpath: string, destpath: string | false): this;
  finalize(): Promise<void>;
}

interface ElectronShell {
  openExternal(url: string): Promise<void>;
  openPath(path: string): Promise<string>;
  showItemInFolder(fullPath: string): void;
}

interface ElectronDialog {
  showOpenDialog(
    browserWindow: ElectronBrowserWindow,
    options: Record<string, unknown>
  ): Promise<{ canceled: boolean; filePaths: Array<string> }>;
  showSaveDialog(
    browserWindow: ElectronBrowserWindow,
    options: Record<string, unknown>
  ): Promise<{ canceled: boolean; filePath?: string }>;
  showSaveDialogSync(
    browserWindow: ElectronBrowserWindow | null,
    options: Record<string, unknown>
  ): string | undefined;
  showMessageBoxSync(
    browserWindow: ElectronBrowserWindow,
    options: Record<string, unknown>
  ): number;
}

interface ElectronBrowserWindow {
  id: number;
  setTitle(title: string): void;
  setBounds(bounds: {
    x: number;
    y: number;
    width: number;
    height: number;
  }): void;
  showInactive(): void;
  setAlwaysOnTop(flag: boolean): void;
  isFocused(): boolean;
  hide(): void;
  close(): void;
  isFullScreen(): boolean;
  on(event: string, listener: (...args: Array<never>) => void): this;
}

interface ElectronApp {
  quit(): void;
  getPath(
    name:
      | 'home'
      | 'appData'
      | 'userData'
      | 'sessionData'
      | 'temp'
      | 'exe'
      | 'module'
      | 'desktop'
      | 'documents'
      | 'downloads'
      | 'music'
      | 'pictures'
      | 'videos'
      | 'recent'
      | 'logs'
      | 'crashDumps'
  ): string;
  getAppPath(): string;
  getGPUInfo(infoType: 'basic' | 'complete'): Promise<unknown>;
  on(event: string, listener: (...args: Array<never>) => void): this;
  removeListener(
    event: string,
    listener: (...args: Array<never>) => void
  ): void;
}

interface ElectronScreen {
  getDisplayMatching(rect: {
    x: number;
    y: number;
    width: number;
    height: number;
  }): { scaleFactor: number };
}

interface ElectronMenu {
  popup(options?: {
    window?: ElectronBrowserWindow;
    x?: number;
    y?: number;
    async?: boolean;
  }): void;
}

interface ElectronIpcRenderer {
  invoke(
    channel:
      | 'mcp-live-server-get-status'
      | 'mcp-live-server-set-enabled'
      | 'mcp-live-server-reset-token',
    ...args: Array<unknown>
  ): Promise<
    | import('../LiveMcpServer/LiveMcpServerContext').LiveMcpServerStatus
    | null
    | undefined
  >;
  invoke(
    channel: 'install-cli-in-path'
  ): Promise<import('./InstallCliInPath').InstallCliInPathResult>;
  invoke(channel: 'cli-read-stdin'): Promise<string>;
  invoke(
    channel: 'local-filesystem-watcher-setup',
    folderPath: string,
    optionsJson: string
  ): Promise<string>;
  invoke(
    channel: 'piskel-load' | 'yarn-load' | 'jfxr-load',
    input: import('../ResourcesList/ResourceExternalEditor').ExternalEditorInput
  ): Promise<
    | import('../ResourcesList/ResourceExternalEditor').ExternalEditorOutput
    | null
    | undefined
  >;
  invoke<T = unknown>(channel: string, ...args: Array<unknown>): Promise<T>;
  send(channel: string, ...args: Array<unknown>): void;
  sendSync(channel: 'clipboard-read-text'): string;
  sendSync(channel: string, ...args: Array<unknown>): unknown;
  on(channel: string, listener: (...args: Array<never>) => void): void;
  removeListener(
    channel: string,
    listener: (...args: Array<never>) => void
  ): void;
  removeAllListeners(channel: string): void;
}

interface ElectronModule {
  ipcRenderer: ElectronIpcRenderer;
  shell: ElectronShell;
}

interface ElectronRemoteModule {
  dialog: ElectronDialog;
  shell: ElectronShell;
  app: ElectronApp;
  screen: ElectronScreen;
  process: NodeProcessModule;
  Menu: {
    buildFromTemplate(
      template: Array<import('../UI/Menu/Menu').MenuItemTemplate>
    ): ElectronMenu;
  };
  BrowserWindow: {
    getFocusedWindow(): ElectronBrowserWindow | null;
  };
  getCurrentWindow(): ElectronBrowserWindow;
  getGlobal(name: 'args'): import('./Window').AppArguments;
  getGlobal(name: string): unknown;
  require(moduleName: 'electron-is-dev'): boolean;
  require(moduleName: 'electron-editor-context-menu'): () => ElectronMenu;
  require<T = unknown>(moduleName: string): T;
}

function optionalRequire(
  moduleName: 'fs',
  config?: { rethrowException?: boolean }
): NodeFsModule;
function optionalRequire(
  moduleName: 'fs-extra',
  config?: { rethrowException?: boolean }
): FsExtraModule;
function optionalRequire(
  moduleName: 'path',
  config?: { rethrowException?: boolean }
): NodePathModule;
function optionalRequire(
  moduleName: 'os',
  config?: { rethrowException?: boolean }
): NodeOsModule;
function optionalRequire(
  moduleName: 'process',
  config?: { rethrowException?: boolean }
): NodeProcessModule;
function optionalRequire(
  moduleName: 'module',
  config?: { rethrowException?: boolean }
): NodeModuleModule;
function optionalRequire(
  moduleName: 'archiver',
  config?: { rethrowException?: boolean }
): optionalRequire.ArchiverFactory;
function optionalRequire(
  moduleName: 'glob',
  config?: { rethrowException?: boolean }
): optionalRequire.GlobFunction;
function optionalRequire(
  moduleName: 'electron',
  config?: { rethrowException?: boolean }
): ElectronModule;
function optionalRequire(
  moduleName: '@electron/remote',
  config?: { rethrowException?: boolean }
): ElectronRemoteModule;
function optionalRequire<T = unknown>(
  moduleName: string,
  config?: { rethrowException?: boolean }
): T;

namespace optionalRequire {
  export type ArchiverFactory = (
    format: 'zip',
    options?: { zlib?: { level?: number } }
  ) => ArchiverArchive;

  export type GlobFunction = (
    pattern: string,
    callback: (error: Error | null, matches: Array<string>) => void
  ) => void;
}

export = optionalRequire;
