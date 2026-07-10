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

  test('Should clamp border radius to box size', async () => {
    const width = 50;
    const height = 50;

    const doc = new Document(dummyRoot, {});
    const page = new Page(dummyRoot, {});
    const view = new View(dummyRoot, {
      style: {
        width,
        height,
        backgroundColor: 'green',
        borderRadius: 50,
        border: '2 solid red',
      },
    });

    doc.appendChild(page);
    page.appendChild(view);

    await doc.render();

    // A borderRadius of 50 on a 50x50 box must be clamped to min(w, h) / 2 = 25
    // (matching pdfkit's roundedRect background clamp). Otherwise the corner arcs
    // overshoot the opposite edges and the border crosses through the interior.
    // The view is the only child of a padding-less page, so its box origin is (0, 0).
    const left = 0;
    const top = 0;
    const eps = 0.5; // float tolerance only; clamped points sit strictly inside the box

    // Every point fed to the path builder must stay within the box bounds. Before the
    // clamp, an unclamped radius of 50 pushed points to e.g. y = top + 1 + 50 = 51,
    // well outside the 50pt-tall box.
    const points = [];
    dummyRoot.instance.moveTo.mock.calls.forEach(([x, y]) => points.push([x, y]));
    dummyRoot.instance.lineTo.mock.calls.forEach(([x, y]) => points.push([x, y]));
    dummyRoot.instance.quadraticCurveTo.mock.calls.forEach(
      ([cpx, cpy, x, y]) => {
        points.push([cpx, cpy]);
        points.push([x, y]);
      },
    );

    expect(points.length).toBeGreaterThan(0);
    points.forEach(([x, y]) => {
      expect(x).toBeGreaterThanOrEqual(left - eps);
      expect(x).toBeLessThanOrEqual(left + width + eps);
      expect(y).toBeGreaterThanOrEqual(top - eps);
      expect(y).toBeLessThanOrEqual(top + height + eps);
    });
  });
});
