import * as P from '@react-pdf/primitives';

import createCTX from '../ctx';
import renderText from '../../src/primitives/renderText';

describe('primitive renderText', () => {
  test('should not throw when node has no lines', () => {
    const ctx = createCTX();
    const box = { top: 20, left: 40, width: 140, height: 12 };
    const node = { type: P.Text, box, children: [] };

    expect(() => renderText(ctx, node)).not.toThrow();
  });

  test('should not throw when node has empty lines', () => {
    const ctx = createCTX();
    const box = { top: 20, left: 40, width: 140, height: 12 };
    const node = { type: P.Text, box, lines: [] };

    expect(() => renderText(ctx, node)).not.toThrow();
  });

  test('should be scoped operation when node has no lines', () => {
    const ctx = createCTX();
    const box = { top: 20, left: 40, width: 140, height: 12 };
    const node = { type: P.Text, box, children: [] };

    renderText(ctx, node);

    expect(ctx.save.mock.calls).toHaveLength(1);
    expect(ctx.restore.mock.calls).toHaveLength(1);
  });
});
