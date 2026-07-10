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

    // Clamp corner radii to at most half the box dimensions, mirroring pdfkit's
    // roundedRect (used by the background fill) so the stroked border and the
    // fill agree instead of inverting when the radius exceeds width/2 or height/2.
    const maxRadius = Math.min(width / 2, height / 2);
    const clampedBorderTopLeftRadius = Math.min(borderTopLeftRadius, maxRadius);
    const clampedBorderTopRightRadius = Math.min(borderTopRightRadius, maxRadius);
    const clampedBorderBottomRightRadius = Math.min(
      borderBottomRightRadius,
      maxRadius,
    );
    const clampedBorderBottomLeftRadius = Math.min(
      borderBottomLeftRadius,
      maxRadius,
    );

    // Save current graphics stack
    this.root.instance.save();

    // border top
    this.drawHorizontalBorder(
      [
        left + (clampedBorderTopLeftRadius > 0 ? borderTopWidth / 2 : 0),
        top + borderTopWidth / 2,
      ],
      [
        left +
          width -
          (clampedBorderTopRightRadius > 0 ? borderTopWidth / 2 : 0),
        top + borderTopWidth / 2,
      ],
      clampedBorderTopLeftRadius,
      clampedBorderTopRightRadius,
      borderTopWidth,
      borderTopColor,
      borderTopStyle,
    );

    // border right
    this.drawVerticalBorder(
      [
        left + width - borderRightWidth / 2,
        top + (clampedBorderTopRightRadius > 0 ? borderRightWidth / 2 : 0),
      ],
      [
        left + width - borderRightWidth / 2,
        top +
          height -
          (clampedBorderBottomRightRadius > 0 ? borderRightWidth / 2 : 0),
      ],
      -clampedBorderTopRightRadius,
      -clampedBorderBottomRightRadius,
      borderRightWidth,
      borderRightColor,
      borderRightStyle,
    );

    // border bottom
    this.drawHorizontalBorder(
      [
        left +
          width -
          (clampedBorderBottomRightRadius > 0 ? borderBottomWidth / 2 : 0),
        top + height - borderBottomWidth / 2,
      ],
      [
        left + (clampedBorderBottomLeftRadius > 0 ? borderBottomWidth / 2 : 0),
        top + height - borderBottomWidth / 2,
      ],
      -clampedBorderBottomRightRadius,
      -clampedBorderBottomLeftRadius,
      borderBottomWidth,
      borderBottomColor,
      borderBottomStyle,
    );

    // border left
    this.drawVerticalBorder(
      [
        left + borderLeftWidth / 2,
        top +
          height -
          (clampedBorderBottomLeftRadius > 0 ? borderLeftWidth / 2 : 0),
      ],
      [
        left + borderLeftWidth / 2,
        top + (clampedBorderTopLeftRadius > 0 ? borderLeftWidth / 2 : 0),
      ],
      clampedBorderBottomLeftRadius,
      clampedBorderTopLeftRadius,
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
