# 趋势与比较

下列配置继承主 Skill 的通用字段，代码块只列出各图表的数据和特有参数。

## `line`

```ts
{
  type: 'line';
  data: { time: string | number; value: number; valueLabel?: string; group?: string }[];
  compact?: boolean;
  axisXLabel?: boolean;
  axisYLabel?: boolean;
  legend?: boolean;
  tooltip?: boolean | { format: string };
  axisXTitle?: string;
  axisYTitle?: string;
}
```

同一 `group` 形成一条线；没有系列维度时省略 `group`。

## `area`

```ts
{
  type: 'area';
  data: { time: string | number; value: number; valueLabel?: string; group?: string }[];
  compact?: boolean;
  axisXLabel?: boolean;
  axisYLabel?: boolean;
  legend?: boolean;
  tooltip?: boolean | { format: string };
  stack?: boolean;
  axisXTitle?: string;
  axisYTitle?: string;
}
```

多系列累计趋势设置 `stack: true`。

折线图和面积图的 `line.type` **尚未随 SDK 发布**。使用已发布 SDK、版本未知或输出 Syntax 时，省略新配置，用颜色区分系列。仅当确认源码构建支持时，才在单图 JSON 中用 `style.mark.line.type` 设默认线型（`solid`、`dashed`、`dotted`），或按 `data[].group` 完整名称覆盖，例如 `"style": { "series": { "此前 7 日均值": { "line": { "type": "dashed" } } } }`。其他系列继承默认线型。面积图只改变轮廓。不写入 ThemeSpec，不生成 JavaScript 回调。

## 紧凑模式

以下能力需要支持紧凑布局的 SDK，`1.6.1` 尚不支持。`line`、`area` 和 `bullet` 共用布尔预设 `compact`。先按分析意图选图，再按场景选择布局。容器尺寸由宿主提供。

只生成用户要求改变的项。普通图和紧凑图共用顶层字段，显式值（包括 `false`）只覆盖对应默认值。JSON 和 Syntax 中这些字段与 `compact` 同级，不生成 `compact` 对象、`axisLabels` 或底层轴配置。可见性用布尔值；格式沿用 `axisYFormat`、`tooltip.format`、`label.format` 等已有字段，外观用 `theme` 或 `style`。不要为模仿紧凑效果而手动设置刻度数、边距或删减数据。

- 指标卡：`compact: true`，保留悬浮提示。分组数据可设置 `legend: true` 显示系列图例，面板已有共享图例时不重复显示。
- 表格静态缩图：再加 `tooltip: false`，同时关闭探针与悬浮标记。
- 迷你趋势图只保留时间：`compact: true, axisXLabel: true`，不必再写 `axisYLabel: false`。需要数值范围时再加 `axisYLabel: true`。显式传入的图表标题和轴标题仍会显示。
- 普通趋势图只隐藏时间刻度文字：`axisXLabel: false`，省略 `compact`。

```json
{
  "type": "line",
  "compact": true,
  "data": [
    { "time": "06/01", "value": 42, "valueLabel": "42%" },
    { "time": "06/02", "value": 49, "valueLabel": "49%" },
    { "time": "06/03", "value": 46, "valueLabel": "46%" }
  ]
}
```

`valueLabel` 只控制展示，计算仍使用 `value`。普通紧凑图按本组数据缩放，不要依据不同单元格中曲线的高度比较绝对值。堆叠面积图由堆叠结果确定范围，不能把单项的 `valueLabel` 当作合计。

## `column` / `bar`

```ts
{
  type: 'column' | 'bar';
  data: { category: string; value: number; group?: string }[];
  group?: boolean;
  stack?: boolean;
  label?: DataLabelConfig;
  axisXTitle?: string;
  axisYTitle?: string;
}
```

- 多系列并排比较：每条数据包含 `group`，并设置 `group: true`。
- 多系列累计构成：每条数据包含 `group`，并设置 `stack: true`。
- 不要同时设置 `group: true` 和 `stack: true`。
- 数值标签默认显示；设置 `label: false` 可关闭，主题中的标签样式不会覆盖该选择。
- 只有 `group` 数据字段而没有布局参数时，各系列会占用同一位置并相互遮挡。
- 用 `annotations: [{ "type": "sideColumns", "columns": [{ "field": "gapText", "title": "差距" }] }]` 绑定类目信息。同一类目的字段值唯一才显示，冲突时留空；空间不足时在 Tooltip 中查阅。排序或过滤后传入新的 `data`。

## `bullet`

子弹图自 GPT-Vis `1.6.1` 起支持。

以下选项需要支持紧凑子弹图的 SDK，`1.6.1` 尚不支持。指标卡可用 `compact: true`，按需设置 `axisXLabel: true` 显示类目名称、`axisYLabel: true` 显示数值轴标签，横竖方向下含义相同。紧凑模式默认关闭图例和条形上的数值标签，按需设置 `legend: true`、`label: true`。`measureName`、`targetName` 指定默认系列名。

严格 JSON，每类一行。`measures`、`targets` 和 `ranges` 都使用数字数组，即使只有一个值。

```json
{
  "type": "bullet",
  "axisYTitle": "激活率（%）",
  "data": [
    {
      "category": "成都",
      "measures": [28],
      "targets": [36],
      "ranges": [25, 36, 50],
      "gainText": "+112 人"
    }
  ],
  "annotations": [
    { "type": "sideColumns", "columns": [{ "field": "gainText", "title": "潜在增量" }] }
  ]
}
```

- 首个实绩画在最上层且显示数值；可以用 `label: false` 关闭，或用 `label.format` 设数值格式。
- 业绩、目标和区间边界使用同一数值轴。`ranges` 填严格递增的连续区间边界，首项为正时从零起画；没有业务档位时省略 `ranges`，无效边界不画分段也不补轨道。无效实绩或目标不画且不改变剩余项的主次；同一类目有多条有效记录时不代选。
- 默认横向，`orientation: 'vertical'` 竖向。整行 Tooltip 显示实绩、目标、区间和附列。普通条柱图不用 `target` 接口模拟子弹图。

## `dual-axes`

```ts
{
  type: 'dual-axes';
  categories: string[];
  series: {
    type: 'line' | 'column';
    data: number[];
    axisYTitle?: string;
  }[];
  axisXTitle?: string;
  style?: ThemeStyle & { startAtZero?: boolean };
}
```

每个 `series[].data.length` 必须等于 `categories.length`。适合不同量纲，不用于仅仅颜色不同的同量纲系列。

双轴图的 `style.mark.line.type` **尚未随 SDK 发布**，仅在确认源码构建支持时用于单图 JSON。`solid`、`dashed`、`dotted` 统一设置所有折线，不改变柱子。不要使用 `style.series` 或按轴标题匹配。

`style.startAtZero` 仅用于上述支持它的图表的单图配置，控制数值轴是否从零开始；不属于 ThemeSpec 的视觉样式字段。

帕累托使用 `column` 的 [`pareto` 标注](annotations.md#帕累托)，不用 `dual-axes`。
