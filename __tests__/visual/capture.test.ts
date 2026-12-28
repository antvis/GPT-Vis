import assert from 'node:assert/strict';
import { accessSync, mkdirSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import {
  chromium,
  type Browser,
  type BrowserContext,
  type BrowserContextOptions,
  type Page,
} from 'playwright';
import { afterAll, beforeAll, describe, it } from 'vitest';
import type * as GPTVisModule from '../../src';
import type { Bullet as BulletFactory, GPTVis as GPTVisConstructor } from '../../src';
import { visualCases } from './cases';
import type { VisualFixture } from './fixture';

const VIEWPORT = { width: 480, height: 320 };
const NARROW = 320;
const browserOptions: BrowserContextOptions = {
  viewport: VIEWPORT,
  deviceScaleFactor: 1,
  locale: 'en-US',
  timezoneId: 'UTC',
  colorScheme: 'light',
  reducedMotion: 'reduce',
  serviceWorkers: 'block',
};
const screenshotOptions = { animations: 'disabled', caret: 'hide' } as const;
const bundle = resolve('dist/umd/index.min.js');
const output = resolve(process.env.VISUAL_OUTPUT_DIR || 'test-results/visualci');

async function newVisualContext(browser: Browser) {
  const context = await browser.newContext(browserOptions);
  // The only script is the local bundle; charts must not fetch any live data or assets.
  await context.route(/^https?:/, (route) => route.abort());
  await context.routeWebSocket(/^wss?:/, (socket) => socket.close());
  return context;
}

async function nextPaint(page: Page) {
  await page.evaluate(async () => {
    await document.fonts.ready;
    await new Promise<void>((resolve) => {
      const fallback = setTimeout(resolve, 250);
      requestAnimationFrame(() =>
        requestAnimationFrame(() => {
          clearTimeout(fallback);
          resolve();
        }),
      );
    });
  });
}

// An attached canvas is not readiness. Check the composited chart, regardless of its renderer.
async function painted(page: Page, buffer: Buffer) {
  return page.evaluate(async (png) => {
    const image = new Image();
    image.src = `data:image/png;base64,${png}`;
    await image.decode();
    const ctx = new OffscreenCanvas(image.width, image.height).getContext('2d')!;
    ctx.drawImage(image, 0, 0);
    const { data } = ctx.getImageData(0, 0, image.width, image.height);
    const pixels = new Uint32Array(data.buffer, data.byteOffset, data.byteLength / 4);
    const counts = new Map<number, number>();
    let max = 0;
    let samples = 0;
    for (let i = 0; i < pixels.length; i += 5) {
      const count = (counts.get(pixels[i]) ?? 0) + 1;
      counts.set(pixels[i], count);
      max = Math.max(max, count);
      samples++;
    }
    return counts.size >= 8 && samples - max > samples * 0.004;
  }, buffer.toString('base64'));
}

async function stableScreenshot(page: Page, errors: string[], frozen = false): Promise<Buffer> {
  let previous: Buffer | undefined;
  let matching = 0;
  const deadline = Date.now() + 6_000;
  do {
    assert.equal(errors.length, 0, errors.join('\n'));
    if (!frozen) await nextPaint(page);
    const current = await page.screenshot(screenshotOptions);
    assert.equal(errors.length, 0, errors.join('\n'));
    matching = previous?.equals(current) ? matching + 1 : 0;
    if (matching >= 2 && (await painted(page, current))) return current;
    previous = current;
    // Late layout/ResizeObserver passes can occur after the first painted frame.
    await new Promise((resolve) => setTimeout(resolve, 75));
  } while (Date.now() < deadline);
  throw new Error('Chart did not paint stable, non-empty content');
}

async function countColor(
  page: Page,
  png: Buffer,
  color: [number, number, number],
  tolerance = 20,
) {
  return page.evaluate(
    async ({ encoded, color, tolerance }) => {
      const image = new Image();
      image.src = `data:image/png;base64,${encoded}`;
      await image.decode();
      const ctx = new OffscreenCanvas(image.width, image.height).getContext('2d')!;
      ctx.drawImage(image, 0, 0);
      const { data } = ctx.getImageData(0, 0, image.width, image.height);
      let count = 0;
      for (let i = 0; i < data.length; i += 4) {
        if (color.every((channel, offset) => Math.abs(channel - data[i + offset]) < tolerance))
          count++;
      }
      return count;
    },
    { encoded: png.toString('base64'), color, tolerance },
  );
}

async function renderCase(context: BrowserContext, spec: VisualFixture) {
  // Playwright's clock affects a whole browser context, not just its calling page.
  const frozen = spec.chart === 'liquid';
  const isolated = frozen ? await newVisualContext(context.browser()!) : undefined;
  const page = await (isolated ?? context).newPage();
  let timedOut = false;
  const timeout = setTimeout(() => {
    timedOut = true;
    void page.close().catch(() => {});
  }, 20_000);
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  page.on('console', (message) => {
    if (message.type() === 'error') errors.push(message.text());
  });
  page.setDefaultTimeout(6_000);
  const { width, height } = spec.viewport ?? {
    width: spec.narrow ? NARROW : VIEWPORT.width,
    height: VIEWPORT.height,
  };
  try {
    await page.setViewportSize({ width, height });
    await page.setContent(`<!doctype html><html lang="en"><meta charset="utf-8"><style>
      * { box-sizing: border-box; }
      body { margin: 0; font: 14px Arial, sans-serif; }
      #frame { width: ${width}px; height: ${height}px; overflow: hidden; background: #fff; }
      #chart { width: 100%; height: 100%; }
      .gpt-vis-summary { padding: 12px; }
      </style><div id="frame"><div id="chart"></div></div></html>`);
    // Reset the random stream for each instance, including its unannotated control.
    await page.evaluate(() => {
      let seed = 42;
      Math.random = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 2 ** 32;
    });
    if (frozen) {
      // G2's liquid shape runs a perpetual wave even with mark animation disabled.
      const epoch = Date.UTC(2026, 0, 1);
      await page.clock.install({ time: epoch });
      await page.clock.pauseAt(epoch + 10_000);
    }
    await page.addScriptTag({ path: bundle });
    await page.evaluate(() => document.fonts.ready);
    await page.evaluate(
      ({ input, width, height, theme, wrapper, locale }) => {
        const { GPTVis } = (window as unknown as { GPTVis: { GPTVis: typeof GPTVisConstructor } })
          .GPTVis;
        const chart = new GPTVis({
          container: '#chart',
          width,
          height,
          theme,
          wrapper,
          locale,
        });
        chart.render(input);
      },
      {
        input: spec.input,
        width,
        height: spec.wrapper ? height - 48 : height,
        theme: spec.theme,
        wrapper: spec.wrapper,
        locale: spec.locale ?? 'en-US',
      },
    );
    if (frozen) await page.clock.runFor(480);

    const frame = page.locator('#frame');
    if (spec.chart === 'table') {
      assert.ok(
        (await frame.locator('tbody td').first().innerText()).trim(),
        'Table needs a data cell',
      );
    } else if (spec.chart === 'summary') {
      assert.ok(
        (await frame.locator('.gpt-vis-summary').innerText()).trim().length > 20,
        'Summary needs rendered text',
      );
    } else if (spec.chart === 'flow-diagram') {
      await frame.locator('[data-node-key]').first().waitFor({ state: 'visible' });
    } else if (spec.chart === 'concat' || spec.chart === 'facet') {
      const panels = await frame.locator('.gpt-vis-panel').all();
      assert.ok(panels.length > 1, 'Composition needs multiple panels');
      for (const panel of panels) {
        await panel.locator('canvas:visible').first().waitFor({ state: 'visible' });
        const bounds = await panel.boundingBox();
        assert.ok(bounds && bounds.x >= 0 && bounds.y >= 0);
        assert.ok(bounds.x + bounds.width <= width && bounds.y + bounds.height <= height);
      }
    } else {
      const content = spec.wrapper ? frame.locator('.gpt-vis-wrapper-chart-container') : frame;
      await content.locator('canvas:visible, svg:visible').first().waitFor({ state: 'visible' });
    }
    const chart = await stableScreenshot(page, errors, frozen);
    if (spec.tooltipAt) {
      await page.mouse.move(spec.tooltipAt.x, spec.tooltipAt.y);
      const tooltip = frame.locator('.g2-tooltip');
      await tooltip.waitFor({ state: 'visible' });
      assert.ok((await tooltip.innerText()).trim(), 'Tooltip needs rendered content');
      return await stableScreenshot(page, errors);
    }
    if (!spec.wrapper) return chart;

    // Exercise the wrapper's DOM as well as the chart beneath it.
    const codeTab = frame.locator('[data-tab=code]');
    await codeTab.click();
    assert.equal(await codeTab.getAttribute('aria-selected'), 'true');
    const code = frame.locator('.gpt-vis-wrapper-code');
    await code.waitFor({ state: 'visible' });
    assert.ok(
      (await code.innerText()).includes(spec.chart),
      'Wrapper must display its chart input',
    );
    await page.mouse.move(0, 0);
    return await stableScreenshot(page, errors);
  } catch (error) {
    if (timedOut) throw new Error('Chart exceeded the 20s render deadline');
    if (errors.length) throw new Error([...new Set(errors)].join('\n'));
    throw error;
  } finally {
    clearTimeout(timeout);
    if (isolated) await isolated.close();
    else await page.close();
  }
}

describe.skipIf(process.env.CAPTURE_VISUAL !== 'true')('Chromium screenshots', () => {
  let browser: Browser | undefined;
  let context: BrowserContext;
  const controls = new Map<string, Buffer>();

  beforeAll(async () => {
    accessSync(bundle);
    mkdirSync(output, { recursive: true });
    browser = await chromium.launch({ args: ['--disable-lcd-text'] });
    context = await newVisualContext(browser);
  }, 30_000);

  afterAll(async () => {
    await browser?.close();
  });

  it('renders scatter Syntax as streamed coordinates arrive without relaxing JSON validation', async () => {
    const page = await context!.newPage();
    try {
      const errors: string[] = [];
      page.on('pageerror', (error) => errors.push(error.message));
      await page.setContent('<div id="chart" style="width:480px;height:320px"></div>');
      await page.addScriptTag({ path: bundle });
      await page.evaluate(() => {
        const host = window as unknown as { renderedLabels: Set<string> };
        host.renderedLabels = new Set();
        const { fillText } = CanvasRenderingContext2D.prototype;
        CanvasRenderingContext2D.prototype.fillText = function (text, x, y, maxWidth) {
          if (this.canvas.closest('#chart')) host.renderedLabels.add(text);
          return fillText.call(this, text, x, y, maxWidth);
        };
      });
      const render = (config: string | Record<string, unknown>) =>
        page.evaluate((input) => {
          const host = window as unknown as {
            GPTVis: { GPTVis: typeof GPTVisConstructor };
            streamChart?: GPTVisConstructor;
          };
          host.streamChart ??= new host.GPTVis.GPTVis({ container: '#chart' });
          host.streamChart.render(input);
        }, config);
      const partial = 'vis scatter\nlabel true\ndata\n  - x 1';
      const second = `${partial}\n    y 2\n    label First observation\n  - x 3`;
      const hasLabel = (label: string) =>
        page.waitForFunction(
          (text) => (window as unknown as { renderedLabels: Set<string> }).renderedLabels.has(text),
          label,
          { timeout: 5_000 },
        );
      await render(partial);
      await nextPaint(page);
      await render(second);
      await hasLabel('First observation');
      await render(`${second}\n    y -4\n    label Second observation`);
      await hasLabel('Second observation');
      await assert.rejects(render({ type: 'scatter', data: [{ x: 1 }] }), /axis y needs/);
      await assert.rejects(render(`${partial}\n    y false`), /axis y needs/);
      assert.deepEqual(errors, []);
    } finally {
      await page.close();
    }
  }, 15_000);

  it.each(['Column', 'Line', 'Histogram'] as const)(
    'keeps the tapped %s tooltip until dismissal',
    async (type) => {
      const touch = await browser!.newContext({ ...browserOptions, hasTouch: true });
      try {
        const page = await touch.newPage();
        const errors: string[] = [];
        page.on('pageerror', (error) => errors.push(error.message));
        page.setDefaultTimeout(3000);
        await page.setContent(
          '<style>body{margin:0}#chart{width:320px;height:320px}</style><div id="chart"></div>',
        );
        await page.addScriptTag({ path: bundle });
        await page.evaluate((type) => {
          const { Column, Line, Histogram } = (window as unknown as { GPTVis: typeof GPTVisModule })
            .GPTVis;
          if (type === 'Column') {
            Column({ container: 'body > #chart' }).render({
              data: [
                { category: 'North', value: 15 },
                { category: 'South', value: 14 },
              ],
            });
          } else if (type === 'Histogram') {
            Histogram({ container: '#chart' }).render({
              data: [1, 2, 2, 3, 3, 3, 4, 4, 5],
              binNumber: 4,
            });
          } else {
            Line({ container: 'chart' }).render({
              data: [
                { time: 'North', value: 15 },
                { time: 'South', value: 14 },
              ],
            });
          }
        }, type);
        await stableScreenshot(page, errors);
        const tip = page.locator('#chart .g2-tooltip');
        const taps =
          type === 'Histogram'
            ? ([
                [190, '4, 5'],
                [150, '3, 4'],
              ] as const)
            : ([
                [125, 'North'],
                [215, 'South'],
              ] as const);
        for (const [x, text] of taps) {
          await page.touchscreen.tap(x, 160);
          await tip.filter({ hasText: text }).waitFor({ state: 'visible' });
          await nextPaint(page);
          assert.ok(await tip.isVisible());
        }
        await page.keyboard.press('Escape');
        await tip.waitFor({ state: 'hidden' });
        await page.touchscreen.tap(taps[0][0], 160);
        await tip.waitFor({ state: 'visible' });
        await page.touchscreen.tap(2, 2);
        await tip.waitFor({ state: 'hidden' });
        assert.deepEqual(errors, []);
      } finally {
        await touch.close();
      }
    },
    15000,
  );

  it('aligns range paint with its background on a transposed value axis', async () => {
    const page = await context!.newPage();
    try {
      const fixture = visualCases.find(({ id }) => id === 'annotation-range-bar-partial-values')!;
      const image = await renderCase(context, fixture);
      const bounds = await page.evaluate(async (png) => {
        const image = new Image();
        image.src = `data:image/png;base64,${png}`;
        await image.decode();
        const ctx = new OffscreenCanvas(image.width, image.height).getContext('2d')!;
        ctx.drawImage(image, 0, 0);
        const pixels = ctx.getImageData(0, 0, image.width, image.height).data;
        const background: number[] = [],
          bar: number[] = [];
        for (let i = 0; i < pixels.length; i += 4) {
          const x = (i / 4) % image.width;
          if (pixels[i] - pixels[i + 1] > 100) bar.push(x);
          else if (pixels[i] > 240 && pixels[i] - pixels[i + 1] > 10) background.push(x);
        }
        return [background, bar].map((xs) => [Math.min(...xs), Math.max(...xs)]);
      }, image.toString('base64'));
      for (const i of [0, 1]) assert.ok(Math.abs(bounds[0][i] - bounds[1][i]) <= 1);
    } finally {
      await page.close();
    }
  });

  it('shows a bullet row beyond the measure and keeps its tooltip open after a tap', async () => {
    const touch = await browser!.newContext({
      ...browserOptions,
      hasTouch: true,
      viewport: { width: 320, height: 370 },
    });
    try {
      const page = await touch.newPage();
      const errors: string[] = [];
      page.on('pageerror', (error) => errors.push(error.message));
      page.setDefaultTimeout(5_000);
      await page.setContent(
        '<style>body{margin:0}#chart{width:320px;height:320px}</style><div id="chart"></div><button>Outside</button>',
      );
      await page.addScriptTag({ path: bundle });
      await page.evaluate(() => {
        const { Bullet } = (window as unknown as { GPTVis: { Bullet: typeof BulletFactory } })
          .GPTVis;
        Bullet({ container: '#chart' }).render({
          data: [
            {
              category: 'North',
              measures: [15],
              targets: [68],
              ranges: [25, 80, 100],
              extra: '112 users',
            },
          ],
          annotations: [{ type: 'sideColumns', columns: [{ field: 'extra', title: 'Gain' }] }],
          style: { palette: ['#12636d'] },
        });
      });
      await stableScreenshot(page, errors);
      const track = { x: 213, y: 160 };
      const tip = page.locator('#chart .g2-tooltip');
      await page.mouse.move(track.x, track.y);
      await tip.waitFor({ state: 'visible' });
      const text = (await tip.innerText()).replace(/\s+/g, ' ');
      assert.equal(text, 'North Actual 15 Target 68 Gain 112 users');
      await page.getByRole('button', { name: 'Outside' }).hover();
      await tip.waitFor({ state: 'hidden' });
      await page.touchscreen.tap(track.x, track.y);
      await tip.waitFor({ state: 'visible' });
      await page.getByRole('button', { name: 'Outside' }).tap();
      await tip.waitFor({ state: 'hidden' });
    } finally {
      await touch.close();
    }
  }, 20_000);

  it('keeps mini bullet values visible outside clipped rows and releases the tooltip', async () => {
    const touch = await browser!.newContext({ ...browserOptions, hasTouch: true });
    try {
      const page = await touch.newPage();
      page.setDefaultTimeout(3000);
      await page.setContent(
        '<div id="chart" style="width:291px;height:76px;overflow:hidden"></div>',
      );
      await page.addScriptTag({ path: bundle });
      const chart = await page.evaluateHandle(() => {
        const { Bullet } = (window as unknown as { GPTVis: { Bullet: typeof BulletFactory } })
          .GPTVis;
        const chart = Bullet({ container: '#chart' });
        chart.render({
          mini: true,
          data: [
            { category: 'Jan', measures: [820], targets: [740, 900], ranges: [500, 1000] },
            { category: 'Feb', measures: [410], targets: [370] },
          ],
          tooltip: { format: '.1f' },
        });
        return chart;
      });
      await nextPaint(page);
      const tip = page.locator('body > .g2-tooltip');
      await page.mouse.move(150, 22);
      await tip.waitFor({ state: 'visible' });
      assert.equal(
        (await tip.innerText()).replace(/\s+/g, ' '),
        'Jan Actual 820.0 Target 740.0 Target 2 900.0',
      );
      const box = await tip.boundingBox();
      assert.ok(box && box.y >= 84 && box.y + box.height <= VIEWPORT.height);
      await page.mouse.move(150, 100);
      await tip.waitFor({ state: 'detached' });
      await page.touchscreen.tap(150, 49);
      await nextPaint(page);
      assert.equal((await tip.innerText()).replace(/\s+/g, ' '), 'Feb Actual 410.0 Target 370.0');
      await chart.evaluate((instance) => instance.destroy());
      assert.equal(await page.locator('.g2-tooltip').count(), 0);
    } finally {
      await touch.close();
    }
  }, 15_000);

  it('releases mini bullet side columns when axes leave too little plot space', async () => {
    const page = await context.newPage();
    const errors: string[] = [];
    page.on('pageerror', (error) => errors.push(error.message));
    try {
      await page.setViewportSize({ width: 160, height: 300 });
      await page.setContent(
        '<style>body{margin:0}div.chart{width:100vw;height:50vh}</style><div class="chart" id="annotated"></div><div class="chart" id="control"></div>',
      );
      await page.addScriptTag({ path: bundle });
      await page.evaluate(() => {
        const { Bullet } = (window as unknown as { GPTVis: typeof GPTVisModule }).GPTVis;
        const data = [
          { category: 'Premium visits', measures: [83000], targets: [72000], gap: '+11K' },
          { category: 'All visits', measures: [90000], targets: [87000], gap: '+3K' },
        ];
        const config = { mini: true, data, axisXTitle: 'Category', axisYTitle: 'Amount' };
        Bullet({ container: '#control' }).render(config);
        Bullet({ container: '#annotated' }).render({
          ...config,
          annotations: [
            { type: 'sideColumns', columns: [{ field: 'gap', title: 'Gap', align: 'right' }] },
          ],
        });
      });
      const matchesControl = async (width: number, height: number) => {
        await page.setViewportSize({ width, height: height * 2 });
        await page.waitForFunction(
          ([w, h]) => document.querySelectorAll(`canvas[width="${w}"][height="${h}"]`).length === 2,
          [width, height],
        );
        await stableScreenshot(page, errors);
        const annotated = await page.locator('#annotated').screenshot();
        return annotated.equals(await page.locator('#control').screenshot());
      };
      assert.equal(await matchesControl(160, 150), true);
      assert.equal(await matchesControl(320, 150), false);
      assert.equal(await matchesControl(320, 90), true);
      assert.equal(await matchesControl(320, 150), false);
    } finally {
      await page.close();
    }
  }, 15_000);

  it('aligns category details after sorting, filtering, and auto-fit', async () => {
    const page = await context!.newPage();
    try {
      await page.setViewportSize({ width: 480, height: 320 });
      await page.setContent(
        '<style>body{margin:0}#chart{width:100vw;height:320px}</style><div id="chart"></div>',
      );
      await page.addScriptTag({ path: bundle });
      await page.evaluate(() => {
        const host = window as unknown as { GPTVis: { GPTVis: typeof GPTVisConstructor } } & {
          glyphs: Record<string, { x: number; y: number }>;
          renderRows: (rows: { y: string; x: number; count: string }[]) => void;
        };
        host.glyphs = {};
        const { fillText } = CanvasRenderingContext2D.prototype;
        CanvasRenderingContext2D.prototype.fillText = function (text, x, y, maxWidth) {
          if (this.canvas.closest('#chart')) {
            const point = this.getTransform().transformPoint({ x, y });
            host.glyphs[text] = { x: point.x, y: point.y };
          }
          return fillText.call(this, text, x, y, maxWidth);
        };
        const chart = new host.GPTVis.GPTVis({ container: '#chart' });
        host.renderRows = (data) => {
          chart.render({
            type: 'scatter',
            data,
            annotations: [{ type: 'sideColumns', columns: [{ field: 'count', title: 'Count' }] }],
          });
        };
      });
      const north = { y: 'North', x: 21, count: '1,234' };
      const south = { y: 'South', x: 37, count: '4,321' };
      const west = { y: 'West', x: 40, count: '987' };
      const draw = (rows: (typeof north)[]) =>
        page.evaluate((data) => {
          (window as any).glyphs = {};
          (window as any).renderRows(data);
        }, rows);
      const glyphs = () =>
        page.evaluate(() => (window as any).glyphs as Record<string, { x: number; y: number }>);

      await draw([north, west, south]);
      await page.waitForFunction(() => (window as any).glyphs['4,321']);
      const first = await glyphs();
      assert.ok(first.North.y < first.South.y);
      assert.ok(first['1,234'].x > 320, 'The details are outside the value plot, on its right');
      assert.ok(Math.abs(first.North.y - first['1,234'].y) < 10);
      assert.ok(Math.abs(first.South.y - first['4,321'].y) < 10);

      await draw([south, north]);
      await page.waitForFunction(() => (window as any).glyphs['1,234']);
      const sorted = await glyphs();
      assert.ok(sorted.South.y < sorted.North.y);
      assert.ok(Math.abs(sorted.South.y - sorted['4,321'].y) < 10);
      assert.ok(Math.abs(sorted.North.y - sorted['1,234'].y) < 10);
      assert.equal(sorted.West, undefined);
      assert.equal(sorted['987'], undefined);

      await page.evaluate(() => {
        (window as any).glyphs = {};
      });
      await page.setViewportSize({ width: 320, height: 320 });
      await page.waitForFunction(
        () => (window as any).glyphs.South && document.querySelector('canvas')?.width === 320,
      );
      const narrow = await glyphs();
      assert.equal(narrow.Count, undefined);
      assert.equal(narrow['1,234'], undefined);
      assert.ok(narrow.South.y < narrow.North.y);
    } finally {
      await page.close();
    }
  }, 20_000);

  it('keeps the second bullet measure visible in a dense plot', async () => {
    const page = await context!.newPage();
    try {
      const errors: string[] = [];
      page.on('pageerror', (error) => errors.push(error.message));
      await page.setViewportSize({ width: 600, height: 240 });
      await page.setContent(
        '<style>body{margin:0}#chart{width:600px;height:240px}</style><div id="chart"></div>',
      );
      await page.addScriptTag({ path: bundle });
      await page.evaluate(() => {
        const { GPTVis } = (window as unknown as { GPTVis: { GPTVis: typeof GPTVisConstructor } })
          .GPTVis;
        new GPTVis({ container: '#chart' }).render({
          type: 'bullet',
          label: false,
          style: { palette: ['#006633', '#ff0000'] },
          data: Array.from({ length: 20 }, (_, i) => ({
            category: `Row ${i + 1}`,
            measures: [80, 45],
            ranges: [100],
          })),
        });
      });
      await stableScreenshot(page, errors);
      // Exclude the legend; both series must still be distinguishable on the plot itself.
      const plot = await page.screenshot({ clip: { x: 70, y: 55, width: 440, height: 140 } });
      assert.ok((await countColor(page, plot, [0, 102, 51])) > 1_000);
      // The edges of the wider back measure are antialiased against both the band and the front measure.
      assert.ok((await countColor(page, plot, [255, 0, 0], 65)) > 1_000);
    } finally {
      await page.close();
    }
  }, 15_000);

  it('rescales both scatter axes and refits the visible groups after legend filtering', async () => {
    const page = await context!.newPage();
    try {
      const errors: string[] = [];
      page.on('pageerror', (error) => errors.push(error.message));
      await page.setContent(
        '<style>body{margin:0}#chart{width:480px;height:320px}</style><div id="chart"></div>',
      );
      await page.addScriptTag({ path: bundle });
      await page.evaluate(() => {
        const { GPTVis } = (window as unknown as { GPTVis: typeof GPTVisModule }).GPTVis;
        new GPTVis({ container: '#chart' }).render({
          type: 'scatter',
          data: [
            { x: 0, y: 10, group: 'East' },
            { x: 0, y: 11, group: 'East' },
            { x: 1, y: 0, group: 'South' },
            { x: 2, y: 1, group: 'South' },
          ],
          style: { palette: ['#006633', '#3366ff'] },
          annotations: [
            { type: 'trendLine', label: 'Fit', style: { stroke: '#cc1188', labelFill: '#cc1188' } },
          ],
        });
      });
      const capture = async () => {
        await stableScreenshot(page, errors);
        return {
          plot: await page.screenshot({ clip: { x: 26, y: 44, width: 454, height: 244 } }),
          upperRight: await page.screenshot({ clip: { x: 315, y: 65, width: 110, height: 90 } }),
          x: await page.screenshot({ clip: { x: 0, y: 288, width: 480, height: 32 } }),
          y: await page.screenshot({ clip: { x: 0, y: 44, width: 26, height: 244 } }),
        };
      };
      const toggle = async (x: number) => {
        await page.mouse.click(x, 24);
        await page.mouse.move(0, 0);
        return capture();
      };
      const before = await capture();
      const fitPixels = (png: Buffer) => countColor(page, png, [204, 17, 136]);
      assert.ok((await fitPixels(before.plot)) > 100);
      assert.equal(await fitPixels(before.upperRight), 0);
      const south = await toggle(44);
      assert.ok(!south.x.equals(before.x), 'X should rescale to South');
      assert.ok(!south.y.equals(before.y), 'Y should rescale to South');
      // The descending pooled fit becomes an ascending line across the rescaled plot.
      assert.ok((await fitPixels(south.upperRight)) > 50);
      assert.deepEqual(await toggle(44), before);
      const east = await toggle(110);
      assert.equal(await fitPixels(east.plot), 0, 'No fit or label for a single distinct X');
      assert.ok(
        (await countColor(page, east.plot, [31, 120, 75])) > 10,
        'East regains its opacity',
      );
      assert.deepEqual(await toggle(110), before);
    } finally {
      await page.close();
    }
  }, 15_000);

  it.each(['scatter', 'bar', 'column'])(
    'keeps visible %s side columns aligned after legend filtering',
    async (type) => {
      const page = await context!.newPage();
      try {
        const errors: string[] = [];
        page.on('pageerror', (error) => errors.push(error.message));
        await page.setViewportSize({ width: 550, height: 320 });
        await page.setContent(
          '<style>body{margin:0}#chart{width:550px;height:320px}</style><div id="chart"></div>',
        );
        await page.addScriptTag({ path: bundle });
        await page.evaluate((type) => {
          const host = window as unknown as {
            GPTVis: { GPTVis: typeof GPTVisConstructor };
            legend?: { x: number; y: number };
            details: string[];
          };
          host.details = [];
          const { fillText } = CanvasRenderingContext2D.prototype;
          CanvasRenderingContext2D.prototype.fillText = function (text, x, y, maxWidth) {
            // G's canvas renderer can paint a legend label one glyph at a time.
            if (text === 'Alpha' || text === 'p') {
              const point = this.getTransform().transformPoint({ x, y });
              host.legend = { x: point.x + 2, y: point.y };
            }
            if (text.includes('1529') || text.includes('7891')) host.details.push(text);
            return fillText.call(this, text, x, y, maxWidth);
          };
          const rows = [
            { category: 'West', value: 1, group: 'Alpha', sample: 1529 },
            { category: 'West', value: 10, group: 'Beta' },
            { category: 'East', value: 5, group: 'Alpha', sample: 7891 },
          ];
          const side = { type: 'sideColumns', columns: [{ field: 'sample' }] };
          const chart = new host.GPTVis.GPTVis({ container: '#chart' });
          chart.render(
            type === 'scatter'
              ? {
                  type,
                  data: rows.map(({ category, value, ...fields }) => ({
                    y: category,
                    x: value,
                    ...fields,
                  })),
                  annotations: [
                    { type: 'dumbbell', style: { stroke: '#cc1188', lineWidth: 3 } },
                    side,
                  ],
                }
              : { type, data: rows, group: true, annotations: [side] },
          );
        }, type);
        const details = () =>
          page.evaluate(() => (window as unknown as { details: string[] }).details.join(' '));
        const before = await stableScreenshot(page, errors);
        assert.match(await details(), /1529/);
        assert.match(await details(), /7891/);
        if (type === 'scatter') assert.ok((await countColor(page, before, [204, 17, 136])) > 100);
        const legend = await page.evaluate(
          () => (window as unknown as { legend: { x: number; y: number } }).legend,
        );
        await page.evaluate(() => {
          (window as unknown as { details: string[] }).details = [];
        });
        await page.mouse.click(legend.x, legend.y);
        const after = await stableScreenshot(page, errors);
        assert.match(await details(), /1529/);
        assert.doesNotMatch(await details(), /7891/);
        if (type === 'scatter') assert.equal(await countColor(page, after, [204, 17, 136]), 0);
      } finally {
        await page.close();
      }
    },
    15_000,
  );

  for (const { id, annotation, ...spec } of visualCases) {
    it(`renders ${id}`, async () => {
      const image = await renderCase(context, spec);
      if (annotation && typeof spec.input !== 'string') {
        const control = { ...spec, input: { ...spec.input } };
        delete control.input.annotations;
        const key = JSON.stringify(control);
        let baseline = controls.get(key);
        if (!baseline) {
          baseline = await renderCase(context, control);
          controls.set(key, baseline);
        }
        assert.ok(!image.equals(baseline), 'Annotation did not change the rendered chart');
      }
      writeFileSync(join(output, `${id}.png`), image);
    }, 45_000);
  }
});
