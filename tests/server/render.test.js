'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');

const { renderTagCloudJs } = require('../../lib/render');

const baseOpts = {
  textFont:        'Helvetica',
  textColour:      '#333',
  textHeight:      15,
  outlineColour:   '#E2E1C1',
  maxSpeed:        0.03,
  pauseOnSelected: true,
};

test('renders a non-empty string', () => {
  const out = renderTagCloudJs(baseOpts);
  assert.ok(typeof out === 'string', 'output is a string');
  assert.ok(out.length > 100, 'output is non-trivial');
});

test('emits TagCanvas.Start on resCanvas', () => {
  assert.match(renderTagCloudJs(baseOpts), /TagCanvas\.Start\('resCanvas'\);/);
});

test('values are interpolated literally — happy path', () => {
  const out = renderTagCloudJs({
    ...baseOpts,
    textFont: 'Helvetica',
    textColour: '#abc',
  });
  assert.match(out, /TagCanvas\.textFont = "Helvetica";/);
  assert.match(out, /TagCanvas\.textColour = "#abc";/);
});

// --- bug 1 regression: replace() $-pattern interpretation ----------------

test('bug 1 regression: textFont containing $& is round-tripped intact', () => {
  const out = renderTagCloudJs({ ...baseOpts, textFont: 'My$&Font' });
  // The replacement substring "$&" must appear LITERALLY in the output,
  // not interpreted as a back-reference pattern. JSON.stringify wraps
  // the value in quotes; the dollar/ampersand bytes survive verbatim.
  assert.match(out, /TagCanvas\.textFont = "My\$&Font";/);
  assert.ok(!out.includes('${textFont}'),
    'no template marker should leak into the rendered output');
});

test('bug 1 regression: textFont containing $$ is round-tripped intact', () => {
  const out = renderTagCloudJs({ ...baseOpts, textFont: 'A$$B' });
  assert.match(out, /TagCanvas\.textFont = "A\$\$B";/);
});

test('bug 1 regression: textFont containing $1 is round-tripped intact', () => {
  const out = renderTagCloudJs({ ...baseOpts, textFont: 'X$1Y' });
  assert.match(out, /TagCanvas\.textFont = "X\$1Y";/);
});

test('bug 1 regression: textFont with backslashes is escaped safely', () => {
  const out = renderTagCloudJs({ ...baseOpts, textFont: 'Path\\with\\back' });
  // JSON.stringify escapes each backslash as \\ in the source.
  assert.match(out, /TagCanvas\.textFont = "Path\\\\with\\\\back";/);
});

test('bug 1 regression: textFont with double-quotes is escaped safely', () => {
  const out = renderTagCloudJs({ ...baseOpts, textFont: 'a"b' });
  assert.match(out, /TagCanvas\.textFont = "a\\"b";/);
});

test('bug 1 regression: textFont containing newline is escaped safely', () => {
  const out = renderTagCloudJs({ ...baseOpts, textFont: 'a\nb' });
  // \n inside the value becomes the two-char escape \n in the source.
  assert.match(out, /TagCanvas\.textFont = "a\\nb";/);
});

// --- numeric / boolean knobs --------------------------------------------

test('textHeight: 0 emits literal 0 (not defaulted)', () => {
  const out = renderTagCloudJs({ ...baseOpts, textHeight: 0 });
  assert.match(out, /var textHeight = 0;/);
});

test('maxSpeed: 0 emits literal 0', () => {
  const out = renderTagCloudJs({ ...baseOpts, maxSpeed: 0 });
  assert.match(out, /TagCanvas\.maxSpeed = 0;/);
});

test('pauseOnSelected: false emits TagCanvas.freezeActive = false', () => {
  const out = renderTagCloudJs({ ...baseOpts, pauseOnSelected: false });
  assert.match(out, /TagCanvas\.freezeActive = false;/);
});

test('pauseOnSelected: true emits TagCanvas.freezeActive = true', () => {
  const out = renderTagCloudJs({ ...baseOpts, pauseOnSelected: true });
  assert.match(out, /TagCanvas\.freezeActive = true;/);
});

test('numeric coercion: textHeight string "20" → emitted as number 20', () => {
  const out = renderTagCloudJs({ ...baseOpts, textHeight: '20' });
  assert.match(out, /var textHeight = 20;/);
});

// --- #50: bootstrap no longer clobbers window.onload or throws ------------

test('bootstrap registers a load listener instead of replacing window.onload', () => {
  const out = renderTagCloudJs(baseOpts);
  assert.ok(!out.includes('window.onload'));
  assert.match(out, /window\.addEventListener\('load', start\)/);
  assert.ok(!out.includes('console.log'));
});

test('bootstrap is a no-op on pages without #resCanvas and guards the container', () => {
  const out = renderTagCloudJs(baseOpts);
  assert.match(out, /if \(!document\.getElementById\('resCanvas'\) \|\| typeof TagCanvas === 'undefined'\) return;/);
  assert.match(out, /if \(container\) container\.style\.display = 'none';/);
});

test('non-inject bootstrap carries no tag data or mount code', () => {
  const out = renderTagCloudJs(baseOpts, [{ name: 'x', url: '/x' }]);
  assert.ok(!out.includes('var tags'));
});

// --- #48: inject mode ------------------------------------------------------

test('inject bootstrap embeds tags as JSON and builds links with textContent', () => {
  const out = renderTagCloudJs({ ...baseOpts, inject: true, mount: '#a, .b ,' },
    [{ name: '</script><b>', url: '/tags/x/' }]);
  assert.ok(out.includes('var tags = [{"name":"</script><b>","url":"/tags/x/"}];'));
  assert.ok(out.includes('var selectors = ["#a",".b"];'));
  assert.match(out, /a\.textContent = tags\[j\]\.name;/);
  assert.ok(!out.includes('innerHTML'));
  new Function(out); // syntactically valid
});

test('inject bootstrap without a tag list emits an empty array', () => {
  const out = renderTagCloudJs({ ...baseOpts, inject: true, mount: '#a' });
  assert.ok(out.includes('var tags = [];'));
});

// --- v3.1.1: weighted, crisp, scroll-friendly ball ------------------------
//
// These tests execute the generated bootstrap against a minimal fake DOM and
// a fake TagCanvas, so they check behaviour, not source text.

function fakeEnv(o) {
  o = o || {};
  const starts = [];
  const container = { style: {} };
  // By default CSS sizes the canvas (clientWidth/Height stay put when the
  // attributes change). `attrSized` makes the box follow the attributes, as
  // it does when no CSS width or height applies.
  const cssW = o.clientWidth === undefined ? 250 : o.clientWidth;
  const cssH = o.clientHeight === undefined ? cssW : o.clientHeight;
  const pad = o.padding || 0; // clientWidth includes padding; computed width does not
  const canvas = {
    width: o.width === undefined ? 250 : o.width,
    height: o.height === undefined ? 250 : o.height,
    style: {},
    links: (o.sizes || ['10px', '20px']).map(function (fs) { return { fs: fs }; }),
    getElementsByTagName: function () { return this.links; },
    get clientWidth() {
      if (this.style.width) return parseFloat(this.style.width) + 2 * pad;
      return (o.attrSized ? this.width : cssW) + 2 * pad;
    },
    get clientHeight() {
      if (this.style.height) return parseFloat(this.style.height) + 2 * pad;
      return (o.attrSized ? this.height : cssH) + 2 * pad;
    },
  };
  const ids = { resCanvas: canvas, myCanvasContainer: container };
  const TagCanvas = {
    tc: {},
    Start: function (id) {
      const snap = {};
      for (const k of Object.keys(this)) {
        if (typeof this[k] !== 'function' && k !== 'tc') snap[k] = this[k];
      }
      snap.canvasWidth = canvas.width;
      snap.canvasHeight = canvas.height;
      starts.push(snap);
      if (o.failStarts && starts.length <= o.failStarts) {
        if (o.replaceOnFail) ids.resCanvas = { replaced: true };
        throw new Error('boom');
      }
      this.tc[id] = { Wheel: function () { throw new Error('Wheel must not be called'); } };
    },
  };
  const window = {
    devicePixelRatio: o.dpr,
    getComputedStyle: o.noComputedStyle ? undefined
      : function (el) {
        if (el !== canvas) return { fontSize: el.fs };
        return { width: (canvas.clientWidth - 2 * pad) + 'px',
          height: (canvas.clientHeight - 2 * pad) + 'px' };
      },
    addEventListener: function () {},
  };
  const document = {
    readyState: 'complete',
    getElementById: function (id) { return ids[id] || null; },
  };
  return { window, document, TagCanvas, canvas, container, starts };
}

function run(out, env) {
  new Function('window', 'document', 'TagCanvas', out)(env.window, env.document, env.TagCanvas);
  return env;
}

test('weights tags by their font-size when sizes differ', () => {
  const env = run(renderTagCloudJs(baseOpts), fakeEnv({ dpr: 1 }));
  assert.equal(env.starts.length, 1);
  const s = env.starts[0];
  assert.equal(s.weight, true);
  assert.equal(s.weightMode, 'size');
  assert.equal(s.weightSizeMin, 9);
  assert.equal(s.weightSizeMax, 19.5);
  assert.equal(s.textHeight, 15);
});

test('leaves weighting off when every tag has the same size', () => {
  const env = run(renderTagCloudJs(baseOpts), fakeEnv({ dpr: 1, sizes: ['12px', '12px'] }));
  assert.equal(env.starts[0].weight, false);
});

test('leaves weighting off when textHeight is too small to weight safely', () => {
  const env = run(renderTagCloudJs({ ...baseOpts, textHeight: 1 }), fakeEnv({ dpr: 1 }));
  assert.equal(env.starts[0].weight, false);
  assert.equal(env.starts[0].textHeight, 1);
  // 10 is the smallest textHeight whose weighted minimum stays >= 6px.
  assert.equal(run(renderTagCloudJs({ ...baseOpts, textHeight: 9 }), fakeEnv({ dpr: 1 })).starts[0].weight, false);
  assert.equal(run(renderTagCloudJs({ ...baseOpts, textHeight: 10 }), fakeEnv({ dpr: 1 })).starts[0].weight, true);
});

test('leaves weighting off without getComputedStyle', () => {
  const env = run(renderTagCloudJs(baseOpts), fakeEnv({ dpr: 1, noComputedStyle: true }));
  assert.equal(env.starts[0].weight, false);
});

test('never calls Wheel(true); wheel zoom is off so the page can scroll', () => {
  const env = run(renderTagCloudJs(baseOpts), fakeEnv({ dpr: 1 }));
  assert.equal(env.starts[0].wheelZoom, false);
  assert.equal(env.starts[0].zoom, 0.8);
  assert.ok(!renderTagCloudJs(baseOpts).includes('Wheel('));
});

test('HiDPI: backing store follows rendered width × devicePixelRatio', () => {
  const env = run(renderTagCloudJs(baseOpts), fakeEnv({ dpr: 2, clientWidth: 200 }));
  const s = env.starts[0];
  assert.equal(s.canvasWidth, 400);
  assert.equal(s.canvasHeight, 400);
  assert.equal(s.textHeight, 15 * 1.6);
  assert.equal(s.weightSizeMin, 9 * 1.6);
  assert.equal(s.weightSizeMax, 19.5 * 1.6);
});

test('HiDPI: leaves CSS-sized canvases alone', () => {
  const env = run(renderTagCloudJs(baseOpts), fakeEnv({ dpr: 2, clientWidth: 200 }));
  assert.deepEqual(env.canvas.style, {});
});

test('HiDPI: pins the old size when no CSS sizes the canvas', () => {
  const env = run(renderTagCloudJs(baseOpts), fakeEnv({ dpr: 2, attrSized: true }));
  assert.equal(env.starts[0].canvasWidth, 500);
  assert.deepEqual(env.canvas.style, { width: '250px', height: '250px' });
  assert.equal(env.canvas.clientWidth, 250);
  assert.equal(env.canvas.clientHeight, 250);
});

test('HiDPI: a padded canvas keeps its box when pinned', () => {
  const env = run(renderTagCloudJs(baseOpts), fakeEnv({ dpr: 2, attrSized: true, padding: 10 }));
  assert.deepEqual(env.canvas.style, { width: '250px', height: '250px' });
  assert.equal(env.canvas.clientWidth, 270);
});

test('HiDPI: pins from client size when getComputedStyle is missing', () => {
  const env = run(renderTagCloudJs(baseOpts), fakeEnv({ dpr: 2, attrSized: true, noComputedStyle: true }));
  assert.deepEqual(env.canvas.style, { width: '250px', height: '250px' });
});

test('HiDPI: caps devicePixelRatio at 2 and keeps non-square aspect', () => {
  const env = run(renderTagCloudJs(baseOpts),
    fakeEnv({ dpr: 3, width: 300, height: 150, clientWidth: 300, clientHeight: 150 }));
  assert.equal(env.starts[0].canvasWidth, 600);
  assert.equal(env.starts[0].canvasHeight, 300);
});

test('no scaling at DPR 1, without devicePixelRatio, or on a hidden canvas', () => {
  for (const o of [{ dpr: 1 }, {}, { dpr: 2, clientWidth: 0 }]) {
    const env = run(renderTagCloudJs(baseOpts), fakeEnv(o));
    assert.equal(env.starts[0].canvasWidth, 250, JSON.stringify(o));
    assert.equal(env.starts[0].textHeight, 15, JSON.stringify(o));
  }
});

test('a scaled start that throws retries once unscaled', () => {
  const env = run(renderTagCloudJs(baseOpts), fakeEnv({ dpr: 2, failStarts: 1 }));
  assert.equal(env.starts.length, 2);
  assert.equal(env.starts[0].canvasWidth, 500);
  assert.equal(env.starts[1].canvasWidth, 250);
  assert.equal(env.starts[1].canvasHeight, 250);
  assert.equal(env.starts[1].textHeight, 15);
  assert.equal(env.container.style.display, undefined);
});

test('no retry when TagCanvas replaced the canvas; the container is hidden', () => {
  const env = run(renderTagCloudJs(baseOpts),
    fakeEnv({ dpr: 2, failStarts: 1, replaceOnFail: true }));
  assert.equal(env.starts.length, 1);
  assert.equal(env.container.style.display, 'none');
});

test('an unscaled start that throws hides the container without retrying', () => {
  const env = run(renderTagCloudJs(baseOpts), fakeEnv({ dpr: 1, failStarts: 1 }));
  assert.equal(env.starts.length, 1);
  assert.equal(env.container.style.display, 'none');
});

test('a retry that also throws hides the container', () => {
  const env = run(renderTagCloudJs(baseOpts), fakeEnv({ dpr: 2, failStarts: 2 }));
  assert.equal(env.starts.length, 2);
  assert.equal(env.container.style.display, 'none');
});

test('inject bootstrap gives each link its build-time font size', () => {
  const out = renderTagCloudJs({ ...baseOpts, inject: true, mount: '#a' },
    [{ name: 'x', url: '/x', size: 16.67 }]);
  assert.match(out, /a\.style\.fontSize = tags\[j\]\.size \+ 'px';/);
  assert.ok(!out.includes('innerHTML'));
});
