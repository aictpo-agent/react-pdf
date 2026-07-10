import createCTX from '../ctx';

jest.mock('@react-pdf/textkit/lib/run/height', () => () => 20, { virtual: true });
jest.mock('@react-pdf/textkit/lib/run/descent', () => () => 0, { virtual: true });
jest.mock(
  '@react-pdf/textkit/lib/run/advanceWidth',
  () => () => 100,
  { virtual: true },
);
jest.mock(
  '@react-pdf/textkit/lib/attributedString/ascent',
  () => () => 15,
  { virtual: true },
);
jest.mock('../../src/primitives/renderGlyphs', () => () => undefined, {
  virtual: true,
});

// eslint-disable-next-line import/first
import renderText from '../../src/primitives/renderText';

const buildRun = attributes => ({
  glyphs: [],
  positions: [],
  attributes: {
    font: { name: 'Helvetica', glyphForCodePoint: () => ({ id: 0 }) },
    fontSize: 12,
    color: 'black',
    opacity: 1,
    ...attributes,
  },
});

const buildNode = run => ({
  box: { top: 0, left: 0 },
  lines: [
    {
      box: { x: 0, y: 0, width: 100, height: 20 },
      runs: [run],
      decorationLines: [],
    },
  ],
});

describe('primitive renderText', () => {
  test('should split rgba color into rgb fillColor and alpha fillOpacity', () => {
    const ctx = createCTX();
    const node = buildNode(buildRun({ color: '#0000FF80' }));

    renderText(ctx, node);

    expect(ctx.fillColor.mock.calls).toEqual([['#0000FF']]);
    expect(ctx.fillOpacity.mock.calls[0][0]).toBeCloseTo(0.5, 2);
  });

  test('should render opaque color at opacity 1', () => {
    const ctx = createCTX();
    const node = buildNode(buildRun({ color: '#FF0000' }));

    renderText(ctx, node);

    expect(ctx.fillColor.mock.calls).toEqual([['#FF0000']]);
    expect(ctx.fillOpacity.mock.calls).toEqual([[1]]);
  });

  test('should multiply color alpha by run opacity', () => {
    const ctx = createCTX();
    const node = buildNode(buildRun({ color: '#0000FF80', opacity: 0.5 }));

    renderText(ctx, node);

    expect(ctx.fillOpacity.mock.calls[0][0]).toBeCloseTo(0.25, 2);
  });

  test('should split rgba backgroundColor into fillColor and fillOpacity', () => {
    const ctx = createCTX();
    const node = buildNode(buildRun({ backgroundColor: '#00FF0080' }));

    renderText(ctx, node);

    expect(ctx.fillColor.mock.calls).toContainEqual(['#00FF00']);
    const bgOpacityCall = ctx.fillOpacity.mock.calls[0][0];
    expect(bgOpacityCall).toBeCloseTo(0.5, 2);
    expect(ctx.fill.mock.calls).toEqual([[]]);
  });
});
