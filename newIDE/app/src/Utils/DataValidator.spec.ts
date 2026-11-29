import {
  ensureIsObject,
  ensureIsObjectOrNull,
  ensureObjectHasProperty,
  ensureIsNullOrObjectHasProperty,
  ensureIsArray,
  ensureIsArrayOrNull,
  ensureIsString,
  ensureIsObjectWithPropertyOfType,
} from './DataValidator';

describe('DataValidator', () => {
  test('ensureIsObject accepts plain objects and rejects null, primitives, and arrays', () => {
    expect(ensureIsObject({ data: { a: 1 }, endpointName: '/test' })).toEqual({
      a: 1,
    });
    expect(() => ensureIsObject({ data: null, endpointName: '/test' })).toThrow(
      'was expecting an object.'
    );
    expect(() => ensureIsObject({ data: [], endpointName: '/test' })).toThrow(
      'was expecting an object.'
    );
    expect(() =>
      ensureIsObject({ data: ['a'], endpointName: '/test' })
    ).toThrow('was expecting an object.');
    expect(() =>
      ensureIsObject({ data: 'str', endpointName: '/test' })
    ).toThrow('was expecting an object.');
  });

  test('ensureIsObjectOrNull accepts plain objects or null and rejects arrays', () => {
    expect(ensureIsObjectOrNull({ data: null, endpointName: '/test' })).toBe(
      null
    );
    expect(
      ensureIsObjectOrNull({ data: { ok: true }, endpointName: '/test' })
    ).toEqual({ ok: true });
    expect(() =>
      ensureIsObjectOrNull({ data: [], endpointName: '/test' })
    ).toThrow('was expecting an object or null.');
  });

  test('ensureObjectHasProperty and ensureIsNullOrObjectHasProperty reject arrays', () => {
    expect(
      ensureObjectHasProperty({
        data: { items: [] },
        propertyName: 'items',
        endpointName: '/test',
      })
    ).toEqual({ items: [] });
    expect(() =>
      ensureObjectHasProperty({
        data: ['items'],
        propertyName: '0',
        endpointName: '/test',
      })
    ).toThrow('was expecting an object.');
    expect(
      ensureIsNullOrObjectHasProperty({
        data: null,
        propertyName: 'id',
        endpointName: '/test',
      })
    ).toBe(null);
    expect(() =>
      ensureIsNullOrObjectHasProperty({
        data: ['id'],
        propertyName: '0',
        endpointName: '/test',
      })
    ).toThrow('was expecting an object or null.');
  });

  test('ensureIsObjectWithPropertyOfType validates object and property type', () => {
    expect(
      ensureIsObjectWithPropertyOfType({
        data: { list: [1, 2] },
        propertyName: 'list',
        propertyType: 'array',
        endpointName: '/test',
      })
    ).toEqual({ list: [1, 2] });
    expect(() =>
      ensureIsObjectWithPropertyOfType({
        data: [[1, 2]],
        propertyName: '0',
        propertyType: 'array',
        endpointName: '/test',
      })
    ).toThrow('was expecting an object.');
  });

  test('ensureIsArray, ensureIsArrayOrNull, and ensureIsString', () => {
    expect(ensureIsArray({ data: [1, 2], endpointName: '/test' })).toEqual([
      1, 2,
    ]);
    expect(ensureIsArrayOrNull({ data: null, endpointName: '/test' })).toBe(
      null
    );
    expect(ensureIsString({ data: 'abc', endpointName: '/test' })).toBe('abc');
  });
});
