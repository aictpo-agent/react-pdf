import { StyleSheet } from '../src';

describe('flatten styles', () => {
  test('should return object from an object', () => {
    const styles = { color: 'red' };
    const flatten = StyleSheet.flatten(styles);

    return expect(flatten).toEqual(styles);
  });

  test('should return object of merged values from array', () => {
    const styles = [{ fontSize: 16, color: 'white' }, { color: 'green' }];
    const flatten = StyleSheet.flatten(styles);

    return expect(flatten).toEqual({ fontSize: 16, color: 'green' });
  });

  test('should ignore null array values', () => {
    const styles = [{ fontSize: 16, color: 'white' }, null];
    const flatten = StyleSheet.flatten(styles);

    return expect(flatten).toEqual({ fontSize: 16, color: 'white' });
  });

  test('should ignore null attribute values', () => {
    const styles = [{ fontSize: 16, color: 'white' }, { color: null }];
    const flatten = StyleSheet.flatten(styles);

    return expect(flatten).toEqual({ fontSize: 16, color: 'white' });
  });

  test('should deep flatten nested array values with correct precedence', () => {
    const styles = [
      [{ color: 'red', fontSize: 16 }, { color: 'green' }],
      { color: 'blue' },
    ];
    const flatten = StyleSheet.flatten(styles);

    return expect(flatten).toEqual({ fontSize: 16, color: 'blue' });
  });

  test('should not leak numeric index keys from nested arrays', () => {
    const styles = [[{ color: 'red' }, { color: 'green' }], { color: 'blue' }];
    const flatten = StyleSheet.flatten(styles);

    return expect(Object.keys(flatten)).toEqual(['color']);
  });

  test('should merge deeply nested arrays (3+ levels)', () => {
    const styles = [
      [[{ color: 'red' }, { fontWeight: 'bold' }], { color: 'green' }],
      { color: 'blue' },
    ];
    const flatten = StyleSheet.flatten(styles);

    return expect(flatten).toEqual({
      fontWeight: 'bold',
      color: 'blue',
    });
  });

  test('should ignore null and undefined entries inside nested arrays', () => {
    const styles = [[{ fontSize: 16 }, null, undefined], { color: 'blue' }];
    const flatten = StyleSheet.flatten(styles);

    return expect(flatten).toEqual({ fontSize: 16, color: 'blue' });
  });
});
