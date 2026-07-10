import Document from '../src/elements/Document';
import Page from '../src/elements/Page';
import View from '../src/elements/View';
import root from './utils/dummyRoot';

let dummyRoot;

describe('Borders', () => {
  beforeEach(() => {
    dummyRoot = root.reset();
  });

  test('Should render solid border', async () => {
    const doc = new Document(dummyRoot, {});
    const page = new Page(dummyRoot, {});
    const view = new View(dummyRoot, {
      style: { width: 50, height: 50, borderBottom: '2 solid red' },
    });

    doc.appendChild(page);
    page.appendChild(view);

    await doc.render();

    expect(dummyRoot.instance.lineWidth.mock.calls).toHaveLength(1);
    expect(dummyRoot.instance.lineWidth.mock.calls[0][0]).toBe(2);
    expect(dummyRoot.instance.stroke.mock.calls).toHaveLength(1);
    expect(dummyRoot.instance.dash.mock.calls).toHaveLength(0);
  });

  test('Should render dashed border', async () => {
    const doc = new Document(dummyRoot, {});
    const page = new Page(dummyRoot, {});
    const view = new View(dummyRoot, {
      style: { width: 50, height: 50, borderBottom: '2 dashed red' },
    });

    doc.appendChild(page);
    page.appendChild(view);

    await doc.render();

    expect(dummyRoot.instance.lineWidth.mock.calls).toHaveLength(1);
    expect(dummyRoot.instance.lineWidth.mock.calls[0][0]).toBe(2);
    expect(dummyRoot.instance.stroke.mock.calls).toHaveLength(1);
    expect(dummyRoot.instance.dash.mock.calls).toHaveLength(1);
    expect(dummyRoot.instance.dash.mock.calls[0][0]).toBe(4);
  });

  test('Should render dotted border', async () => {
    const doc = new Document(dummyRoot, {});
    const page = new Page(dummyRoot, {});
    const view = new View(dummyRoot, {
      style: { width: 50, height: 50, borderBottom: '2 dotted red' },
    });

    doc.appendChild(page);
    page.appendChild(view);

    await doc.render();

    expect(dummyRoot.instance.lineWidth.mock.calls).toHaveLength(1);
    expect(dummyRoot.instance.lineWidth.mock.calls[0][0]).toBe(2);
    expect(dummyRoot.instance.stroke.mock.calls).toHaveLength(1);
    expect(dummyRoot.instance.dash.mock.calls).toHaveLength(1);
    expect(dummyRoot.instance.dash.mock.calls[0][0]).toBe(2);
  });

  test('Should clamp border radius to half the box for a rounded border', async () => {
    const doc = new Document(dummyRoot, {});
    const page = new Page(dummyRoot, {});
    const view = new View(dummyRoot, {
      style: {
        width: 50,
        height: 50,
        borderRadius: 50,
        border: '2 solid red',
      },
    });

    doc.appendChild(page);
    page.appendChild(view);

    await doc.render();

    // Each of the four sides contributes two corner arcs, so there are eight
    // quadraticCurveTo calls (border order: top, right, bottom, left).
    const quadCalls = dummyRoot.instance.quadraticCurveTo.mock.calls;
    expect(quadCalls).toHaveLength(8);

    // The border-top arcs encode the corner radii. The first arc is the
    // top-left corner: quadraticCurveTo(cx, cy, cx + r, cy) → r = anchorX - cx.
    // The second is the top-right corner: quadraticCurveTo(cx, cy, cx, cy + r)
    // → r = anchorY - cy. borderRadius 50 on a 50x50 box must be clamped to
    // min(50, width/2, height/2) = 25.
    const topLeftRadius = quadCalls[0][2] - quadCalls[0][0];
    const topRightRadius = quadCalls[1][3] - quadCalls[1][1];
    expect(topLeftRadius).toBe(25);
    expect(topRightRadius).toBe(25);

    // With the old unclamped radius (50) the straight segment between the two
    // top corners inverted: its endpoint x fell left of the box's inner edge
    // (quadCalls[0][0] = left + borderTopWidth / 2). After clamping the segment
    // must move left-to-right, so its endpoint stays right of that edge.
    const topBorderLineToX = dummyRoot.instance.lineTo.mock.calls[0][0];
    expect(topBorderLineToX).toBeGreaterThanOrEqual(quadCalls[0][0]);
  });
});
