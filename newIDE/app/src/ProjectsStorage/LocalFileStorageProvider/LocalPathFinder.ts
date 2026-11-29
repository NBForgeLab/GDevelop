import generateName from '../../Utils/NewNameGenerator';
import optionalRequire from '../../Utils/OptionalRequire';
const path = optionalRequire('path');
var fs = optionalRequire('fs-extra');

const findEmptyPath = (basePath: string) => {
  if (!path) return basePath;

  const folderName = generateName('My project', (name) => {
    try {
      fs.accessSync(path.join(basePath, name));
    } catch {
      return false;
    }
    return true;
  });

  return path.join(basePath, folderName);
};

type ElectronAppLike = {
  getPath: (name: 'documents' | 'home') => string;
};

/**
 * Returns the default workspace folder from the Documents folder or the Home folder
 */
export const findDefaultFolder = (electronApp: ElectronAppLike): string => {
  let documentsPath = '';
  try {
    documentsPath = electronApp.getPath('documents');
  } catch {
    // A user may not have the Documents folder defined on Windows.
    documentsPath = electronApp.getPath('home');
  }
  return path.join(documentsPath, 'GDevelop projects');
};

/**
 * Returns the current workspace with a generated project name
 */
export const findEmptyPathInWorkspaceFolder = (
  electronApp: ElectronAppLike,
  defaultFolder: string | null
): string => {
  const folder =
    defaultFolder === null ? findDefaultFolder(electronApp) : defaultFolder;
  return findEmptyPath(folder);
};
