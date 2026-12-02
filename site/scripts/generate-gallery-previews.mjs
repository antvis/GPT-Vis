import { spawn } from 'node:child_process';
import { createHash } from 'node:crypto';
import {
  existsSync,
  mkdirSync,
  readFileSync,
  readdirSync,
  unlinkSync,
  writeFileSync,
} from 'node:fs';
import { createServer } from 'node:net';
import { dirname, join, relative, resolve } from 'node:path';
import { setTimeout as delay } from 'node:timers/promises';
import { chromium } from 'playwright';
import { readCatalog } from './gallery-catalog.mjs';

const site = resolve(import.meta.dirname, '..');
const output = join(site, 'public/gallery/previews');
const manifestFile = join(site, '.cache/gallery-previews.json');
const { entries } = readCatalog(join(site, 'content/gallery'));
mkdirSync(output, { recursive: true });
mkdirSync(dirname(manifestFile), { recursive: true });
const manifest = existsSync(manifestFile) ? JSON.parse(readFileSync(manifestFile, 'utf8')) : {};

function pruneOldImages() {
  const active = new Set(entries.map(({ slug }) => manifest[slug]?.src.split('/').pop()));
  for (const file of readdirSync(output)) {
    if (file.endsWith('.webp') && !active.has(file)) unlinkSync(join(output, file));
  }
}

function files(root) {
  return readdirSync(root, { withFileTypes: true }).flatMap((entry) => {
    const path = join(root, entry.name);
    if (entry.name.startsWith('.') || entry.name.includes('.generated.')) return [];
    return entry.isDirectory() ? files(path) : [path];
  });
}
function hash(paths) {
  const digest = createHash('sha256');
  for (const path of paths.sort()) digest.update(relative(site, path)).update(readFileSync(path));
  return digest.digest('hex');
}
// Every shared rendering dependency invalidates the cache. Individual entries only
// invalidate their own image. Content hashes keep deployed assets immutable.
const shared = hash([
  ...files(join(site, 'app')),
  ...files(join(site, '../src')),
  ...files(join(site, 'messages')),
  ...files(join(site, 'public/gallery/seeconf-2026/materials')),
  ...['package-lock.json', 'pnpm-lock.yaml']
    .map((name) => join(site, name))
    .filter((path) => existsSync(path)),
  ...[
    'package.json',
    'next.config.ts',
    'content/gallery/types.ts',
    'scripts/generate-gallery-previews.mjs',
  ].map((name) => join(site, name)),
]);
const jobs = entries
  .map((entry) => ({
    entry,
    key: createHash('sha256')
      .update(shared)
      .update(hash(files(join(site, 'content/gallery/cases', entry.slug))))
      .digest('hex')
      .slice(0, 20),
  }))
  .filter(({ entry, key }) => {
    const previous = manifest[entry.slug];
    return previous?.key !== key || !existsSync(join(site, 'public', previous.src));
  });
if (!jobs.length) {
  pruneOldImages();
  console.log(`Gallery previews: ${entries.length} cached images ready.`);
  process.exit(0);
}

// A private Next dev instance avoids the build -> screenshot -> rebuild cycle and
// works on a cold checkout. It never invokes predev recursively.
const port = await new Promise((resolvePort, reject) => {
  const server = createServer();
  server.once('error', reject);
  server.listen(0, '127.0.0.1', () => {
    const { port } = server.address();
    server.close(() => resolvePort(port));
  });
});
const origin = `http://127.0.0.1:${port}`;
let log = '';
const server = spawn(
  process.execPath,
  [
    join(site, 'node_modules/next/dist/bin/next'),
    'dev',
    '--webpack',
    '--hostname',
    '127.0.0.1',
    '--port',
    String(port),
  ],
  {
    cwd: site,
    env: { ...process.env, GALLERY_CAPTURE: '1', NEXT_TELEMETRY_DISABLED: '1' },
    stdio: ['ignore', 'pipe', 'pipe'],
  },
);
server.stdout.on('data', (data) => {
  log = (log + data).slice(-16000);
});
server.stderr.on('data', (data) => {
  log = (log + data).slice(-16000);
});
let serverError;
server.on('error', (error) => {
  serverError = error;
});
let browser;
const stop = () => {
  server.kill('SIGTERM');
};
process.once('SIGINT', () => {
  stop();
  process.exit(130);
});
process.once('SIGTERM', () => {
  stop();
  process.exit(143);
});
try {
  const macChrome = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
  const executablePath =
    process.env.GALLERY_CHROME_PATH || (existsSync(macChrome) ? macChrome : undefined);
  browser = await chromium.launch({ executablePath, headless: true });
  const deadline = Date.now() + 120000;
  while (true) {
    if (serverError) throw serverError;
    if (server.exitCode !== null || server.signalCode !== null || Date.now() > deadline)
      throw new Error('Thumbnail server failed to start.');
    const response = await fetch(`${origin}/robots.txt`, {
      method: 'HEAD',
      signal: AbortSignal.timeout(2000),
    }).catch(() => null);
    if (response?.ok) break;
    await delay(200);
  }
  console.log(`Gallery previews: generating ${jobs.length} images from complete work components.`);
  const context = await browser.newContext({
    viewport: { width: 1280, height: 2000 },
    deviceScaleFactor: 1,
    reducedMotion: 'reduce',
  });
  const page = await context.newPage();
  for (const { entry, key } of jobs) {
    const errors = [];
    const onError = (error) => errors.push(error.message);
    page.on('pageerror', onError);
    const response = await page.goto(origin + '/zh' + entry.href, {
      waitUntil: 'load',
      timeout: 120000,
    });
    if (!response?.ok()) throw new Error(`Could not render ${entry.slug}: ${response?.status()}`);
    await page.locator('[data-gallery-work]').waitFor();
    await page.addStyleTag({
      content: `
      nextjs-portal { display: none !important; }
      .site-header { visibility: hidden !important; }
      [data-gallery-capture] { width: 960px !important; max-width: none !important; }
      [data-gallery-capture] .seeconf-artwork { width: 960px !important; }
    `,
    });
    const target = page.locator('[data-gallery-capture]').first();
    const artwork = (await target.count()) ? target : page.locator('[data-gallery-work]');
    await artwork.scrollIntoViewIfNeeded();
    await page.evaluate(() => document.fonts.ready);
    // Initialise lazy charts in long reports once. These remain mounted after scrolling.
    for (const chart of await artwork.locator('[data-live-chart-state]').all()) {
      await chart.scrollIntoViewIfNeeded();
      await chart.waitFor({ state: 'visible' });
      await page.waitForFunction(
        (element) =>
          element.dataset.liveChartState === 'ready' || element.dataset.liveChartState === 'error',
        await chart.elementHandle(),
      );
    }
    await page.waitForFunction(
      () =>
        !document.querySelector(
          '[data-gallery-work] [data-artwork-chart-state="loading"], [data-gallery-work] [data-artwork-summary-state="loading"]',
        ),
    );
    if (
      await artwork
        .locator('[data-live-chart-state="error"], [data-artwork-chart-state="error"]')
        .count()
    )
      throw new Error(`Chart failed: ${entry.slug}`);
    // GPT-Vis render() starts asynchronous canvas drawing; also wait for its enter animation.
    await page.waitForTimeout(1200);
    const bounds = await artwork.evaluate((element) => {
      const rect = element.getBoundingClientRect();
      return {
        x: rect.x + window.scrollX,
        y: rect.y + window.scrollY,
        width: rect.width,
        height: rect.height,
      };
    });
    if (!bounds || bounds.width < 100 || bounds.height < 100)
      throw new Error(`Empty work: ${entry.slug}`);
    const width = Math.floor(bounds.width);
    // Posters keep their entire signature. Long documents use the top reading viewport.
    const height = Math.floor(
      (await target.count()) ? bounds.height : Math.min(bounds.height, 1200),
    );
    const src = `/gallery/previews/${entry.slug}-${key}.webp`;
    await page.screenshot({
      path: join(site, 'public', src),
      type: 'webp',
      quality: 84,
      fullPage: true,
      clip: {
        x: bounds.x,
        y: bounds.y,
        width,
        height,
      },
      animations: 'disabled',
    });
    if (errors.length) throw new Error(`Browser error in ${entry.slug}: ${errors.join('; ')}`);
    page.off('pageerror', onError);
    manifest[entry.slug] = { key, src, width, height };
    writeFileSync(
      manifestFile,
      JSON.stringify(
        Object.fromEntries(
          entries.filter(({ slug }) => manifest[slug]).map(({ slug }) => [slug, manifest[slug]]),
        ),
        null,
        2,
      ) + '\n',
    );
    console.log(`  ${entry.slug}: ${width} × ${height}`);
  }
  pruneOldImages();
} catch (error) {
  console.error(log);
  if (/Executable doesn't exist/.test(error.message))
    console.error('Install Chromium with: pnpm exec playwright install chromium');
  throw error;
} finally {
  try {
    await browser?.close();
  } finally {
    stop();
  }
}
