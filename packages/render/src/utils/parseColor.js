import colorString from 'color-string';

/**
 * Parse a color into an opaque hex value and its alpha component.
 *
 * The stylesheet step normalises colors (named, hex, rgb/rgba, hsl/hsla) into an
 * 8-digit hex string like `#0000FF80`. pdfkit's color parser does not understand
 * the trailing alpha byte, so we split the RGB (`#RRGGBB`) from the alpha here and
 * let the renderer apply the alpha through `fillOpacity`.
 *
 * @param {string} color css color (already normalised by the stylesheet)
 * @returns {{ value: string, opacity: number }} opaque hex value and alpha (1 when none)
 */
const parseColor = color => {
  const parsed = colorString.get(color);
  const value = colorString.to.hex(parsed.value.slice(0, 3));
  const opacity = parsed.value[3];

  return { value, opacity };
};

export default parseColor;
