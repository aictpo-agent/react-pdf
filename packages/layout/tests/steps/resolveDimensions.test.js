import resolveDimensions from '../../src/steps/resolveDimensions';

const PAGE_HEIGHT = 841.89;
const PAGE_WIDTH = 595.28;

// Minimal font store; no Text nodes are used so it is never called.
const fontStore = { getFont: () => null };

describe('layout resolveDimensions', () => {
  test('Should stretch a flex child to the full fixed page height (HOME-219)', () => {
    // Reproduces the ticket: a row page whose left column has no explicit
    // height. With the page height known up-front it must stretch to fill the
    // page cross-axis (alignItems defaults to `stretch`), not collapse.
    const root = {
      type: 'DOCUMENT',
      box: {},
      style: {},
      children: [
        {
          type: 'PAGE',
          box: {},
          style: {
            width: PAGE_WIDTH,
            height: PAGE_HEIGHT,
            flexDirection: 'row',
          },
          children: [
            {
              type: 'VIEW',
              box: {},
              style: { width: '40%' },
              children: [],
            },
            {
              type: 'VIEW',
              box: {},
              style: { flexGrow: 1 },
              children: [],
            },
          ],
        },
      ],
    };

    const result = resolveDimensions(root, fontStore);
    const page = result.children[0];
    const [leftColumn, rightColumn] = page.children;

    expect(page.box.height).toBeCloseTo(PAGE_HEIGHT, 1);
    // The left column has no explicit height: it must stretch to the page height.
    expect(leftColumn.box.height).toBeCloseTo(PAGE_HEIGHT, 1);
    expect(rightColumn.box.height).toBeCloseTo(PAGE_HEIGHT, 1);
  });

  test('Should keep an auto-height page content-driven (no regression)', () => {
    // Auto-height page: style.height is undefined, so the page height must
    // stay driven by its content, not be forced to a fixed value.
    const root = {
      type: 'DOCUMENT',
      box: {},
      style: {},
      children: [
        {
          type: 'PAGE',
          box: {},
          style: { width: PAGE_WIDTH },
          children: [
            {
              type: 'VIEW',
              box: {},
              style: { height: 120 },
              children: [],
            },
          ],
        },
      ],
    };

    const result = resolveDimensions(root, fontStore);
    const page = result.children[0];

    expect(page.box.height).toBeCloseTo(120, 1);
  });
});
