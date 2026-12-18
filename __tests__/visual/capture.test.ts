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
import type { GPTVis as GPTVisConstructor } from '../../src';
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
      ({ input, width, height, theme, wrapper }) => {
        const { GPTVis } = (window as unknown as { GPTVis: { GPTVis: typeof GPTVisConstructor } })
          .GPTVis;
        const chart = new GPTVis({
          container: '#chart',
          width,
          height,
          theme,
          wrapper,
          locale: 'en-US',
        });
        chart.render(input);
      },
      {
        input: spec.input,
        width,
        height: spec.wrapper ? height - 48 : height,
        theme: spec.theme,
        wrapper: spec.wrapper,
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
