import { type SerializedExtension } from '../../Utils/GDevelopServices/Extension';

export type EventsFunctionsExtensionOpener = {
  chooseEventsFunctionExtensionFile: () => Promise<Array<File | string>>;
  readEventsFunctionExtensionFile: (
    filepath: File | string
  ) => Promise<SerializedExtension>;
  chooseAssetPackFile: () => Promise<File | string | null>;
  readAssetPackFile: (filepath: File | string) => Promise<Blob>;
};

export type EventsFunctionsExtensionWriter = {
  chooseEventsFunctionExtensionFile: (
    extensionName?: string
  ) => Promise<string | null | undefined>;
  writeSerializedObject: (
    serializedObject: Record<string, unknown>,
    filepath: string
  ) => Promise<void>;
};
