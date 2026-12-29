<div align="center">

[English](./README.md) · [简体中文](./README.zh-CN.md)

<a href="https://gpt-vis.antv.vision/">
  <img src="https://github.com/eosphoros-ai/GPT-Vis/assets/17919400/c8804ffb-d3d6-45d3-846f-cf217681ab05" width="169" height="70" alt="GPT-Vis logo" />
</a>

# GPT-Vis: [Turn AI answers into charts.](https://gpt-vis.antv.vision/) ✨

An open-source visualization library for AI agents and applications.<br />
Render charts from JSON or Syntax, add analysis annotations, and reuse your theme everywhere.

[![npm version](https://img.shields.io/npm/v/@antv/gpt-vis.svg?style=flat-square)](https://www.npmjs.com/package/@antv/gpt-vis)
[![npm downloads](https://img.shields.io/npm/dm/@antv/gpt-vis.svg?style=flat-square)](https://www.npmjs.com/package/@antv/gpt-vis)
[![License](https://img.shields.io/badge/license-MIT-6950a1.svg?style=flat-square)](./LICENSE)

[Website](https://gpt-vis.antv.vision/) · [Documentation](https://gpt-vis.antv.vision/docs) · [Examples](https://gpt-vis.antv.vision/examples) · [Theme Studio](https://gpt-vis.antv.vision/themes) · [Agent Skill](https://gpt-vis.antv.vision/docs/agent-skill)

<a href="https://gpt-vis.antv.vision/">
  <img src="https://mdn.alipayobjects.com/huamei_qa8qxu/afts/img/A*TxuvTpO001wAAAAAgEAAAAgAemJ7AQ/fmt.webp" width="100%" alt="GPT-Vis: Turn AI answers into charts. Chart gallery featuring streaming, Agent Skill and themes." />
</a>

</div>

## Features

- 🚀 **Framework Agnostic** — Works with vanilla JavaScript, React, Vue, Angular, or any framework
- ✍️ **Markdown-like Syntax** — Simple syntax that LLMs can generate directly, easy to learn and use
- 🌊 **Streaming Rendering** — Native support for AI model streaming output, renders as it generates
- 🛡️ **Fault Tolerant** — Gracefully handles incomplete or malformed data, adapts to the uncertainty of AI-generated content
- **[Chart types](#chart-types)**: 28 visualizations plus composition and faceting.
- 🎨 **Reusable Themes** — Share one ThemeSpec across all chart types; preview and refine it in Theme Studio, or create it with an AI skill
- **[Analysis annotations](#analysis-annotations)**: Mark ranks, averages, targets and unusual values.
- **[Analysis methods](#analysis-methods)**: Explore 30 analysis scenarios, from trend detection to change attribution.
- **Agent Skill** — Give AI assistants guidance for chart selection, configuration, framework integration, and theme creation

Built on [G2](https://github.com/antvis/G2), [G6](https://github.com/antvis/G6), and [T8](https://github.com/antvis/T8). Works with vanilla JavaScript, React, Vue, and other browser frameworks.

## Quick Start

### Use with your agent

Run this command from your project directory and choose a compatible assistant:

```bash
npx skills add https://github.com/antvis/GPT-Vis/tree/ai --skill chart-visualization
```

Then ask your agent to create its first report:

> Use the GPT-Vis Skill to create an H1 revenue report: Jan 84, Feb 96, Mar 91, Apr 118, May 126, Jun 148, in USD 10k. Include a line chart, a table, and a short summary. Use a shared theme and save a report.html that I can open in a browser.

The Skill includes chart selection guidance, runnable configuration patterns, and a Theme Creator reference. [Read the Skill source](./skills/chart-visualization/SKILL.md).

### Build with the SDK

```bash
npm install @antv/gpt-vis
```

Add a container and run the following after it mounts:

```html
<div id="chart" style="width: 100%; height: 360px;"></div>
```

```typescript
import { GPTVis } from '@antv/gpt-vis';

const chart = new GPTVis({ container: '#chart', height: 360, theme: 'product' });
const data = [
  { time: 'Jan', value: 84 },
  { time: 'Feb', value: 96 },
  { time: 'Mar', value: 91 },
  { time: 'Apr', value: 118 },
  { time: 'May', value: 126 },
  { time: 'Jun', value: 148 },
];

chart.render({
  type: 'line',
  title: 'Monthly revenue (USD 10k)',
  data,
});

// When the view unmounts:
// chart.destroy();
```

<details>
<summary>Prefer text? Render the same chart with Syntax</summary>

The same `render()` method accepts this text:

```typescript
chart.render(`vis line
title Monthly revenue (USD 10k)
data
  - time Jan
    value 84
  - time Feb
    value 96
  - time Mar
    value 91
  - time Apr
    value 118
  - time May
    value 126
  - time Jun
    value 148`);
```

</details>

[Quickstart](https://gpt-vis.antv.vision/docs/quickstart) · [Syntax guide](https://gpt-vis.antv.vision/docs/syntax) · [API reference](https://gpt-vis.antv.vision/docs/reference/api)

## Chart types

28 visualizations and 2 layouts for combining charts or splitting data into panels.

[![Chart types](https://mdn.alipayobjects.com/huamei_qa8qxu/afts/img/A*nO0MRrGztF4AAAAAgDAAAAgAemJ7AQ/fmt.webp)](https://gpt-vis.antv.vision/examples)

**Trends & comparisons** <sup>8</sup> <kbd>[Line Chart](https://gpt-vis.antv.vision/examples/line-chart)</kbd> <kbd>[Column Chart](https://gpt-vis.antv.vision/examples/column-chart)</kbd> <kbd>[Area Chart](https://gpt-vis.antv.vision/examples/area-chart)</kbd> <kbd>[Bar Chart](https://gpt-vis.antv.vision/examples/bar-chart)</kbd> <kbd>[Bullet Chart](https://gpt-vis.antv.vision/examples/bullet-chart)</kbd> <kbd>[Dual Axes Chart](https://gpt-vis.antv.vision/examples/dual-axes)</kbd> <kbd>[Radar Chart](https://gpt-vis.antv.vision/examples/radar-chart)</kbd> <kbd>[Waterfall Chart](https://gpt-vis.antv.vision/examples/waterfall-chart)</kbd>

**Composition & flows** <sup>6</sup> <kbd>[Pie Chart](https://gpt-vis.antv.vision/examples/pie-chart)</kbd> <kbd>[Word Cloud](https://gpt-vis.antv.vision/examples/wordcloud)</kbd> <kbd>[Treemap](https://gpt-vis.antv.vision/examples/treemap)</kbd> <kbd>[Liquid Chart](https://gpt-vis.antv.vision/examples/liquid-chart)</kbd> <kbd>[Funnel Chart](https://gpt-vis.antv.vision/examples/funnel-chart)</kbd> <kbd>[Sankey Diagram](https://gpt-vis.antv.vision/examples/sankey-diagram)</kbd>

**Distribution & relationships** <sup>6</sup> <kbd>[Histogram](https://gpt-vis.antv.vision/examples/histogram)</kbd> <kbd>[Scatter Chart](https://gpt-vis.antv.vision/examples/scatter-chart)</kbd> <kbd>[Heatmap](https://gpt-vis.antv.vision/examples/heatmap)</kbd> <kbd>[Venn Diagram](https://gpt-vis.antv.vision/examples/venn-diagram)</kbd> <kbd>[Boxplot](https://gpt-vis.antv.vision/examples/boxplot)</kbd> <kbd>[Violin Chart](https://gpt-vis.antv.vision/examples/violin-chart)</kbd>

**Relationship** <sup>6</sup> <kbd>[Flow Diagram](https://gpt-vis.antv.vision/examples/flow-diagram)</kbd> <kbd>[Network Graph](https://gpt-vis.antv.vision/examples/network-graph)</kbd> <kbd>[Organization Chart](https://gpt-vis.antv.vision/examples/organization-chart)</kbd> <kbd>[Indented Tree](https://gpt-vis.antv.vision/examples/indented-tree)</kbd> <kbd>[Mind Map](https://gpt-vis.antv.vision/examples/mindmap)</kbd> <kbd>[Fishbone diagram](https://gpt-vis.antv.vision/examples/fishbone-diagram)</kbd>

**Text** <sup>2</sup> <kbd>[Table](https://gpt-vis.antv.vision/examples/table)</kbd> <kbd>[Summary](https://gpt-vis.antv.vision/examples/summary)</kbd>

**Multi-panel layouts** <sup>2</sup> <kbd>[Chart Composition](https://gpt-vis.antv.vision/examples/concat)</kbd> <kbd>[Chart Faceting](https://gpt-vis.antv.vision/examples/facet)</kbd>

## Analysis annotations

Use 32 analysis annotations to mark peaks, rankings and thresholds, or place marks directly with 6 drawing primitives.

[![Analysis annotations](https://mdn.alipayobjects.com/huamei_qa8qxu/afts/img/A*3B-WR4XfSWQAAAAAgCAAAAgAemJ7AQ/fmt.webp)](https://gpt-vis.antv.vision/examples/annotations)

**Extremes & observations** <sup>8</sup> <kbd>[Maximum X](https://gpt-vis.antv.vision/examples/annotations/maxX)</kbd> <kbd>[Minimum X](https://gpt-vis.antv.vision/examples/annotations/minX)</kbd> <kbd>[Maximum Y](https://gpt-vis.antv.vision/examples/annotations/maxY)</kbd> <kbd>[Minimum Y](https://gpt-vis.antv.vision/examples/annotations/minY)</kbd> <kbd>[First observation](https://gpt-vis.antv.vision/examples/annotations/first)</kbd> <kbd>[Last observation](https://gpt-vis.antv.vision/examples/annotations/last)</kbd> <kbd>[Local peaks](https://gpt-vis.antv.vision/examples/annotations/peak)</kbd> <kbd>[Local valleys](https://gpt-vis.antv.vision/examples/annotations/valley)</kbd>

**Ranking & contribution** <sup>7</sup> <kbd>[Top N](https://gpt-vis.antv.vision/examples/annotations/topN)</kbd> <kbd>[Bottom N](https://gpt-vis.antv.vision/examples/annotations/bottomN)</kbd> <kbd>[Series emphasis](https://gpt-vis.antv.vision/examples/annotations/group)</kbd> <kbd>[Contribution](https://gpt-vis.antv.vision/examples/annotations/contribution)</kbd> <kbd>[Pareto](https://gpt-vis.antv.vision/examples/annotations/pareto)</kbd> <kbd>[Dumbbell comparison](https://gpt-vis.antv.vision/examples/annotations/dumbbell)</kbd> <kbd>[Side columns](https://gpt-vis.antv.vision/examples/annotations/sideColumns)</kbd>

**Statistical references** <sup>6</sup> <kbd>[Mean reference](https://gpt-vis.antv.vision/examples/annotations/mean)</kbd> <kbd>[Median reference](https://gpt-vis.antv.vision/examples/annotations/median)</kbd> <kbd>[Quantile reference](https://gpt-vis.antv.vision/examples/annotations/quantile)</kbd> <kbd>[IQR outliers](https://gpt-vis.antv.vision/examples/annotations/outlier)</kbd> <kbd>[Centroid](https://gpt-vis.antv.vision/examples/annotations/centroid)</kbd> <kbd>[Trend line](https://gpt-vis.antv.vision/examples/annotations/trendLine)</kbd>

**Thresholds & targets** <sup>4</sup> <kbd>[X threshold line](https://gpt-vis.antv.vision/examples/annotations/thresholdX)</kbd> <kbd>[Y threshold line](https://gpt-vis.antv.vision/examples/annotations/thresholdY)</kbd> <kbd>[Target or baseline](https://gpt-vis.antv.vision/examples/annotations/target)</kbd> <kbd>[Threshold emphasis](https://gpt-vis.antv.vision/examples/annotations/thresholdHighlight)</kbd>

**Ranges & regions** <sup>5</sup> <kbd>[X interval](https://gpt-vis.antv.vision/examples/annotations/rangeX)</kbd> <kbd>[Y interval](https://gpt-vis.antv.vision/examples/annotations/rangeY)</kbd> <kbd>[Inside range](https://gpt-vis.antv.vision/examples/annotations/rangeInside)</kbd> <kbd>[Outside range](https://gpt-vis.antv.vision/examples/annotations/rangeOutside)</kbd> <kbd>[Quadrants](https://gpt-vis.antv.vision/examples/annotations/quadrant)</kbd>

**Events & crossings** <sup>2</sup> <kbd>[Event marker](https://gpt-vis.antv.vision/examples/annotations/event)</kbd> <kbd>[Crossings](https://gpt-vis.antv.vision/examples/annotations/crossing)</kbd>

**Drawing primitives** <sup>6</sup> <kbd>[Path](https://gpt-vis.antv.vision/docs/annotations#drawing-primitives)</kbd> <kbd>[Range](https://gpt-vis.antv.vision/docs/annotations#drawing-primitives)</kbd> <kbd>[Point](https://gpt-vis.antv.vision/docs/annotations#drawing-primitives)</kbd> <kbd>[Connector](https://gpt-vis.antv.vision/docs/annotations#drawing-primitives)</kbd> <kbd>[Text](https://gpt-vis.antv.vision/docs/annotations#drawing-primitives)</kbd> <kbd>[Highlight](https://gpt-vis.antv.vision/docs/annotations#drawing-primitives)</kbd>

## Analysis methods

Explore 30 analysis scenarios from the [AVA Skill](https://github.com/antvis/AVA). Each includes interactive GPT-Vis charts, findings and reusable JSON.

[![Analysis methods](https://mdn.alipayobjects.com/huamei_qa8qxu/afts/img/A*gwgxQZH-dBMAAAAAgCAAAAgAemJ7AQ/fmt.webp)](https://gpt-vis.antv.vision/examples/methods)

**Trends & changes** <sup>4</sup> <kbd>[Significant change](https://gpt-vis.antv.vision/examples/methods/significant-change)</kbd> <kbd>[Sustained trend](https://gpt-vis.antv.vision/examples/methods/sustained-trend)</kbd> <kbd>[Trend divergence](https://gpt-vis.antv.vision/examples/methods/trend-divergence)</kbd> <kbd>[Change point](https://gpt-vis.antv.vision/examples/methods/change-point)</kbd>

**Drivers of change** <sup>6</sup> <kbd>[Change contribution](https://gpt-vis.antv.vision/examples/methods/change-contribution)</kbd> <kbd>[Contribution by dimension](https://gpt-vis.antv.vision/examples/methods/multidimensional-contribution)</kbd> <kbd>[Recursive drill-down](https://gpt-vis.antv.vision/examples/methods/recursive-drilldown)</kbd> <kbd>[Factor decomposition](https://gpt-vis.antv.vision/examples/methods/factor-decomposition)</kbd> <kbd>[Mix effect](https://gpt-vis.antv.vision/examples/methods/structural-effect)</kbd> <kbd>[New, lost & retained](https://gpt-vis.antv.vision/examples/methods/entry-exit-decomposition)</kbd>

**Distribution & concentration** <sup>4</sup> <kbd>[Pareto analysis](https://gpt-vis.antv.vision/examples/methods/pareto)</kbd> <kbd>[Concentration](https://gpt-vis.antv.vision/examples/methods/concentration)</kbd> <kbd>[Long-tail value](https://gpt-vis.antv.vision/examples/methods/long-tail)</kbd> <kbd>[Distribution patterns](https://gpt-vis.antv.vision/examples/methods/distribution-pattern)</kbd>

**Anomaly diagnosis** <sup>4</sup> <kbd>[Dynamic baseline](https://gpt-vis.antv.vision/examples/methods/dynamic-baseline)</kbd> <kbd>[Persistent anomaly](https://gpt-vis.antv.vision/examples/methods/persistent-anomaly)</kbd> <kbd>[Anomaly by dimension](https://gpt-vis.antv.vision/examples/methods/multidimensional-anomaly)</kbd> <kbd>[Anomaly impact](https://gpt-vis.antv.vision/examples/methods/anomaly-impact)</kbd>

**Opportunities** <sup>4</sup> <kbd>[Quadrant analysis](https://gpt-vis.antv.vision/examples/methods/quadrant-analysis)</kbd> <kbd>[Benchmark gap](https://gpt-vis.antv.vision/examples/methods/benchmark-gap)</kbd> <kbd>[Input/output efficiency](https://gpt-vis.antv.vision/examples/methods/input-output-efficiency)</kbd> <kbd>[Funnel bottleneck](https://gpt-vis.antv.vision/examples/methods/funnel-bottleneck)</kbd>

**Segments** <sup>3</sup> <kbd>[Subgroup discovery](https://gpt-vis.antv.vision/examples/methods/subgroup-discovery)</kbd> <kbd>[Segment lift](https://gpt-vis.antv.vision/examples/methods/segment-lift)</kbd> <kbd>[Segment stability](https://gpt-vis.antv.vision/examples/methods/segment-stability)</kbd>

**Relationships** <sup>4</sup> <kbd>[Correlation matrix](https://gpt-vis.antv.vision/examples/methods/correlation-matrix)</kbd> <kbd>[Nonlinear association](https://gpt-vis.antv.vision/examples/methods/nonlinear-association)</kbd> <kbd>[Stratified association](https://gpt-vis.antv.vision/examples/methods/stratified-association)</kbd> <kbd>[Simpson’s paradox](https://gpt-vis.antv.vision/examples/methods/simpsons-paradox)</kbd>

**Scenarios** <sup>1</sup> <kbd>[Opportunity impact](https://gpt-vis.antv.vision/examples/methods/opportunity-impact)</kbd>

## Render as your model responds

Pass the accumulated output to `render()` on each update. GPT-Vis supports partial input so charts can appear before the response is complete.

<a href="https://gpt-vis.antv.vision/docs/streaming">
  <img src="https://mdn.alipayobjects.com/huamei_qa8qxu/afts/img/A*_xY7Q6QyuZ4AAAAAWeAAAAgAemJ7AQ/original" width="100%" loading="lazy" alt="A GPT-Vis chart rendering progressively as model output arrives. Open the streaming guide." />
</a>

```javascript
import { GPTVis, isVisSyntax } from '@antv/gpt-vis';

const chart = new GPTVis({ container: '#chart', width: 600, height: 400 });
let buffer = '';

function onToken(token) {
  buffer += token;
  if (isVisSyntax(buffer)) {
    chart.render(buffer);
  }
}
```

[Streaming guide →](https://gpt-vis.antv.vision/docs/streaming)

## Add a mean and a target line

Reuse the quickstart data and add a mean reference and a revenue target of 140:

```typescript
chart.render({
  type: 'line',
  data,
  annotations: [{ type: 'mean' }, { type: 'thresholdY', threshold: 140, label: 'Target 140' }],
});
```

The mean is **110.5** and June's revenue of **148** exceeds the target, in USD 10k. The SDK computes the mean; your configuration supplies the target.

[Supported charts, selectors, and calculation rules](https://gpt-vis.antv.vision/docs/annotations)

These capabilities describe the current source. Check that your chosen SDK release includes the annotations you need; installing the Skill does not upgrade the rendering library.

## Syntax Guide

`render()` supports two input formats: JSON objects (ideal for programmatic use) and DSL syntax (ideal for LLM streaming).

### Object Config

Pass JSON objects directly for programmatic chart creation:

**Line chart:**

```javascript
chart.render({
  type: 'line',
  data: [
    { time: '2020', value: 100 },
    { time: '2021', value: 120 },
    { time: '2022', value: 150 },
  ],
});
```

**Pie chart:**

```javascript
chart.render({
  type: 'pie',
  data: [
    { category: 'Android', value: 72 },
    { category: 'iOS', value: 28 },
  ],
  innerRadius: 0.6,
});
```

**Panel charts:**

Use `concat` for independent charts, or `facet` for one dataset split by a field. Both take
objects only (no `vis` syntax or nesting). Both layouts require GPT-Vis `1.6.1` or later.

```typescript
import { GPTVis, type ConcatConfig, type FacetConfig } from '@antv/gpt-vis';

const overview: ConcatConfig = {
  type: 'concat',
  title: 'Orders',
  charts: [
    {
      type: 'line',
      title: 'Monthly',
      data: [
        { time: 'Jan', value: 120 },
        { time: 'Feb', value: 180 },
      ],
    },
    {
      type: 'pie',
      title: 'By channel',
      data: [
        { category: 'Online', value: 210 },
        { category: 'Retail', value: 90 },
      ],
    },
  ],
};
const regions: FacetConfig = {
  type: 'facet',
  by: 'region',
  chart: { type: 'column' },
  data: [
    { region: 'East', category: 'Online', value: 130 },
    { region: 'East', category: 'Retail', value: 90 },
    { region: 'West', category: 'Online', value: 80 },
  ],
};
new GPTVis({ container: '#overview' }).render(overview);
new GPTVis({ container: '#regions' }).render(regions);
```

- `concat.charts` accepts `bar`, `column`, `line`, `area`, `scatter` and `pie` in any order. Each uses its own data and scales. With comparable units, `shareScales: ['value']` locks the value domain and ticks for the first four types only. Bar, column and area scales include zero. Categories and times remain independent.
- `facet.chart.type` accepts `bar`, `column`, `line`, `area` and `scatter`. Supply the single-chart rows plus a nonblank string field named by `by`. Leave `data` and `title` out of `chart`. Panels share axis domains; missing categories stay empty. The optional row field `group` controls series colors independently of `by`. When `chart.type` is `scatter`, `includeOverall: true` shows all input points in the first panel without aggregation. For other templates, prepare the overall data yourself and use `concat` to display it alongside the detail charts.
- Both support `title`, `subtitle`, `theme` and `style`. Child settings override inherited styles. Panels wrap automatically, so allow the container to grow beyond the requested height.

For theme names, custom ThemeSpec objects, and style overrides, see [Themes and styles](#themes-and-styles).

**Custom Styles:**

```javascript
chart.render({
  type: 'line',
  data: [
    { time: '2020', value: 100 },
    { time: '2021', value: 120 },
  ],
  style: { mark: { line: { lineWidth: 3 } }, palette: ['#5B8FF9', '#5AD8A6'] },
});
```

### DSL Syntax

Declarative markdown-like syntax that LLMs can generate without learning complex APIs:

```
vis [chart-type]
[property] [value]
data
  - [field] [value]
```

**Pie chart:**

```
vis pie
data
  - category Sales
    value 30
  - category Marketing
    value 25
innerRadius 0.6
```

**Themes:**

```
vis line
data
  - time 2020
    value 100
  - time 2021
    value 120
theme dark
```

**Custom Styles:**

Use `style` to set line width, custom palettes, and more:

```
vis line
data
  - time 2020
    value 100
  - time 2021
    value 120
style
  mark
    line
      lineWidth 3
  palette
    - #5B8FF9
    - #5AD8A6
```

**Quoted string values (for values with spaces):**

```
vis pie
data
  - category "Q1 Sales"
    value 30
  - category "Q2 Sales"
    value 25
```

**Hierarchical data:**

```
vis mindmap
data
  - name Project Plan
    children
      - name Phase 1
      - name Phase 2
```

**Render DSL syntax:**

```javascript
const visSyntax = `
vis line
data
  - time 2020
    value 100
  - time 2021
    value 120
  - time 2022
    value 150
`;

chart.render(visSyntax);
```

## Themes and styles

Share colors, typography, and styles across charts and tables. Choose from 10 gallery presets, including `gpt-vis`, `midnight`, `paper`, and `pop`, alongside the three original base themes:

<a href="https://gpt-vis.antv.vision/themes">
  <img src="https://mdn.alipayobjects.com/huamei_qa8qxu/afts/img/A*MjRURK8Ob4IAAAAATvAAAAgAemJ7AQ/original" width="100%" loading="lazy" alt="The same line chart and table rendered in GPT-Vis, Midnight, Paper, and Pop themes." />
</a>

### Built-in themes

Built-in themes are switchable via the `theme` property. The original base themes keep their existing appearance:

| Theme           | Identifier | Background | Palette                                               |
| --------------- | ---------- | ---------- | ----------------------------------------------------- |
| Default (Light) | `default`  | `#FFF`     | `#5B6CFF` `#2DAF9E` `#F2B84B` `#EF6A6A` `#55A6D9` ... |
| Dark            | `dark`     | `#141414`  | `#5B6CFF` `#2DAF9E` `#F2B84B` `#EF6A6A` `#55A6D9` ... |
| Academy         | `academy`  | `#FFF`     | `#4e79a7` `#f28e2c` `#e15759` `#76b7b2` `#59a14f` ... |

The website's 10 gallery styles are also built in:

| Theme                                           | Identifier     |
| ----------------------------------------------- | -------------- |
| GPT-Vis                                         | `gpt-vis`      |
| Midnight                                        | `midnight`     |
| Paper                                           | `paper`        |
| Product                                         | `product`      |
| Neon Circuit                                    | `neon-circuit` |
| Terra Print                                     | `terra-print`  |
| Mono Signal                                     | `mono-signal`  |
| Candy Pop                                       | `candy-pop`    |
| [Pop](https://github.com/microsoft/flint-chart) | `pop`          |
| Bauhaus                                         | `bauhaus`      |

The branded `gpt-vis` preset is separate from the SDK's `default`.

```typescript
const themedChart = new GPTVis({ container: '#chart', theme: 'pop' });
```

Names work in the constructor, chart JSON, and Syntax (`theme pop`). Summary receives its theme through the constructor. The supported name type is `BuiltinThemeName`.

```javascript
chart.render({
  type: 'line',
  data: [
    { time: '2020', value: 100 },
    { time: '2021', value: 120 },
  ],
  theme: 'dark',
});
```

### Reusable custom themes

Pass a `ThemeSpec` object to the constructor's `theme` option to share colors, typography, spacing, and mark styles across all chart types, including graphs, Table, and Summary:

```typescript
import { GPTVis, type ThemeSpec } from '@antv/gpt-vis';

const theme: ThemeSpec = {
  id: 'my-report',
  label: 'My report',
  tokens: { colorDefault: '#7047eb', fontFamily: 'Arial, sans-serif', radius: 6 },
};
const chart = new GPTVis({ container: '#chart', theme });
```

Precedence: **single-chart config > custom ThemeSpec > GPT-Vis built-in theme**. Within this hierarchy: built-in defaults < tokens < global `style` < `charts[type].style` < local `style`. Nested objects merge; arrays replace. A chart-level `theme` replaces the constructor's theme selection. Summary uses a constructor theme and T8 text, without a per-render style object.

Explore [Theme Studio](https://gpt-vis.antv.vision/themes), read the [theme documentation](https://gpt-vis.antv.vision/docs/themes), or use the [theme creation guide](./skills/chart-visualization/references/theme-creator.md) to generate a ThemeSpec from your brand references.

Unchanged Studio presets can be used by their built-in names. After customization, pass the full object as `theme`; a custom `id` is metadata and does not register a new name.

Use a chart’s `style` to override theme colors and mark styles, as shown in the object configuration and Syntax examples above.

## Framework Integration

| Integration                            | Starting point                                                                                                              |
| -------------------------------------- | --------------------------------------------------------------------------------------------------------------------------- |
| **React & Vue**                        | [Framework lifecycle examples](https://gpt-vis.antv.vision/docs/integrations/frameworks)                                    |
| **Markdown**                           | [Render visualization blocks in model responses](https://gpt-vis.antv.vision/docs/integrations/markdown)                    |
| **shadcn/ui**                          | [Copy universal or chart-specific React components into your project](https://gpt-vis.antv.vision/docs/integrations/shadcn) |
| **MCP**                                | [MCP Server Chart](https://github.com/antvis/mcp-server-chart)                                                              |
| **Server rendering, Streamlit & Dify** | [Explore the ecosystem](https://gpt-vis.antv.vision/docs/integrations/ecosystem)                                            |

<details>
<summary><strong>Vanilla JavaScript</strong></summary>

```javascript
import { GPTVis } from '@antv/gpt-vis';

const chart = new GPTVis({ container: '#chart', width: 600, height: 400 });
chart.render({
  type: 'line',
  data: [
    { time: '2020', value: 100 },
    { time: '2021', value: 120 },
    { time: '2022', value: 150 },
  ],
});

// Call chart.destroy() when the view unmounts.
```

</details>

<details>
<summary><strong>React</strong></summary>

```jsx
import { GPTVis } from '@antv/gpt-vis';
import { useEffect, useRef } from 'react';

function ChartComponent({ visSyntax }) {
  const containerRef = useRef();
  const chartRef = useRef();

  useEffect(() => {
    chartRef.current = new GPTVis({ container: containerRef.current, width: 600, height: 400 });
    return () => chartRef.current?.destroy();
  }, []);

  useEffect(() => {
    if (chartRef.current && visSyntax) {
      chartRef.current.render(visSyntax);
    }
  }, [visSyntax]);

  return <div ref={containerRef} />;
}
```

</details>

<details>
<summary><strong>Vue</strong></summary>

```vue
<template>
  <div ref="chartRef"></div>
</template>

<script setup>
import { ref, watch, onMounted, onUnmounted } from 'vue';
import { GPTVis } from '@antv/gpt-vis';

const props = defineProps(['visSyntax']);
const chartRef = ref(null);
let chart = null;

onMounted(() => {
  chart = new GPTVis({ container: chartRef.value, width: 600, height: 400 });
  if (props.visSyntax) chart.render(props.visSyntax);
});

watch(
  () => props.visSyntax,
  (syntax) => {
    if (chart && syntax) chart.render(syntax);
  },
);

onUnmounted(() => chart?.destroy());
</script>
```

</details>

<details>
<summary><strong>Markdown Renderer (marked)</strong></summary>

GPT-Vis syntax naturally works with Markdown code fences and integrates with any Markdown renderer. The following example uses `marked` + `marked-highlight` — normal code blocks get syntax highlighting, while `vis` code blocks are rendered as interactive charts.

**Install dependencies:**

```bash
npm install @antv/gpt-vis marked marked-highlight highlight.js
```

**Complete example:**

```javascript
import { Marked } from 'marked';
import { markedHighlight } from 'marked-highlight';
import hljs from 'highlight.js';
import { GPTVis } from '@antv/gpt-vis';

class GPTVisElement extends HTMLElement {
  connectedCallback() {
    const syntax = decodeURIComponent(this.dataset.syntax);
    this._instance = new GPTVis({ container: this });
    this._instance.render(syntax);
  }
  disconnectedCallback() {
    this._instance?.destroy();
  }
}
if (!customElements.get('gpt-vis')) {
  customElements.define('gpt-vis', GPTVisElement);
}

const marked = new Marked(
  markedHighlight({
    langPrefix: 'hljs language-',
    highlight(code, lang) {
      if (lang?.startsWith('vis')) return code;
      const language = hljs.getLanguage(lang) ? lang : 'plaintext';
      return hljs.highlight(code, { language }).value;
    },
  }),
  {
    renderer: {
      code({ text, lang }) {
        if (lang?.startsWith('vis')) {
          const syntax = encodeURIComponent(lang + '\n' + text);
          return `<gpt-vis data-syntax="${syntax}" style="display:block;min-height:300px"></gpt-vis>`;
        }
        return false;
      },
    },
  },
);

const markdown = `# My Report

\`\`\`vis bar
data
  - category Python
    value 28.1
  - category JavaScript
    value 18.5
  - category Java
    value 15.6
  - category "C/C++"
    value 12.3
title 2024 Programming Language Popularity
\`\`\`
`;

// Add <div id="content"></div> to your page.
document.getElementById('content').innerHTML = marked.parse(markdown);
```

</details>

## Shadcn/ui

Copy GPT-Vis React components directly into your project via shadcn CLI — full source control, fully customizable.

### Base Component

The universal `GPTVis` component accepts vis syntax strings or config objects for the chart types supported by the installed SDK:

```bash
npx shadcn@latest add @gpt-vis/gpt-vis
```

```tsx
import { GPTVis } from '@/components/ui/gpt-vis';

<GPTVis
  content={`vis line
data
  - time 2020
    value 100
  - time 2021
    value 120
  - time 2022
    value 150
title Sales Trend`}
  theme="academy"
/>;
```

### Typed Chart Components

Each chart type has its own component with a typed `config` prop — JSON only, chart-specific TypeScript validation:

```bash
npx shadcn@latest add @gpt-vis/line
```

```tsx
import { Line } from '@/components/ui/line';

<Line
  config={{
    data: [
      { time: '2020', value: 100 },
      { time: '2021', value: 120 },
      { time: '2022', value: 150 },
    ],
    title: 'Sales Trend',
    axisXTitle: 'Year',
  }}
  height={400}
/>;
```

Install any chart component by name:

```bash
npx shadcn@latest add @gpt-vis/pie
npx shadcn@latest add @gpt-vis/bar
npx shadcn@latest add @gpt-vis/heatmap
npx shadcn@latest add @gpt-vis/mindmap
# ...and more
```

Each typed component automatically bundles the base `GPTVis` component as a dependency. Props like `width`, `height`, `theme`, `wrapper`, `locale`, `className`, and `containerStyle` are the same across all components.

## AI Ecosystem

GPT-Vis provides a complete AI integration solution:

- **[MCP Server](https://github.com/antvis/mcp-server-chart)** — Enable AI models to directly invoke visualization capabilities via Model Context Protocol
- **[Chart Skill](./skills/chart-visualization/SKILL.md)** — Help AI assistants choose charts, generate JSON, Syntax or integration code, and create reusable themes with the bundled Theme Creator reference

- **[Server rendering and community integrations](https://gpt-vis.antv.vision/docs/integrations/ecosystem)** — Explore server-side chart rendering, Streamlit, and Dify integrations

## Contributing

> **AI-Generated Code Policy**: This project only merges AI-generated code.

1. Submit an Issue describing the problem or feature request
2. Tag @copilot to generate the implementation
3. Submit a PR with AI-generated code

[Report an issue](https://github.com/antvis/GPT-Vis/issues)

## License

[MIT](./LICENSE) © [AntV](https://antv.antgroup.com/)
