// TODO: This module could be published on npm if useful.
import newNameGenerator from './NewNameGenerator';
import slugs from 'slugs';
import { isPlainRecord } from './SafeExtractor';

export interface PartialObjectDescription {
  reference: string;
  object: Record<string, unknown> | Array<unknown>;
}

export interface Reference {
  referenceTo: string;
  [key: string]: unknown;
}

export interface SplitConfiguration {
  pathSeparator: string;
  getArrayItemReferenceName: (
    object: Record<string, unknown>,
    currentReference: string
  ) => string;
  shouldSplit: (path: string) => boolean;
  isReferenceMagicPropertyName: string;
}

export interface UnsplitConfiguration {
  isReferenceMagicPropertyName: string;
  getReferencePartialObject: (
    referencePath: string
  ) => Promise<Record<string, unknown> | Array<unknown> | null | undefined>;
  maxUnsplitDepth?: number;
}

/**
 * Mutate the given object to split it into multiple partial objects.
 * Partial objects will be replaced by references.
 *
 * @param object The object to be split.
 * @param configuration Configuration to be used to split the object.
 */
export const split = (
  object: Record<string, unknown>,
  {
    pathSeparator,
    getArrayItemReferenceName,
    shouldSplit,
    isReferenceMagicPropertyName,
  }: SplitConfiguration
): Array<PartialObjectDescription> => {
  const partialObjects: Array<PartialObjectDescription> = [];
  const createReference = (
    reference: string,
    object: Record<string, unknown> | Array<unknown>
  ): Reference => {
    partialObjects.push({
      reference,
      object,
    });

    return {
      [isReferenceMagicPropertyName]: true,
      referenceTo: reference,
    };
  };

  const splitObject = (
    currentObject: unknown,
    currentPath: string,
    currentReference: string
  ) => {
    if (Array.isArray(currentObject)) {
      for (let index = 0; index < currentObject.length; index++) {
        const itemPath = currentPath + pathSeparator + '*';
        const element: unknown = currentObject[index];
        if (shouldSplit(itemPath) && isPlainRecord(element)) {
          const name = getArrayItemReferenceName(element, currentReference);
          const itemReference = currentReference + pathSeparator + name;

          currentObject[index] = createReference(itemReference, element);

          splitObject(element, itemPath, itemReference);
        } else {
          const itemReference = currentReference + pathSeparator + index;

          splitObject(element, itemPath, itemReference);
        }
      }
    } else if (isPlainRecord(currentObject)) {
      for (const propertyName of Object.keys(currentObject)) {
        const propertyPath = currentPath + pathSeparator + propertyName;
        const propertyReference =
          currentReference + pathSeparator + propertyName;
        const propertyValue = currentObject[propertyName];
        if (
          shouldSplit(propertyPath) &&
          (isPlainRecord(propertyValue) || Array.isArray(propertyValue))
        ) {
          currentObject[propertyName] = createReference(
            propertyReference,
            propertyValue
          );

          splitObject(propertyValue, propertyPath, propertyReference);
        } else {
          splitObject(propertyValue, propertyPath, propertyReference);
        }
      }
    }
  };

  splitObject(object, '', '');
  return partialObjects;
};

/**
 * Mutate the given object to recompose it from partial objects.
 * References to partial objects will be fetched as needed.
 *
 * @param object The object to be unsplit.
 * @param configuration Configuration to be used to unsplit the object.
 */
export const unsplit = (
  object: Record<string, unknown>,
  {
    isReferenceMagicPropertyName,
    getReferencePartialObject,
    maxUnsplitDepth,
  }: UnsplitConfiguration
): Promise<void> => {
  const isReference = (obj: unknown): Reference | null => {
    if (
      isPlainRecord(obj) &&
      obj[isReferenceMagicPropertyName] === true &&
      typeof obj.referenceTo === 'string'
    ) {
      return {
        ...obj,
        referenceTo: obj.referenceTo,
      };
    }

    return null;
  };

  const unsplitObject = (
    currentObject: unknown,
    depth: number
  ): Promise<void> => {
    if (maxUnsplitDepth !== undefined && depth >= maxUnsplitDepth) {
      return Promise.resolve();
    }

    if (Array.isArray(currentObject)) {
      return Promise.all(
        currentObject.map((element, index) => {
          const reference = isReference(element);
          if (reference) {
            return getReferencePartialObject(reference.referenceTo).then(
              (partialObject) => {
                currentObject[index] = partialObject;

                return unsplitObject(partialObject, depth + 1);
              }
            );
          }

          return unsplitObject(element, depth + 1);
        })
      ).then(() => {});
    }

    if (isPlainRecord(currentObject)) {
      return Promise.all(
        Object.keys(currentObject).map((propertyName) => {
          const reference = isReference(currentObject[propertyName]);
          if (reference) {
            return getReferencePartialObject(reference.referenceTo).then(
              (partialObject) => {
                currentObject[propertyName] = partialObject;

                return unsplitObject(partialObject, depth + 1);
              }
            );
          }

          return unsplitObject(currentObject[propertyName], depth + 1);
        })
      ).then(() => {});
    }

    return Promise.resolve();
  };

  return unsplitObject(object, 0);
};

/**
 * A helper that can be used to split according to a list of hardcoded paths
 */
export const splitPaths = (paths: Set<string>): ((path: string) => boolean) => {
  return (path: string) => paths.has(path);
};

/**
 * A helper that can be used to get the name of items in array using an hardcoded property name.
 */
export const getNameFromProperty = (
  propertyName: string
): ((object: Record<string, unknown>) => string) => {
  return (object: Record<string, unknown>): string => {
    const property = object[propertyName];
    if (typeof property !== 'string') {
      throw new Error(`Property ${propertyName} is not a string`);
    }

    return property;
  };
};

/**
 * A helper that can be used to get the name of items in array using an hardcoded property name.
 */
export const getSlugifiedUniqueNameFromProperty = (
  propertyName: string
): ((object: Record<string, unknown>, currentReference: string) => string) => {
  const existingNamesForReference: Record<string, Record<string, boolean>> = {};

  return (
    object: Record<string, unknown>,
    currentReference: string
  ): string => {
    const property = object[propertyName];
    if (typeof property !== 'string') {
      throw new Error(`Property ${propertyName} is not a string`);
    }

    existingNamesForReference[currentReference] =
      existingNamesForReference[currentReference] || {};
    const newName = newNameGenerator(
      slugs(property),
      (name) => !!existingNamesForReference[currentReference][name]
    );
    existingNamesForReference[currentReference][newName] = true;
    return newName;
  };
};
