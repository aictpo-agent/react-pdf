import resolveDimensions from '../../src/steps/resolveDimensions';

const page = (style, children) => ({
  type: 'PAGE',
  box: {},
  props: {},
  style,
  children,
});

const view = (style, children = []) => ({
  type: 'VIEW',
  box: {},
  props: {},
  style,
  children,
});

describe('layout resolveDimensions', () => {
  // Regression: a flexGrow child (and a stretched grandchild) should fill the
  // full page height, matching browser flexbox behaviour, instead of collapsing
  // to content height because the page had no definite height.
  test('flexGrow child stretches to fill full page height', () => {
    const root = {
      type: 'DOCUMENT',
      children: [
        page({ width: 595.28, height: 841.89, flexDirection: 'column' }, [
          view({ flexDirection: 'row', flexGrow: 1 }, [view({ width: '40%' })]),
        ]),
      ],
    };

    const result = resolveDimensions(root);
    const resolvedPage = result.children[0];
    const row = resolvedPage.children[0];
    const fill = row.children[0];

    expect(resolvedPage.box.height).toBeCloseTo(841.89, 1);
    expect(row.box.height).toBeCloseTo(841.89, 1);
    expect(fill.box.height).toBeCloseTo(841.89, 1);
  });
});
