interface FolderOrItem<T extends FolderOrItem<T>> {
  getChildrenCount(): number;
  getChildAt(index: number): T;
  isFolder(): boolean;
  removeFolderChild(childToRemove: T): void;
}

interface FolderWithParent<
  T extends FolderWithParent<T>,
> extends FolderOrItem<T> {
  getParent(): T;
}

interface FolderOrItemForGetOrCreate<T extends FolderOrItemForGetOrCreate<T>> {
  getOrCreateChildFolder(name: string): T;
}

export const getOrCreateChildFolder = <T extends FolderOrItemForGetOrCreate<T>>(
  folder: T,
  pathElements: Array<string>
): T => {
  let subFolder = folder;
  for (const pathElement of pathElements) {
    subFolder = subFolder.getOrCreateChildFolder(pathElement);
  }
  return subFolder;
};

export const removeSubFolders = <T extends FolderOrItem<T>>(
  folder: T
): void => {
  // Go backward to avoid the indexes to shift when a child is removed.
  for (let index = folder.getChildrenCount() - 1; index >= 0; index--) {
    const child = folder.getChildAt(index);
    if (child.isFolder()) {
      removeSubFolders(child);
      folder.removeFolderChild(child);
    }
  }
};

/**
 * Remove a folder from its parent, with its sub folders. The folder must not
 * hold any item anymore: it can only be removed once empty.
 */
export const removeFolderAndSubFolders = <T extends FolderWithParent<T>>(
  folder: T
): void => {
  removeSubFolders(folder);
  folder.getParent().removeFolderChild(folder);
};
