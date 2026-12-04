import optionalRequire from '../Utils/OptionalRequire';
import newNameGenerator from '../Utils/NewNameGenerator';
import withTemporaryResource from '../Utils/WithTemporaryResource';
import { toNewGdMapStringString } from '../Utils/MapStringString';
const fs = optionalRequire('fs');
const path = optionalRequire('path');
const gd: libGDevelop = global.gd;

export const createOrUpdateResource = (
  project: gdProject,
  newlyCreatedResource: gdResource,
  resourceName: string
) => {
  withTemporaryResource(newlyCreatedResource, (resource) => {
    const resourcesManager = project.getResourcesManager();
    if (resourcesManager.hasResource(resourceName)) {
      resourcesManager.removeResource(resourceName);
    }
    resource.setFile(resourceName);
    resource.setName(resourceName);
    applyResourceDefaults(project, resource);
    resourcesManager.addResource(resource);
  });
};

/**
 * Get the local path of a resource. This works by asking the ResourcesLoader
 * for the resource URL, then stripping anything that is specific to a URL.
 */
/**
 * Get the absolute path on disk of a local resource. This is computed from
 * the resource file (not from the URL given by `ResourcesLoader`, which is
 * percent-encoded to be usable by the browser).
 */
export const getLocalResourceFullPath = (
  project: gdProject,
  resourceName: string
): string => {
  const resourcesManager = project.getResourcesManager();
  if (!resourcesManager.hasResource(resourceName)) return '';

  const resourceFile = resourcesManager.getResource(resourceName).getFile();
  if (!path || isURL(resourceFile)) return resourceFile;

  return path
    .resolve(path.dirname(project.getProjectFile()), resourceFile)
    .replace(/\\/g, '/');
};

export const isPathInProjectFolder = (
  project: gdProject,
  resourcePath: string
): boolean => {
  const projectPath = path.dirname(project.getProjectFile());
  return resourcePath.includes(projectPath);
};

export const copyAllToProjectFolder = (
  project: gdProject,
  resourcePaths: Array<string>,
  newToOldFilePaths: Map<string, string>
): Promise<Array<string>> => {
  if (!fs || !path) {
    return Promise.resolve(resourcePaths);
  }

  const projectPath = path.dirname(project.getProjectFile());

  return Promise.all(
    resourcePaths.map((resourcePath): Promise<string> => {
      if (isPathInProjectFolder(project, resourcePath)) {
        newToOldFilePaths.set(resourcePath, resourcePath);

        return Promise.resolve(resourcePath);
      }

      const resourceBasename = path.basename(resourcePath),
        fileExtension = path.extname(resourceBasename),
        fileNameWithoutExtension = path.basename(
          resourceBasename,
          fileExtension
        );

      const newFileNameWithoutExtension = newNameGenerator(
        fileNameWithoutExtension,
        (tentativeFileName) => {
          const tentativePath =
            path.join(projectPath, tentativeFileName) + fileExtension;
          return fs.existsSync(tentativePath);
        }
      );

      const resourceNewPath = path.join(
        projectPath,
        newFileNameWithoutExtension + fileExtension
      );

      return new Promise((resolve) => {
        fs.copyFile(resourcePath, resourceNewPath, (err: Error | null) => {
          if (err) {
            newToOldFilePaths.set(resourcePath, resourcePath);

            return resolve(resourcePath);
          }

          newToOldFilePaths.set(resourceNewPath, resourcePath);

          return resolve(resourceNewPath);
        });
      });
    })
  );
};

export const getResourceFilePathStatus = (
  project: gdProject,
  resourceName: string
): string => {
  if (!project.getResourcesManager().hasResource(resourceName)) return '';
  if (!fs) return '';

  const resourcePath = project
    .getResourcesManager()
    .getResource(resourceName)
    .getFile();
  if (isURL(resourcePath)) {
    // This is a URL resource: don't do any check.
    return '';
  } else {
    // This is a local resource. Check the file exists.
    const normalizedResourcePath = path.resolve(
      path.dirname(project.getProjectFile()),
      resourcePath
    );

    // The resource path doesn't exist
    if (!fs.existsSync(normalizedResourcePath)) return 'error';

    // The resource path is outside of the project folder
    if (!isPathInProjectFolder(project, normalizedResourcePath))
      return 'warning';

    // The resource path seems ok
    return '';
  }
};

export const applyResourceDefaults = (
  project: gdProject,
  newResource: gdResource
) => {
  if (newResource instanceof gd.ImageResource) {
    newResource.setSmooth(project.getScaleMode() !== 'nearest');
  }
};

export const withResourcesRenamer = (
  project: gdProject,
  resourceNewNames: {
    [key: string]: string;
  },
  exposeResources: (resourcesRenamer: gdResourcesRenamer) => void
) => {
  // The renamer copies the name map and borrows the project's resources manager.
  const renamer = withTemporaryResource(
    toNewGdMapStringString(resourceNewNames),
    (names) => new gd.ResourcesRenamer(project.getResourcesManager(), names)
  );
  withTemporaryResource(renamer, exposeResources);
};

/**
 * Refactor an entire project to rename a resource
 * @param project The project
 * @param resourceNewNames The map from old resource name to new resource name.
 */
export const renameResourcesInProject = (
  project: gdProject,
  resourceNewNames: {
    [key: string]: string;
  }
) => {
  withResourcesRenamer(project, resourceNewNames, (renamer) =>
    gd.ResourceExposer.exposeWholeProjectResources(project, renamer)
  );
};

/**
 * Give the filename for a resource to be written, adding the extension
 * unless the resource name already ends with it.
 */
export const getFilenameFromResourceNameAndExtension = (
  resourceName: string,
  extension: string | null | undefined
): string => {
  if (!extension) return resourceName;
  if (resourceName.toLowerCase().endsWith(extension.toLowerCase()))
    return resourceName;
  return resourceName + extension;
};

export const parseLocalFilePathOrExtensionFromMetadata = (
  resource: gdResource
): {
  localFilePath: string | null | undefined;
  extension: string | null | undefined;
} => {
  const metadataAsString = resource.getMetadata();
  if (metadataAsString) {
    try {
      const metadata = JSON.parse(metadataAsString);
      if (metadata && typeof metadata === 'object') {
        return {
          localFilePath:
            metadata.localFilePath && typeof metadata.localFilePath === 'string'
              ? metadata.localFilePath
              : null,
          extension:
            metadata.extension && typeof metadata.extension === 'string'
              ? metadata.extension
              : null,
        };
      }
    } catch {
      console.warn(
        'Malformed metadata for resource with name ' +
          resource.getName() +
          ' - ignoring it.'
      );
    }
  }

  return {
    localFilePath: null,
    extension: null,
  };
};

export const updateResourceJsonMetadata = (
  resource: gdResource,
  newMetadata: Record<string, unknown>
) => {
  const metadataAsString = resource.getMetadata();
  try {
    const existingMetadata = metadataAsString
      ? JSON.parse(metadataAsString)
      : {};
    resource.setMetadata(
      JSON.stringify({
        ...existingMetadata,
        ...newMetadata,
      })
    );
    return;
  } catch {
    // Ignore the error, the metadata is not valid JSON
    // so we'll just overwrite it entirely instead of merging it.
  }

  resource.setMetadata(JSON.stringify(newMetadata));
};

// Key under which the project-configurable custom resource properties
// (defined in gdevelop-settings.yaml) are stored inside the resource metadata
// JSON. Kept separate from other metadata keys (e.g. localFilePath) to avoid
// collisions.
export const RESOURCE_CUSTOM_PROPERTIES_METADATA_KEY =
  'resourceCustomProperties';

export type ResourceCustomPropertyValue = string | number | boolean;

/**
 * Returns the map of custom property values stored on a resource, or an empty
 * object if none are set or the metadata is malformed.
 */
export const getResourceCustomProperties = (
  resource: gdResource
): {
  [key: string]: ResourceCustomPropertyValue;
} => {
  const metadataAsString = resource.getMetadata();
  if (!metadataAsString) return {};
  try {
    const metadata = JSON.parse(metadataAsString);
    if (
      metadata &&
      typeof metadata === 'object' &&
      metadata[RESOURCE_CUSTOM_PROPERTIES_METADATA_KEY] &&
      typeof metadata[RESOURCE_CUSTOM_PROPERTIES_METADATA_KEY] === 'object'
    ) {
      return metadata[RESOURCE_CUSTOM_PROPERTIES_METADATA_KEY];
    }
  } catch {
    // Malformed metadata: treat as if no custom properties were set.
  }
  return {};
};

/**
 * Returns the stored value for a single custom property, falling back to the
 * provided default value (typically from the YAML schema) if it is not set.
 */
export const getResourceCustomPropertyValue = (
  resource: gdResource,
  name: string,
  defaultValue: ResourceCustomPropertyValue | null | undefined
): ResourceCustomPropertyValue | null | undefined => {
  const resourceCustomProperties = getResourceCustomProperties(resource);
  if (resourceCustomProperties[name] !== undefined) {
    return resourceCustomProperties[name];
  }
  return defaultValue == null ? null : defaultValue;
};

/**
 * Sets (or merges) a single custom property value on a resource, storing it in
 * the resource metadata JSON under RESOURCE_CUSTOM_PROPERTIES_METADATA_KEY.
 */
export const setResourceCustomPropertyValue = (
  resource: gdResource,
  name: string,
  value: ResourceCustomPropertyValue
) => {
  const resourceCustomProperties = {
    ...getResourceCustomProperties(resource),
    [name]: value,
  };
  updateResourceJsonMetadata(resource, {
    [RESOURCE_CUSTOM_PROPERTIES_METADATA_KEY]: resourceCustomProperties,
  });
};

export const isFetchableUrl = (url: string): boolean => {
  return (
    url.startsWith('http://') ||
    url.startsWith('https://') ||
    url.startsWith('ftp://')
  );
};

export const isURL = (filename: string): boolean => {
  return (
    filename.startsWith('http://') ||
    filename.startsWith('https://') ||
    filename.startsWith('ftp://') ||
    filename.startsWith('blob:') ||
    filename.startsWith('data:')
  );
};

export const isBlobURL = (filename: string): boolean => {
  return filename.startsWith('blob:');
};
