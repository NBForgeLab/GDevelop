const isRecord = (value: unknown): value is Record<string, unknown> =>
  Boolean(value) && typeof value === 'object';

export const ensureIsObject = <T = Record<string, unknown>>({
  data,
  endpointName,
}: {
  data: T;
  endpointName: string;
}): T & Record<string, unknown> => {
  if (!isRecord(data)) {
    throw new Error(
      `Invalid response from endpoint ${endpointName}, was expecting an object.`
    );
  }
  return data;
};

export const ensureIsObjectOrNull = <T = Record<string, unknown>>({
  data,
  endpointName,
}: {
  data: T | null;
  endpointName: string;
}): (T & Record<string, unknown>) | null => {
  if (data === null) return null;
  if (!isRecord(data)) {
    throw new Error(
      `Invalid response from endpoint ${endpointName}, was expecting an object or null.`
    );
  }
  return data;
};

export const ensureObjectHasProperty = <T = Record<string, unknown>>({
  data,
  propertyName,
  endpointName,
}: {
  data: T;
  propertyName: string;
  endpointName: string;
}): T & Record<string, unknown> => {
  if (!isRecord(data)) {
    throw new Error(
      `Invalid response from endpoint ${endpointName}, was expecting an object.`
    );
  }
  if (data[propertyName] === undefined) {
    throw new Error(
      `Invalid response from endpoint ${endpointName}, was expecting an object with a ${propertyName} field.`
    );
  }
  return data;
};

export const ensureIsNullOrObjectHasProperty = <T = Record<string, unknown>>({
  data,
  propertyName,
  endpointName,
}: {
  data: T | null;
  propertyName: string;
  endpointName: string;
}): (T & Record<string, unknown>) | null => {
  if (data === null) return null;
  if (!isRecord(data)) {
    throw new Error(
      `Invalid response from endpoint ${endpointName}, was expecting an object or null.`
    );
  }
  if (data[propertyName] === undefined) {
    throw new Error(
      `Invalid response from endpoint ${endpointName}, was expecting an object with a ${propertyName} field.`
    );
  }
  return data;
};

export const ensureIsArray = <T = unknown>({
  data,
  endpointName,
}: {
  data: Array<T> | unknown;
  endpointName: string;
}): Array<T> => {
  if (!Array.isArray(data)) {
    throw new Error(
      `Invalid response from endpoint ${endpointName}, was expecting an array.`
    );
  }
  return data;
};

export const ensureIsArrayOrNull = <T = unknown>({
  data,
  endpointName,
}: {
  data: Array<T> | null | unknown;
  endpointName: string;
}): Array<T> | null => {
  if (data === null) return null;
  if (!Array.isArray(data)) {
    throw new Error(
      `Invalid response from endpoint ${endpointName}, was expecting an array or null.`
    );
  }
  return data;
};

export const ensureIsString = ({
  data,
  endpointName,
}: {
  data: unknown;
  endpointName: string;
}): string => {
  if (typeof data !== 'string') {
    throw new Error(
      `Invalid response from endpoint ${endpointName}, was expecting a string.`
    );
  }
  return data;
};

export const ensureIsObjectWithPropertyOfType = <T = Record<string, unknown>>({
  data,
  propertyName,
  propertyType,
  endpointName,
}: {
  data: T;
  propertyName: string;
  propertyType: 'string' | 'number' | 'boolean' | 'object' | 'array';
  endpointName: string;
}): T & Record<string, unknown> => {
  if (!isRecord(data)) {
    throw new Error(
      `Invalid response from endpoint ${endpointName}, was expecting an object.`
    );
  }
  if (data[propertyName] === undefined) {
    throw new Error(
      `Invalid response from endpoint ${endpointName}, was expecting an object with a ${propertyName} field.`
    );
  }
  const propertyValue = data[propertyName];
  let isValidType = false;
  if (propertyType === 'array') {
    isValidType = Array.isArray(propertyValue);
  } else {
    isValidType = typeof propertyValue === propertyType;
  }
  if (!isValidType) {
    throw new Error(
      `Invalid response from endpoint ${endpointName}, was expecting an object with a ${propertyName} field of type ${propertyType}.`
    );
  }
  return data;
};
