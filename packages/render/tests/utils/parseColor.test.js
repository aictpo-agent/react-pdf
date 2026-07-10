import parseColor from '../../src/utils/parseColor';

describe('parseColor util', () => {
  test('should split an 8-digit hex into rgb value and alpha', () => {
    const { value, opacity } = parseColor('#0000FF80');

    expect(value).toBe('#0000FF');
    expect(opacity).toBeCloseTo(0.5, 1);
  });

  test('should return opacity 1 for a solid hex color', () => {
    expect(parseColor('#FF0000')).toEqual({ value: '#FF0000', opacity: 1 });
  });

  test('should return opacity 1 for a named color', () => {
    expect(parseColor('red')).toEqual({ value: '#FF0000', opacity: 1 });
  });

  test('should return opacity 1 for a short hex color', () => {
    expect(parseColor('#00f')).toEqual({ value: '#0000FF', opacity: 1 });
  });
});
