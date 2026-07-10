const Borders = {
  drawBorders() {
    const { left, top, width, height } = this.getAbsoluteLayout();

    const {
      borderTopWidth = 0,
      borderRightWidth = 0,
      borderBottomWidth = 0,
      borderLeftWidth = 0,
    } = this;

    const {
      borderTopLeftRadius = 0,
      borderTopRightRadius = 0,
      borderBottomRightRadius = 0,
      borderBottomLeftRadius = 0,
      borderTopColor = 'black',
      borderRightColor = 'black',
      borderBottomColor = 'black',
      borderLeftColor = 'black',
      borderTopStyle = 'solid',
      borderRightStyle = 'solid',
      borderBottomStyle = 'solid',
      borderLeftStyle = 'solid',
    } = this.getComputedStyles();

    // Clamp each corner radius to the box's constraining half-dimension, mirroring
    // the clamp pdfkit's roundedRect applies to the background fill (r = min(r, w/2, h/2)).
    // Without this, a radius larger than the box makes the corner arcs overshoot the
    // opposite edges and the border crosses through the interior (HOME-222).
    const rMax = Math.min(width, height) / 2;
    const clampRadius = radius => Math.min(Math.max(radius, 0), rMax);

    const topLeftRadius = clampRadius(borderTopLeftRadius);
    const topRightRadius = clampRadius(borderTopRightRadius);
    const bottomRightRadius = clampRadius(borderBottomRightRadius);
    const bottomLeftRadius = clampRadius(borderBottomLeftRadius);

    // Save current graphics stack
    this.root.instance.save();

    // border top
    this.drawHorizontalBorder(
      [
        left + (topLeftRadius > 0 ? borderTopWidth / 2 : 0),
        top + borderTopWidth / 2,
      ],
      [
        left + width - (topRightRadius > 0 ? borderTopWidth / 2 : 0),
        top + borderTopWidth / 2,
      ],
      topLeftRadius,
      topRightRadius,
      borderTopWidth,
      borderTopColor,
      borderTopStyle,
    );

    // border right
    this.drawVerticalBorder(
      [
        left + width - borderRightWidth / 2,
        top + (topRightRadius > 0 ? borderRightWidth / 2 : 0),
      ],
      [
        left + width - borderRightWidth / 2,
        top + height - (bottomRightRadius > 0 ? borderRightWidth / 2 : 0),
      ],
      -topRightRadius,
      -bottomRightRadius,
      borderRightWidth,
      borderRightColor,
      borderRightStyle,
    );

    // border bottom
    this.drawHorizontalBorder(
      [
        left + width - (bottomRightRadius > 0 ? borderBottomWidth / 2 : 0),
        top + height - borderBottomWidth / 2,
      ],
      [
        left + (bottomLeftRadius > 0 ? borderBottomWidth / 2 : 0),
        top + height - borderBottomWidth / 2,
      ],
      -bottomRightRadius,
      -bottomLeftRadius,
      borderBottomWidth,
      borderBottomColor,
      borderBottomStyle,
    );

    // border left
    this.drawVerticalBorder(
      [
        left + borderLeftWidth / 2,
        top + height - (bottomLeftRadius > 0 ? borderLeftWidth / 2 : 0),
      ],
      [
        left + borderLeftWidth / 2,
        top + (topLeftRadius > 0 ? borderLeftWidth / 2 : 0),
      ],
      bottomLeftRadius,
      topLeftRadius,
      borderLeftWidth,
      borderLeftColor,
      borderLeftStyle,
    );

    // Restore graphics stack to avoid side effects
    this.root.instance.restore();
  },
  traceBorder(style, width) {
    switch (style) {
      case 'dashed':
        this.root.instance.dash(width * 2, { space: width * 1.2 }).stroke();
        break;
      case 'dotted':
        this.root.instance.dash(width, { space: width * 1.2 }).stroke();
        break;
      default:
        this.root.instance.stroke();
    }
  },
  drawHorizontalBorder(p1, p2, r1, r2, width, color, style) {
    if (width <= 0) return;

    this.root.instance
      .lineWidth(width)
      .moveTo(p1[0], p1[1] + r1)
      .quadraticCurveTo(p1[0], p1[1], p1[0] + r1, p1[1])
      .lineTo(p2[0] - r2, p2[1])
      .quadraticCurveTo(p2[0], p2[1], p2[0], p2[1] + r2)
      .strokeColor(color);

    this.traceBorder(style, width);
  },
  drawVerticalBorder(p1, p2, r1, r2, width, color, style) {
    if (width <= 0) return;

    this.root.instance
      .lineWidth(width)
      .moveTo(p1[0] + r1, p1[1])
      .quadraticCurveTo(p1[0], p1[1], p1[0], p1[1] - r1)
      .lineTo(p2[0], p2[1] + r2)
      .quadraticCurveTo(p2[0], p2[1], p2[0] + r2, p2[1])
      .strokeColor(color);

    this.traceBorder(style, width);
  },
};

export default Borders;
