import {
  openFilesPicker,
  openFilePicker,
  readJSONFile,
} from '../../Utils/FileSystem';
import { type SerializedExtension } from '../../Utils/GDevelopServices/Extension';
import optionalRequire from '../../Utils/OptionalRequire';
const fs = optionalRequire('fs');

export default class LocalEventsFunctionsExtensionOpener {
  static chooseEventsFunctionExtensionFile = (): Promise<Array<string>> => {
    return openFilesPicker({
      title: 'Import extensions into the project',
      properties: ['openFile', 'multiSelections'],
      message: 'Choose extension files to import (.json file)',
      filters: [
        {
          name: 'GDevelop 5 "events based" extension',
          extensions: ['json'],
        },
      ],
    }).then((filePaths) => filePaths);
  };

  static readEventsFunctionExtensionFile = (
    filepath: File | string
  ): Promise<SerializedExtension> => {
    if (typeof filepath !== 'string') {
      return Promise.reject(new Error('Given filepath is not a string.'));
    }
    return readJSONFile(filepath) as Promise<SerializedExtension>;
  };

  static chooseAssetPackFile = (): Promise<string | null> => {
    return openFilePicker({
      title: 'Import an asset pack',
      properties: ['openFile'],
      message: 'Choose an asset pack files to import (.gdo file)',
      filters: [
        {
          name: 'GDevelop 5 asset pack',
          extensions: ['gdo'],
        },
      ],
    }).then((filePath) => filePath);
  };

  static readAssetPackFile = async (filepath: File | string): Promise<Blob> => {
    if (typeof filepath !== 'string') {
      throw new Error('Given filepath is not a string.');
    }
    const buffer = await fs.promises.readFile(filepath);
    return new Blob([new Uint8Array(buffer)]);
  };
}
