import parseColor from '../../src/utils/parseColor';

describe('parseColor util', () => {
  test('should split 8-digit hex into rgb value and alpha opacity', () => {
    const { value, opacity } = parseColor('#0000FF80');

    expect(value).toBe('#0000FF');
    expect(opacity).toBeCloseTo(0.5, 2);
  });

  test('should return opacity 1 for opaque hex color', () => {
    expect(parseColor('#FF0000')).toEqual({ value: '#FF0000', opacity: 1 });
  });

  test('should resolve named colors', () => {
    expect(parseColor('red')).toEqual({ value: '#FF0000', opacity: 1 });
  });

  test('should pass through non-color values', () => {
    expect(parseColor(null)).toEqual({ value: null, opacity: 1 });
    expect(parseColor('url(#gradient)')).toEqual({
      value: 'url(#gradient)',
      opacity: 1,
    });
  });
});
