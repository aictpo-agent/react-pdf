/* eslint-disable import/no-named-as-default-member */

/**
 * Regression test for HOME-215.
 *
 * Rendering a document that embeds a TrueType font exercises the font
 * subsetting path (fontkit -> restructure). Older restructure builds used the
 * legacy `new Buffer()` / `Buffer()` constructor there, which emits a
 * `DEP0005 Buffer() is deprecated` warning on every render (and will throw once
 * Node removes the API). This test wraps the global Buffer and asserts that a
 * full render never invokes the deprecated constructor.
 */

import path from 'path';
import React from 'react';
import ReactPDF from '../src/node';

const { Document, Page, Text, View, Font } = ReactPDF;

const FONT = path.resolve(
  __dirname,
  '../../examples/public/Roboto-Regular.ttf',
);

const FontDocument = () => (
  <Document>
    <Page>
      <View>
        <Text style={{ fontFamily: 'Roboto' }}>HOME-215 buffer regression</Text>
      </View>
    </Page>
  </Document>
);

const countLegacyBufferCalls = async fn => {
  const RealBuffer = global.Buffer;
  let calls = 0;

  function TrackedBuffer(...args) {
    // Only the legacy `new Buffer()` / `Buffer()` constructor lands here;
    // `Buffer.from` / `Buffer.alloc` are static methods and are unaffected.
    calls += 1;
    return new RealBuffer(...args);
  }
  TrackedBuffer.prototype = RealBuffer.prototype;
  Object.setPrototypeOf(TrackedBuffer, RealBuffer);

  global.Buffer = TrackedBuffer;
  try {
    await fn();
  } finally {
    global.Buffer = RealBuffer;
  }

  return calls;
};

describe('buffer deprecation (HOME-215)', () => {
  beforeAll(() => {
    Font.register({ family: 'Roboto', src: FONT });
  });

  test('rendering an embedded font does not use the deprecated Buffer() constructor', async () => {
    const calls = await countLegacyBufferCalls(
      () =>
        new Promise((resolve, reject) => {
          ReactPDF.renderToStream(<FontDocument />).then(stream => {
            stream.on('data', () => {});
            stream.on('end', resolve);
            stream.on('error', reject);
          }, reject);
        }),
    );

    expect(calls).toBe(0);
  });
});
