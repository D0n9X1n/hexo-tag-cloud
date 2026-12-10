'use strict';

/**
 * Smoke E2E — proves the plugin's runtime contract end-to-end against
 * a real generated Hexo site:
 *
 *   1. The fixture homepage loads (HTTP 200).
 *   2. Both `tagcloud.js` and `tagcanvas.js` are referenced from the
 *      page as top-level <script src=...> tags.
 *   3. Both scripts are themselves served (HTTP 200).
 *   4. The generated `tagcloud.js` contains the TagCanvas.Start
 *      bootstrap call against the canvas id the README documents.
 *
 * Sub-project B will add CJK-tag assertions and visual checks; D will
 * fan this spec out across themes.
 */

const { test, expect } = require('./fixtures');

test('homepage loads with both plugin scripts wired in', async ({ page, siteUrl }) => {
  const response = await page.goto(siteUrl + '/');
  expect(response.status(), 'GET / must return 200').toBe(200);

  const scripts = await page.locator('script[src]').evaluateAll(
    (els) => els.map((el) => el.getAttribute('src')));

  expect(scripts.some((s) => /\/js\/tagcloud\.js$/.test(s)),
    `expected a <script src="…/js/tagcloud.js"> on /, got: ${JSON.stringify(scripts)}`
  ).toBe(true);

  expect(scripts.some((s) => /\/js\/tagcanvas\.js$/.test(s)),
    `expected a <script src="…/js/tagcanvas.js"> on /, got: ${JSON.stringify(scripts)}`
  ).toBe(true);
});

test('plugin scripts are served and tagcloud.js bootstraps TagCanvas', async ({ request, siteUrl }) => {
  const tagcloud = await request.get(siteUrl + '/js/tagcloud.js');
  expect(tagcloud.status(), '/js/tagcloud.js HTTP status').toBe(200);
  const tagcloudBody = await tagcloud.text();
  expect(tagcloudBody,
    'tagcloud.js must call TagCanvas.Start on the resCanvas element'
  ).toContain("TagCanvas.Start('resCanvas'");

  const tagcanvas = await request.get(siteUrl + '/js/tagcanvas.js');
  expect(tagcanvas.status(), '/js/tagcanvas.js HTTP status').toBe(200);
  const tagcanvasBody = await tagcanvas.text();
  expect(tagcanvasBody.length,
    'tagcanvas.js must be a non-trivial library bundle'
  ).toBeGreaterThan(1000);
});

test('TagCanvas loads CJK / Cyrillic / HTML-special tags from the DOM (B/T7)',
    async ({ page, siteUrl }) => {
  await page.goto(siteUrl + '/');
  await page.waitForFunction(() => (
    // eslint-disable-next-line no-undef
    typeof TagCanvas !== 'undefined' &&
    // eslint-disable-next-line no-undef
    TagCanvas.tc && TagCanvas.tc.resCanvas &&
    // eslint-disable-next-line no-undef
    Array.isArray(TagCanvas.tc.resCanvas.taglist) &&
    // eslint-disable-next-line no-undef
    TagCanvas.tc.resCanvas.taglist.length > 0
  ));

  const result = await page.evaluate(() => {
    // eslint-disable-next-line no-undef
    const tc = TagCanvas.tc.resCanvas;
    const texts = (tc.taglist || []).map((t) => t.text_original);
    // eslint-disable-next-line no-undef
    const cv = document.getElementById('resCanvas');
    const data = cv.getContext('2d').getImageData(0, 0, cv.width, cv.height).data;
    let opaque = 0;
    for (let i = 0; i < data.length; i += 4) if (data[i + 3] > 0) opaque++;
    return { texts, opaque };
  });

  // Spec AC #4 — superset of CJK / Cyrillic / `+` tags.
  for (const required of ['中文', '日本語', '한국어', 'Привет', 'C++']) {
    expect(result.texts,
      `missing required tag "${required}"; got: ${JSON.stringify(result.texts)}`
    ).toContain(required);
  }

  // T5 regression — HTML-special characters render literally, not
  // double-decoded into different glyphs.
  expect(result.texts, 'A&B (literal ampersand) must be present').toContain('A&B');
  expect(result.texts, 'quote"tag (literal double-quote) must be present').toContain('quote"tag');

  // Non-zero canvas pixel count proves TagCanvas actually rendered something.
  expect(result.opaque,
    `canvas must render some opaque pixels; got: ${result.opaque}`
  ).toBeGreaterThan(100);
});

/* global window, document */ // page.evaluate / addInitScript bodies run in the browser
test.describe('v3.1.1 ball: weighted, crisp, scroll-friendly', () => {
  test.use({ deviceScaleFactor: 2 });

  test('HiDPI backing store, weighted sizes, and the page scrolls over the cloud',
      async ({ page, siteUrl }) => {
    // A sidebar-sized canvas on a page tall enough to scroll.
    await page.addInitScript(() => {
      document.addEventListener('DOMContentLoaded', () => {
        const s = document.createElement('style');
        s.textContent = '#resCanvas{width:280px!important} body{min-height:3000px}';
        document.head.appendChild(s);
      });
    });
    await page.goto(siteUrl + '/');
    await page.waitForFunction(() => (
      // eslint-disable-next-line no-undef
      typeof TagCanvas !== 'undefined' && TagCanvas.tc && TagCanvas.tc.resCanvas
    ));
    const r = await page.evaluate(() => {
      // eslint-disable-next-line no-undef
      const tc = TagCanvas.tc.resCanvas;
      const cv = document.getElementById('resCanvas');
      const heights = new Set(tc.taglist.map((t) => Math.round(t.textHeight * 10)));
      return { w: cv.width, h: cv.height, cssW: cv.clientWidth, weight: tc.weight,
        distinct: heights.size };
    });
    expect(r.w, 'backing store = rendered width x DPR').toBe(Math.round(r.cssW * 2));
    expect(r.h).toBe(r.w);
    expect(r.weight, 'tags with different post counts are weighted').toBe(true);
    expect(r.distinct, 'weighted tags render at more than one size').toBeGreaterThan(1);

    const box = await page.locator('#resCanvas').boundingBox();
    await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
    const before = await page.evaluate(() => window.scrollY);
    await page.mouse.wheel(0, 300);
    await page.waitForFunction((y) => window.scrollY > y, before);
  });
});

test.describe('v3.1.1 ball: on-page size never changes', () => {
  async function measure(page, siteUrl, css) {
    await page.addInitScript((rule) => {
      document.addEventListener('DOMContentLoaded', () => {
        const c = document.getElementById('resCanvas');
        c.removeAttribute('style');
        const s = document.createElement('style');
        s.textContent = rule;
        document.head.appendChild(s);
      });
    }, css);
    await page.goto(siteUrl + '/');
    await page.waitForFunction(() => (
      typeof TagCanvas !== 'undefined' && TagCanvas.tc && TagCanvas.tc.resCanvas  // eslint-disable-line no-undef
    ));
    return page.evaluate(() => {
      const c = document.getElementById('resCanvas');
      const r = c.getBoundingClientRect();
      return { w: c.width, cssW: r.width, cssH: r.height };
    });
  }

  test.describe('at DPR 1', () => {
    test.use({ deviceScaleFactor: 1 });
    test('a 250px canvas keeps its 250x250 backing store', async ({ page, siteUrl }) => {
      const r = await measure(page, siteUrl, '#resCanvas{width:250px}');
      expect(r).toEqual({ w: 250, cssW: 250, cssH: 250 });
    });
  });

  test.describe('at DPR 2', () => {
    test.use({ deviceScaleFactor: 2 });
    test('a canvas no CSS sizes keeps its 250x250 box', async ({ page, siteUrl }) => {
      const r = await measure(page, siteUrl, '#resCanvas{display:block}');
      expect(r).toEqual({ w: 250, cssW: 250, cssH: 250 });
    });
    test('a padded canvas no CSS sizes keeps its 270x270 box', async ({ page, siteUrl }) => {
      const r = await measure(page, siteUrl,
        '#resCanvas{display:block;box-sizing:content-box;padding:10px}');
      expect(r).toEqual({ w: 250, cssW: 270, cssH: 270 });
    });
    test('a flex-grow canvas keeps its width and its sibling\'s', async ({ page, siteUrl }) => {
      await page.addInitScript(() => {
        document.addEventListener('DOMContentLoaded', () => {
          const c = document.getElementById('resCanvas');
          const row = document.createElement('div');
          row.id = 'row';
          const sib = document.createElement('div');
          sib.id = 'sib';
          c.parentNode.insertBefore(row, c);
          row.appendChild(c);
          row.appendChild(sib);
        });
      });
      const r = await measure(page, siteUrl,
        '#row{display:flex;width:550px} #resCanvas,#sib{flex:1 1 auto;min-width:0} #sib{width:100px}');
      const sib = await page.evaluate(() => document.getElementById('sib').getBoundingClientRect().width);
      expect(r.cssW).toBe(350);
      expect(sib).toBe(200);
    });
  });
});
