/*
 * GDevelop JS Platform
 * Copyright 2013-present Florian Rival (Florian.Rival@gmail.com). All rights reserved.
 * This project is released under the MIT License.
 */
namespace gdjs {
  /**
   * A cache of resources that helps ensuring that files are only downloaded
   * once.
   * @category Resources
   */
  export class ResourceCache<C> {
    private _nameToContent = new Map<string, C>();
    private _fileToContent = new Map<string, C>();
    private _nameToFile = new Map<string, string>();
    private _fileToNames = new Map<string, Set<string>>();

    constructor() {}

    private _trackAlias(name: string, file: string): void {
      const previousFile = this._nameToFile.get(name);
      if (previousFile !== undefined && previousFile !== file) {
        this._untrackAlias(name, previousFile);
      }
      this._nameToFile.set(name, file);
      let namesForFile = this._fileToNames.get(file);
      if (!namesForFile) {
        namesForFile = new Set<string>();
        this._fileToNames.set(file, namesForFile);
      }
      namesForFile.add(name);
    }

    private _untrackAlias(
      name: string,
      file: string,
      removedContent?: C
    ): void {
      this._nameToFile.delete(name);
      const namesForFile = this._fileToNames.get(file);
      if (!namesForFile) {
        return;
      }
      namesForFile.delete(name);
      if (namesForFile.size === 0) {
        this._fileToNames.delete(file);
        this._fileToContent.delete(file);
        return;
      }
      // Keep _fileToContent aligned with remaining active aliases if the removed
      // alias pointed to a replaced entry.
      if (
        removedContent !== undefined &&
        this._fileToContent.get(file) === removedContent
      ) {
        let replacement: C | undefined;
        for (const remainingName of namesForFile) {
          const candidate = this._nameToContent.get(remainingName);
          if (candidate === removedContent) {
            return;
          }
          if (replacement === undefined && candidate !== undefined) {
            replacement = candidate;
          }
        }
        if (replacement !== undefined) {
          this._fileToContent.set(file, replacement);
        } else {
          this._fileToContent.delete(file);
        }
      }
    }

    /**
     * Gives a fast access to asset content when they were pre-loaded and
     * on-the-fly loading is not allowed.
     */
    getFromName(name: string): C | null {
      return this._nameToContent.get(name) || null;
    }

    get(resource: ResourceData): C | null {
      let existingContent = this._nameToContent.get(resource.name);
      if (existingContent) {
        return existingContent;
      }
      // When several assets use the same file, it avoids to download it again.
      existingContent = this._fileToContent.get(resource.file);
      if (existingContent) {
        this._nameToContent.set(resource.name, existingContent);
        this._trackAlias(resource.name, resource.file);
        return existingContent;
      }
      return null;
    }

    set(resource: ResourceData, content: C) {
      this._nameToContent.set(resource.name, content);
      this._fileToContent.set(resource.file, content);
      this._trackAlias(resource.name, resource.file);
    }

    /**
     * Delete a resource from the cache.
     * @returns `true` if no remaining resource alias references the deleted content.
     */
    delete(resource: ResourceData): boolean {
      const content = this._nameToContent.get(resource.name);
      if (content === undefined) {
        return false;
      }
      this._nameToContent.delete(resource.name);
      const trackedFile = this._nameToFile.get(resource.name) ?? resource.file;
      this._untrackAlias(resource.name, trackedFile, content);

      for (const remainingContent of this._nameToContent.values()) {
        if (remainingContent === content) {
          return false;
        }
      }
      return true;
    }

    clear() {
      this._nameToContent.clear();
      this._fileToContent.clear();
      this._nameToFile.clear();
      this._fileToNames.clear();
    }

    getValues(): Set<C> {
      const values = new Set<C>();
      for (const value of this._nameToContent.values()) {
        values.add(value);
      }
      for (const value of this._fileToContent.values()) {
        values.add(value);
      }
      return values;
    }
  }
}
