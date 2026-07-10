import colorString from 'color-string';

/**
 * Split a color into its RGB value and alpha opacity.
 *
 * Style colors such as `rgba(...)` are transformed upstream into an 8-digit
 * hex `#RRGGBBAA`, whose alpha pdfkit cannot read. This returns the 6-digit
 * RGB hex together with the alpha so callers can drive `fillColor`/`fillOpacity`
 * separately. Non-color values (e.g. gradients) are passed through untouched.
 *
 * @param {String} color color value
 * @returns {Object} { value, opacity }
 */
const parseColor = color => {
  const parsed = typeof color === 'string' ? colorString.get(color) : null;

  if (!parsed) return { value: color, opacity: 1 };

  const value = colorString.to.hex(parsed.value.slice(0, 3));
  const opacity = parsed.value[3];

  return { value, opacity };
};

export default parseColor;
