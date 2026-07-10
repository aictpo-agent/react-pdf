import * as P from '@react-pdf/primitives';

import createCTX from '../ctx';
import renderText from '../../src/primitives/renderText';

describe('primitive renderText', () => {
  test('should not throw when node has no lines', () => {
    const ctx = createCTX();
    const node = { type: P.Text, box: { top: 0, left: 0 } };

    expect(() => renderText(ctx, node)).not.toThrow();
  });

  test('should be scoped operation when node has no lines', () => {
    const ctx = createCTX();
    const node = { type: P.Text, box: { top: 0, left: 0 } };

    renderText(ctx, node);

    expect(ctx.save.mock.calls).toHaveLength(1);
    expect(ctx.restore.mock.calls).toHaveLength(1);
  });

  test('should render lines when present', () => {
    const ctx = createCTX();
    const line = { box: { x: 0, y: 5 }, runs: [], decorationLines: [] };
    const node = { type: P.Text, box: { top: 10, left: 20 }, lines: [line] };

    renderText(ctx, node);

    expect(ctx.save.mock.calls).toHaveLength(3);
    expect(ctx.translate.mock.calls[0]).toEqual([20, 5]);
  });
});
