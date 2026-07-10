import createCTX from '../ctx';
import renderText from '../../src/primitives/renderText';

const createFont = () => ({
  name: 'Helvetica',
  ascent: 800,
  descent: -200,
  lineGap: 0,
  unitsPerEm: 1000,
  glyphForCodePoint: () => ({ id: 0 }),
});

const createCtx = () => {
  const ctx = createCTX();
  // renderGlyphs reads these off the context; stub them so it doesn't throw
  ctx._fontSize = 12;
  ctx._font = { font: { unitsPerEm: 1000 }, encodeGlyphs: () => [] };
  ctx._glyphs = () => ctx;
  return ctx;
};

const createNode = attributes => {
  const run = {
    attributes: { font: createFont(), fontSize: 12, ...attributes },
    glyphs: [],
    positions: [],
  };

  const line = {
    box: { x: 0, y: 0, width: 100, height: 12 },
    runs: [run],
    decorationLines: [],
    overflowRight: 0,
  };

  return { box: { top: 0, left: 0 }, lines: [line] };
};

describe('primitive renderText', () => {
  test('should split an rgba glyph color into hex value and opacity', () => {
    const ctx = createCtx();

    renderText(ctx, createNode({ color: '#0000FF80' }));

    expect(ctx.fillColor.mock.calls).toEqual([['#0000FF']]);
    expect(ctx.fillOpacity.mock.calls[0][0]).toBeCloseTo(0.5, 1);
  });

  test('should render a solid glyph color fully opaque', () => {
    const ctx = createCtx();

    renderText(ctx, createNode({ color: '#FF0000' }));

    expect(ctx.fillColor.mock.calls).toEqual([['#FF0000']]);
    expect(ctx.fillOpacity.mock.calls).toEqual([[1]]);
  });

  test('should let an explicit opacity style win over the color alpha', () => {
    const ctx = createCtx();

    renderText(ctx, createNode({ color: '#0000FF80', opacity: 0.8 }));

    expect(ctx.fillColor.mock.calls).toEqual([['#0000FF']]);
    expect(ctx.fillOpacity.mock.calls).toEqual([[0.8]]);
  });

  test('should split an rgba backgroundColor into hex value and opacity', () => {
    const ctx = createCtx();

    renderText(ctx, createNode({ color: '#FF0000', backgroundColor: '#0000FF80' }));

    // background is drawn before the glyph run: bg color then glyph color
    expect(ctx.fillColor.mock.calls).toEqual([['#0000FF'], ['#FF0000']]);
    expect(ctx.fillOpacity.mock.calls[0][0]).toBeCloseTo(0.5, 1);
    expect(ctx.fill.mock.calls).toHaveLength(1);
  });
});
