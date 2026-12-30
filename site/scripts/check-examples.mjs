import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import ts from 'typescript';

const site = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const require = createRequire(import.meta.url);
// Load the same TypeScript fixtures used by static pages, without starting Next.
for (const extension of ['.ts', '.tsx']) {
  require.extensions[extension] = (module, path) => {
    const { outputText } = ts.transpileModule(readFileSync(path, 'utf8'), {
      compilerOptions: {
        module: ts.ModuleKind.CommonJS,
        target: ts.ScriptTarget.ES2022,
        esModuleInterop: true,
      },
    });
    module._compile(outputText, path);
  };
}
const { basicExampleGroups, groupedExamplesData, panelExampleGroup } = require(
  join(site, 'app/examples/examplesData/index.tsx'),
);
const {
  annotationsData,
  annotationVariants,
  annotationExample,
  annotationExampleSdkAvailability,
  annotationPreviewChart,
} = require(join(site, 'app/examples/examplesData/annotations.ts'));
const { annotationGuides, getAnnotationOptions } = require(
  join(site, 'app/examples/examplesData/annotationGuides.ts'),
);
const { BASE_THEMES, DEFAULT_THEME, THEME_PRESETS, themeSwatch, themeDisplayName } = require(
  join(site, 'app/themes/presets.ts'),
);
const { THEME_EXAMPLES } = require(join(site, 'app/themes/examples.ts'));
const galleryTypes = new Set(
  basicExampleGroups.flatMap(({ charts }) => charts.map(({ galleryJson }) => galleryJson.type)),
);
assert.deepEqual(
  new Set(THEME_EXAMPLES.map(({ type }) => type)),
  galleryTypes,
  'Theme Studio must cover every chart type in the example gallery',
);
const { items: registryItems } = require(join(site, '../cn/registry.json'));
assert.deepEqual(
  new Set(registryItems.filter(({ name }) => name !== 'gpt-vis').map(({ name }) => name)),
  galleryTypes,
  'The shadcn registry must cover every chart type in the example gallery',
);
const { getThemeObject } = require(join(site, '../src/theme/g2.ts'));
const { exampleCode } = require(join(site, 'app/examples/example-code.ts'));
const { SDK_AVAILABILITY, requiredSdkAvailability } = require(
  join(site, 'app/examples/sdk-availability.ts'),
);
const { localizeSample } = require(join(site, 'app/lib/i18n.ts'));
const { parse } = require(join(site, '../src/syntax/parser.ts'));
const messages = JSON.parse(readFileSync(join(site, 'messages/zh.json'), 'utf8'));
const custom = {
  ...DEFAULT_THEME,
  label: 'Custom label stays untranslated',
  tokens: { ...DEFAULT_THEME.tokens, colorDefault: '#123456' },
};

assert.equal(requiredSdkAvailability(), undefined);
assert.equal(requiredSdkAvailability('heatmap', 'histogramBin'), '1.6.1');
assert.equal(requiredSdkAvailability('panels'), '1.6.1');
for (const feature of ['mini', 'trendLine', 'sideColumnAlign', 'lineType', 'radarZero', 'rangeHighlight']) {
  assert.equal(requiredSdkAvailability(feature), '1.6.2', feature);
}
const charts = groupedExamplesData.flatMap((group) => group.charts);
checkChartOptions(charts);

const { methods, methodGroups } = require(join(site, 'app/examples/methods/catalog.ts'));
const { scenarios } = require(join(site, 'app/examples/methods/scenarios.ts'));
const { analysisCases } = require(join(site, 'app/components/home/analysis-cases.ts'));
const ids = methods.map(({ id }) => id);
assert.equal(methods.length, 30);
assert.equal(
  new Set([...ids, ...methodGroups.map(({ id }) => id)]).size,
  methods.length + methodGroups.length,
);
const en = scenarios('en');
const zh = scenarios('zh');
for (const [locale, scenariosById] of Object.entries({ en, zh })) {
  const examples = analysisCases(locale);
  assert.deepEqual(
    examples.map(({ topic }) => topic),
    methodGroups.map(({ name }) => name[locale]),
    'The homepage must cover each analysis topic in catalog order',
  );
  assert.equal(new Set(examples.map(({ chart }) => chart.type)).size, examples.length);
  for (const { id, chart, layers } of examples) {
    const source = scenariosById[id].json;
    assert.deepEqual(chart.data, source.data, id);
    assert.deepEqual(
      layers.flatMap(({ marks }) => marks.map((mark) => mark.type)).sort(),
      (source.annotations ?? []).map((mark) => mark.type).sort(),
      `${id}: the homepage controls must cover all annotations`,
    );
  }
}

function numbers(value) {
  if (value && typeof value === 'object') return Object.values(value).flatMap(numbers);
  return typeof value === 'number' ? [value] : [];
}
for (const cases of [en, zh]) assert.deepEqual(Object.keys(cases).sort(), [...ids].sort());
for (const { id, href, name } of methods) {
  assert.equal(href, `/examples/methods/${id}`);
  assert.notEqual(name.en, name.zh);
  assert.notEqual(en[id].question, zh[id].question);
  assert.notEqual(en[id].finding, zh[id].finding);
  const { json } = en[id];
  assert.ok(
    charts.some((chart) => chart.galleryJson.type === json.type),
    id,
  );
  assert.equal(json.type, zh[id].json.type);
  assert.deepEqual(numbers(json), numbers(zh[id].json), `${id}: translation changed the data`);
  assert.deepEqual(
    numbers(en[id].evidence),
    numbers(zh[id].evidence),
    `${id}: supporting data differs`,
  );
}
const shares = en.pareto.json.data.map((d) => d.value);
assert.equal(shares.length, 24);
assert.ok(Math.abs(shares.reduce((sum, share) => sum + share, 0) - 1) < 1e-10);
assert.equal(
  shares
    .slice(0, 11)
    .reduce((sum, v) => sum + v, 0)
    .toFixed(4),
  '0.8203',
);
assert.equal(Object.values(en).filter((s) => s.evidence).length, 5);
const latency = en['distribution-pattern'].json;
for (const id of [
  'distribution-pattern',
  'pareto',
  'change-contribution',
  'multidimensional-anomaly',
  'nonlinear-association',
]) {
  assert.equal(en[id].json.style?.palette, undefined, `${id} should follow the selected theme`);
}
assert.equal(latency.type, 'histogram');
assert.equal(latency.data.length, 800);
assert.equal(latency.data.filter((value) => value === 0).length, 96);
assert.equal(latency.separateZero, true);
assert.deepEqual(latency.bin, { mode: 'fixedWidth', width: 20 });
assert.deepEqual(latency.binColor.thresholds, [100, 300]);
assert.deepEqual(
  latency.annotations.filter((a) => a.type === 'thresholdX').map((a) => a.label.split(' ')[0]),
  ['P50', 'Mean', 'P90', 'P99'],
);
const monday = en['dynamic-baseline'].json;
const band = monday.annotations.find((a) => a.type === 'rangeOutside');
assert.deepEqual(band.range, [876, 1068]);
assert.deepEqual(
  monday.data.filter((row) => row.group === band.data.group),
  [{ time: '09/28', value: 811, group: 'Target Monday' }],
);
assert.equal(monday.data.filter((row) => row.group !== band.data.group).length, 8);
assert.deepEqual(
  monday.annotations.filter((a) => a.type === 'thresholdY').map((a) => a.threshold),
  [1068, 972, 876],
);
assert.equal(monday.annotations.find((a) => a.type === 'thresholdX').threshold, '09/28');
const daily = en['persistent-anomaly'].json;
const limits = daily.annotations.find((a) => a.type === 'rangeOutside');
const actual = daily.data.filter((row) => row.group === limits.data.group);
assert.equal(actual.length, 20);
assert.deepEqual(
  limits.range.map(([time]) => time),
  actual.map((row) => row.time),
);
assert.deepEqual(
  actual.filter((row, i) => row.value < limits.range[i][1]).map((row) => row.time),
  ['11/09', '11/16', '11/17', '11/18', '11/19', '11/20'],
);
assert.equal(en['sustained-trend'].json.data.length, 90);
assert.equal(new Set(en['change-point'].json.data.map((d) => d.time)).size, 43);
for (const id of [
  'significant-change',
  'benchmark-gap',
  'input-output-efficiency',
  'subgroup-discovery',
  'segment-lift',
  'simpsons-paradox',
]) {
  const { data, annotations } = en[id].json;
  const columns = annotations.find((a) => a.type === 'sideColumns').columns;
  for (const { field } of columns)
    assert.ok(
      data.every((row) => row[field] != null),
      `${id}: missing ${field}`,
    );
}
const stratified = en['stratified-association'].json;
assert.ok(stratified.includeOverall);
assert.equal(stratified.data.length, 48);
assert.equal(new Set(stratified.data.map((d) => d.region)).size, 3);
console.log(`Checked ${methods.length} bilingual analysis methods.`);

function checkChartOptions(charts) {
  // Read the SDK source, not a potentially stale installed declaration bundle.
  const entry = join(site, '../src/gpt-vis/index.ts');
  const program = ts.createProgram([entry], {
    moduleResolution: ts.ModuleResolutionKind.Bundler,
    types: [],
  });
  const checker = program.getTypeChecker();
  checkAnnotationOptions(program, checker);
  const declaration = program
    .getSourceFile(entry)
    .statements.find(
      (node) => ts.isTypeAliasDeclaration(node) && node.name.text === 'GPTVisConfig',
    );
  const fields = new Map();
  for (const config of checker.getTypeAtLocation(declaration).types) {
    const type = config.getProperty('type');
    if (!type) continue; // Summary also accepts a bare T8 string.
    const name = checker.getTypeOfSymbol(type).value;
    const keys = fields.get(name) ?? new Set();
    for (const field of config.getProperties()) {
      if (!field.getJsDocTags().some((tag) => tag.name === 'deprecated')) keys.add(field.name);
    }
    fields.set(name, keys);
  }
  for (const { galleryJson, knowledge } of charts) {
    const { type } = galleryJson;
    const options = knowledge.config.flatMap(({ config }) => config);
    const properties = options.map(({ property }) => property);
    assert.equal(new Set(properties).size, properties.length, `Duplicate option: ${type}`);
    assert.deepEqual(
      new Set(properties.filter((key) => !key.includes('.'))),
      fields.get(type),
      `Top-level options differ from GPTVisConfig: ${type}`,
    );
    assert.equal(properties.includes('series.axisYFormat'), type === 'dual-axes');
    assert.ok(!properties.some((key) => key.startsWith('style.mark.')), `Mark override: ${type}`);
    for (const row of options) {
      assert.ok(messages[row.description], `Missing Chinese option: ${type}.${row.property}`);
    }
  }
}

function checkAnnotationOptions(program, checker) {
  const declaration = program
    .getSourceFile(join(site, '../src/types/annotation.ts'))
    .statements.find((node) => ts.isTypeAliasDeclaration(node) && node.name.text === 'Annotation');
  // A guide covers all renderer and parameter variants, excluding forbidden fields (?: never).
  const fields = new Map();
  for (const config of checker.getTypeAtLocation(declaration).types) {
    const name = checker.getTypeOfSymbol(config.getProperty('type')).value;
    const keys = fields.get(name) ?? new Set();
    for (const field of config.getProperties()) {
      const { flags } = checker.getTypeOfSymbol(field);
      if (!(flags & (ts.TypeFlags.Never | ts.TypeFlags.Undefined))) keys.add(field.name);
    }
    fields.set(name, keys);
  }
  for (const { type } of annotationsData.examples) {
    const options = [...annotationGuides[type].options, ...getAnnotationOptions(type)];
    const keys = ['type', ...options.map(({ property }) => property)];
    assert.equal(keys.length, new Set(keys).size, `Duplicate annotation option: ${type}`);
    assert.deepEqual(
      new Set(keys.filter((key) => !key.includes('.'))),
      fields.get(type),
      `Top-level options differ from Annotation: ${type}`,
    );
  }
}

const histogram = charts.find(({ id }) => id === 'histogram');
const availability = (example) => requiredSdkAvailability(...(example.sdkCapabilities ?? []));
const bullet = charts.find(({ id }) => id === 'bullet-chart');
assert.equal(bullet.galleryJson.type, 'bullet');
assert.equal(bullet.galleryJson.orientation, undefined, 'Show the default horizontal layout');
assert.deepEqual(bullet.examples[0].json, bullet.galleryJson);
assert.ok(bullet.examples.some(({ json }) => json.orientation === 'vertical'));
assert.ok(bullet.examples.some(({ json }) => json.mini === true && json.data.length > 1));
const bulletMetric = bullet.examples.find(({ scene }) => scene?.type === 'metric');
assert.equal(bulletMetric.json.mini, true);
const [{ measures, targets }] = bulletMetric.json.data;
assert.equal(bulletMetric.scene.value, String(measures[0]));
assert.equal(bulletMetric.scene.change, (measures[0] / targets[0] - 1) * 100);
assert.equal(
  bullet.knowledge.config
    .flatMap(({ config }) => config)
    .find(({ property }) => property === 'type').sdkAvailability,
  '1.6.1',
);
for (const example of bullet.examples) {
  assert.equal(availability(example), example.json.mini ? SDK_AVAILABILITY.mini : '1.6.1');
  assert.equal(example.dsl, undefined, `Bullet examples must use JSON: ${example.title}`);
}
const sideColumns = annotationsData.examples.find(({ type }) => type === 'sideColumns');
assert.ok(sideColumns.charts.includes('bullet'));
const bulletPreview = annotationExample(sideColumns, 'bullet');
assert.equal(bulletPreview.type, 'bullet');
assert.equal(bulletPreview.annotations[0].type, 'sideColumns');
for (const locale of ['en', 'zh']) {
  const { data, annotations } = localizeSample(bulletPreview, locale);
  const { field } = annotations[0].columns[0];
  assert.ok(data.length);
  for (const row of data) assert.equal(row[field], row.measures[0] - row.targets[0]);
}
for (const chart of panelExampleGroup.charts) {
  for (const example of chart.examples) {
    assert.equal(availability(example), SDK_AVAILABILITY.panels);
    assert.equal(example.dsl, undefined, `Multi-panel examples must use JSON: ${example.title}`);
    assert.ok(example.context, `Missing data source: ${example.title}`);
  }
}
assert.ok(
  histogram.examples.every((example) => availability(example) === SDK_AVAILABILITY.histogramBin),
);
assert.equal(
  histogram.knowledge.config
    .flatMap(({ config }) => config)
    .find(({ property }) => property === 'bin').sdkAvailability,
  availability(histogram.examples.find(({ title }) => title === 'Exam scores (target: 10 bins)')),
);
assert.ok(
  charts
    .find(({ id }) => id === 'heatmap')
    .examples.every((example) => availability(example) === SDK_AVAILABILITY.heatmap),
);
const scatter = charts.find(({ id }) => id === 'scatter-chart');
assert.equal(availability(scatter.examples[0]), undefined);
assert.equal(
  availability(scatter.examples.find(({ title }) => title.startsWith('Palmer penguins:'))),
  SDK_AVAILABILITY.scatterSize,
);

for (const [type, chart, variant, expected] of [
  ['thresholdX', 'line', 'default', undefined],
  ['dumbbell', 'scatter', 'default', '1.6.1'],
  ['sideColumns', 'bar', 'default', '1.6.1'],
  ['sideColumns', 'bullet', 'default', '1.6.1'],
  ['thresholdY', 'line', 'default', undefined],
  ['thresholdY', 'line', 'numeric-span', SDK_AVAILABILITY.thresholdYSpan],
  ['rangeX', 'area', 'default', undefined],
  ['rangeY', 'scatter', 'default', undefined],
  ['rangeInside', 'line', 'default', undefined],
  ['rangeInside', 'line', 'dynamic', SDK_AVAILABILITY.bandRanges],
  ['last', 'line', 'selected', undefined],
  ['last', 'line', 'per-series', SDK_AVAILABILITY.lastObservation],
  ['event', 'line', 'default', SDK_AVAILABILITY.eventAnchors],
  ['event', 'column', 'default', undefined],
  ['pareto', 'column', 'default', SDK_AVAILABILITY.pareto],
])
  assert.equal(
    annotationExampleSdkAvailability(
      annotationsData.examples.find((example) => example.type === type),
      chart,
      variant,
    ),
    expected,
  );

function checkCode(input, theme, locale = 'en') {
  const code = exampleCode(input, theme, locale);
  const expectedTheme = THEME_PRESETS.some(
    (preset) => JSON.stringify(preset) === JSON.stringify(theme),
  )
    ? theme.id
    : theme;
  if (typeof input === 'object') {
    assert.deepEqual(JSON.parse(code), { ...input, theme: expectedTheme });
  } else if (code.startsWith('vis ')) {
    assert.deepEqual(parse(code), { ...parse(input), theme: expectedTheme });
  } else {
    let options;
    let rendered;
    const run = new Function('GPTVis', code.replace(/^import[^\n]+\n/, ''));
    run(
      class {
        constructor(value) {
          options = value;
        }
        render(value) {
          rendered = value;
        }
      },
    );
    assert.deepEqual(options, {
      container: '#chart',
      ...(locale === 'zh' ? { locale: 'zh-CN' } : {}),
      theme: expectedTheme,
    });
    assert.equal(rendered, input, 'Constructor snippets must preserve the complete input');
  }
}

let chartCases = 0;
for (const chart of charts) {
  assert.ok(chart.examples.length, `${chart.id} needs a functional example`);
  for (const example of chart.examples) {
    chartCases++;
    assert.ok(messages[example.title], `Missing Chinese title: ${example.title}`);
    if (example.context) {
      assert.ok(messages[example.context.summary], `Missing Chinese context: ${example.title}`);
      assert.equal(new URL(example.context.source.href).protocol, 'https:');
    }
    assert.equal(example.json.theme, undefined, 'Functional examples use the shared theme');
    for (const capability of example.sdkCapabilities ?? [])
      assert.ok(
        Object.hasOwn(SDK_AVAILABILITY, capability),
        `${example.title}: unknown SDK capability`,
      );
    if (example.json.annotations?.length)
      assert.equal(example.dsl, undefined, `Annotated examples must use JSON: ${example.title}`);
    if (example.dsl) assert.doesNotMatch(example.dsl, /^theme\s/m);
    const miniTrend = example.json.mini && ['line', 'area'].includes(example.json.type);
    if (example.json.mini !== undefined) assert.equal(typeof example.json.mini, 'boolean');
    if (miniTrend) assert.equal(availability(example), SDK_AVAILABILITY.mini);
    const { style } = example.json;
    if (style?.mark?.line?.type || Object.values(style?.series ?? {}).some((s) => s.line?.type)) {
      assert.ok(example.sdkCapabilities?.includes('lineType'), example.title);
      assert.equal(example.dsl, undefined, `Line patterns require JSON: ${example.title}`);
      for (const locale of ['en', 'zh']) {
        const localized = localizeSample(example.json, locale);
        for (const name of Object.keys(localized.style.series ?? {})) {
          assert.ok(
            localized.data.some(({ group }) => group === name),
            `${example.title} (${locale}): no data group for ${name}`,
          );
        }
      }
    }
    if (example.scene) {
      const { scene, json } = example;
      const table = scene.type === 'table';
      const labels = table ? [scene.caption, ...scene.columns] : [scene.comparison];
      for (const label of labels) assert.ok(messages[label], label);
      const rows = table ? [{ ...scene.first, json }, ...scene.rows] : [{ ...scene, json }];
      for (const row of rows) {
        assert.ok(messages[row.label], row.label);
        if (row.dsl) assert.deepEqual(parse(row.dsl), row.json);
        if (!miniTrend) continue;
        const { data } = row.json;
        assert.equal(row.value, `${Math.round(data.at(-1).value * 100)}%`);
        assert.equal(row.change, (data.at(-1).value / data.at(-2).value - 1) * 100);
        assert.equal(row.json.tooltip.format, '.0%');
        assert.deepEqual(
          data.map((d) => d.time),
          json.data.map((d) => d.time),
        );
      }
    }
    if (
      example.dsl &&
      (miniTrend || ['heatmap', 'histogram', 'radar'].includes(example.json.type))
    ) {
      for (const locale of ['en', 'zh']) {
        assert.deepEqual(
          parse(localizeSample(example.dsl, locale)),
          localizeSample(example.json, locale),
          `JSON/Syntax mismatch: ${example.title} (${locale})`,
        );
      }
    }
    if (example.dsl && example.json.type !== 'summary') {
      const parsed = parse(example.dsl);
      assert.equal(parsed.type, example.json.type);
      assert.deepEqual(parsed.label, example.json.label, `${chart.id}: JSON/Syntax label`);
      for (const key of [
        'data',
        'stack',
        'group',
        'innerRadius',
        'shape',
        'percent',
        'layout',
        'direction',
        'categories',
        'series',
      ]) {
        if (example.json[key] !== undefined)
          assert.deepEqual(parsed[key], example.json[key], `${chart.id}: JSON/Syntax ${key}`);
      }
    }
    for (const theme of [DEFAULT_THEME, custom]) {
      const inputs = example.json.type === 'summary' ? [example.dsl] : [example.json];
      if (example.json.type !== 'summary' && example.dsl) inputs.push(example.dsl);
      for (const input of inputs) checkCode(localizeSample(input, 'zh'), theme, 'zh');
    }
  }
}
// Template syntax inside narrative content must remain literal in copied JavaScript.
checkCode('# A `quoted` ${value} with \\ backslashes', custom);

assert.equal(DEFAULT_THEME.id, 'default');
assert.deepEqual(
  BASE_THEMES.map((theme) => theme.id),
  ['default', 'dark', 'academy'],
);
assert.deepEqual(
  JSON.parse(JSON.stringify(getThemeObject('column', 'light'))),
  JSON.parse(JSON.stringify(getThemeObject('column', 'default'))),
  'light remains a compatible alias of default',
);
for (const theme of BASE_THEMES) {
  assert.deepEqual(
    JSON.parse(JSON.stringify(getThemeObject('column', theme))),
    JSON.parse(JSON.stringify(getThemeObject('column', theme.id))),
    `${theme.id} must render identically to the SDK's built-in name`,
  );
  assert.ok(themeSwatch(theme).palette.length);
  assert.ok(themeSwatch(theme).background);
  assert.ok(messages[theme.label]);
  assert.equal(
    themeDisplayName(theme, (key) => messages[key]),
    messages[theme.label],
  );
  for (const input of [
    { type: 'column', data: [] },
    'vis column\ndata\n  - category A\n    value 1',
    '# Narrative',
  ])
    checkCode(input, theme);
}
assert.equal(
  themeDisplayName(custom, (key) => messages[key]),
  custom.label,
);

let annotationCases = 0;
for (const example of annotationsData.examples) {
  for (const variant of annotationVariants(example)) {
    assert.ok(messages[variant.title], `Missing Chinese variant: ${variant.title}`);
    const chart = variant.chart ?? annotationPreviewChart(example);
    assert.ok(example.charts.includes(chart), `Unsupported parameter preview: ${example.type}`);
    const input = annotationExample(example, chart, variant.variant);
    if (['rangeX', 'rangeY'].includes(example.type)) {
      const [annotation] = input.annotations;
      const availability = annotationExampleSdkAvailability(example, chart, variant.variant);
      assert.equal(
        availability,
        annotation.highlight ? SDK_AVAILABILITY.rangeHighlight : undefined,
      );
    }
    checkCode(localizeSample(input, 'zh'), custom);
    annotationCases++;
  }
  for (const chart of example.charts) {
    checkCode(localizeSample(annotationExample(example, chart), 'zh'), DEFAULT_THEME);
    if (chart !== annotationPreviewChart(example)) annotationCases++;
  }
}

function variantConfig(type, id) {
  const example = annotationsData.examples.find((example) => example.type === type);
  const variant = annotationVariants(example).find((variant) => variant.variant === id);
  assert.ok(variant, `Missing ${type}/${id} example`);
  return annotationExample(example, variant.chart ?? annotationPreviewChart(example), id);
}

for (const type of ['rangeX', 'rangeY']) {
  const { annotations } = variantConfig(type, 'highlight');
  assert.equal(annotations[0].type, type);
  assert.equal(annotations[0].highlight, true);
}

for (const type of ['rangeInside', 'rangeOutside']) {
  const {
    type: chart,
    data,
    annotations: [annotation],
  } = variantConfig(type, 'dynamic');
  assert.equal(chart, 'line');
  const sourceX = new Set(data.map(({ time }) => time));
  assert.ok(annotation.range.length >= 2 && annotation.range.length < sourceX.size);
  assert.ok(annotation.range.every(([x, lower, upper]) => sourceX.has(x) && lower < upper));
  assert.ok(
    data.some(({ time, value }) =>
      annotation.range.some(([x, lo, hi]) => x === time && lo <= value && value <= hi),
    ),
  );
  assert.ok(
    data.some(({ time, value }) =>
      annotation.range.some(([x, lo, hi]) => x === time && (value < lo || value > hi)),
    ),
  );
}
const eventWithIntersections = variantConfig('event', 'intersections');
const eventCoordinate = variantConfig('event', 'coordinate');
const eventObservation = variantConfig('event', 'observation');
assert.deepEqual(eventWithIntersections.data, eventCoordinate.data);
assert.deepEqual(eventWithIntersections.data, eventObservation.data);
assert.deepEqual(eventWithIntersections.annotations[0].data, { time: 4 });
assert.deepEqual(eventCoordinate.annotations[0].data, { time: 4, value: 68 });
assert.deepEqual(eventObservation.annotations[0].data, { time: 4, group: 'Actual' });
assert.equal(variantConfig('quadrant', 'single-region').annotations[0].highlight, 'topRight');
assert.deepEqual(variantConfig('thresholdY', 'numeric-span').annotations[0].span, [2, 6]);
assert.deepEqual(variantConfig('thresholdY', 'category-span').annotations[0].span, ['B', 'F']);

const storage = new Map();
globalThis.localStorage = {
  getItem: (key) => storage.get(key) ?? null,
  setItem: (key, value) => storage.set(key, value),
};
globalThis.window = {};
const midnight = THEME_PRESETS.find((theme) => theme.id === 'midnight');
const activePath = require.resolve(join(site, 'app/themes/active-theme.ts'));
assert.deepEqual(require(activePath).getActiveTheme(), DEFAULT_THEME, 'Fresh browsers use default');
delete require.cache[activePath];
storage.set(
  'gpt-vis:theme-studio:v1',
  JSON.stringify({ source: midnight.id, custom: DEFAULT_THEME, draft: '{ unfinished' }),
);
const active = require(join(site, 'app/themes/active-theme.ts'));
assert.deepEqual(active.getActiveTheme(), midnight, 'Migrate valid themes, not unfinished drafts');
active.setActiveTheme(custom);
assert.deepEqual(active.getActiveTheme(), custom);
assert.deepEqual(JSON.parse(storage.get(active.ACTIVE_THEME_KEY)), custom);
active.setActiveTheme(DEFAULT_THEME);
assert.deepEqual(JSON.parse(storage.get(active.ACTIVE_THEME_KEY)), DEFAULT_THEME);
delete require.cache[activePath];
storage.delete(active.ACTIVE_THEME_KEY);
storage.set(active.STUDIO_STORAGE_KEY, JSON.stringify({ source: 'light' }));
assert.equal(require(activePath).getActiveTheme().baseTheme, 'light', 'Retain legacy light');

console.log(
  `Validated ${chartCases} functional cases, ${annotationCases} annotation cases, copied themes, and storage migration.`,
);
