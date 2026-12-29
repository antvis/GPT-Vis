# 趋势与比较

下列配置继承主 Skill 的通用字段，代码块只列出各图表的数据和特有参数。

## `line`

```ts
{
  type: 'line';
  data: { time: string | number; value: number; group?: string }[];
  mini?: boolean;
  axisXTitle?: string;
  axisYTitle?: string;
  axisXFormat?: string;
  axisYFormat?: string;
  tooltip?: TooltipConfig;
}
```

同一 `group` 形成一条线；没有系列维度时省略 `group`。

## `area`

```ts
{
  type: 'area';
  data: { time: string | number; value: number; group?: string }[];
  mini?: boolean;
  stack?: boolean;
  axisXTitle?: string;
  axisYTitle?: string;
  axisXFormat?: string;
  axisYFormat?: string;
  tooltip?: TooltipConfig;
}
```

多系列累计趋势设置 `stack: true`。折线图和面积图的 `axisXFormat` 仅用于数值型 `time`，不用于日期字符串。

自 GPT-Vis `1.6.2` 起，单图 JSON 可用 `style.mark.line.type` 设置折线图、双轴图的数据折线及面积图、雷达图的轮廓线型。可选 `solid`、`dashed` 或 `dotted`。双轴图只支持统一线型。其他三种图还可按 `data[].group` 完整名称覆盖线型，例如 `"style": { "series": { "此前 7 日均值": { "line": { "type": "dashed" } } } }`。其他系列继承默认线型。不要写入 ThemeSpec。使用旧版 SDK、版本未知或输出 Syntax 时，用颜色区分系列。

## 迷你图

迷你图自 GPT-Vis `1.6.2` 起支持。先按分析意图选 `line`、`area` 或 `bullet`，再在图表顶层加 `mini: true`。只接受布尔值，普通图省略此项。容器尺寸由宿主决定。

```json
{
  "type": "line",
  "mini": true,
  "data": [
    { "time": "06/01", "value": 42 },
    { "time": "06/02", "value": 49 },
    { "time": "06/03", "value": 46 }
  ]
}
```

迷你图保留精简的坐标轴标签和提示框，不显示图例。不要额外生成组件开关或底层样式。需要百分比时使用小数和已有的 `axisYFormat`、`tooltip.format`。独立的非堆叠趋势图按各自数据缩放，不能通过曲线高度跨单元格比较绝对值。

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
  axisYFormat?: string;
  tooltip?: TooltipConfig;
}
```

- `bar` 横向显示时，类目仍为 X，数值仍用 `axisYFormat`。
- 多系列并排比较：每条数据包含 `group`，并设置 `group: true`。
- 多系列累计构成：每条数据包含 `group`，并设置 `stack: true`。
- 不要同时设置 `group: true` 和 `stack: true`。
- 数值标签默认显示；设置 `label: false` 可关闭，主题中的标签样式不会覆盖该选择。
- 只有 `group` 数据字段而没有布局参数时，各系列会占用同一位置并相互遮挡。
- 用 `annotations: [{ "type": "sideColumns", "columns": [{ "field": "gapText", "title": "差距" }] }]` 绑定类目信息。同一类目的字段值唯一才显示，冲突时留空。空间不足时附列收起，不向提示框追加内容。排序或过滤后传入新的 `data`。

## `bullet`

子弹图自 GPT-Vis `1.6.1` 起支持。

[迷你子弹图](#迷你图)保留类目名称和精简的数值轴标签，不显示条形上的数值。

严格 JSON，每类一行。`measures`、`targets` 和 `ranges` 都使用数字数组，即使只有一个值。无论方向，`axisXTitle` 对应类目，`axisYTitle` 和 `axisYFormat` 对应数值轴；`tooltip.format` 单独设置提示框数值格式。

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

- 普通图的首个实绩画在最上层且显示数值；可以用 `label: false` 关闭，或用 `label.format` 设数值格式。
- 业绩、目标和区间边界使用同一数值轴。`ranges` 填严格递增的连续区间边界，首项为正时从零起画；没有业务档位时省略 `ranges`，无效边界不画分段也不补轨道。无效实绩或目标不画且不改变剩余项的主次；同一类目有多条有效记录时不代选。
- 默认横向，`orientation: 'vertical'` 竖向。自 `1.6.2` 起，整行 Tooltip 显示实绩和目标，没有这两项时才显示区间；目标刻线不再继承 `style.mark.point`。普通条柱图不用 `target` 接口模拟子弹图。

## `dual-axes`

```ts
{
  type: 'dual-axes';
  categories: string[];
  series: {
    type: 'line' | 'column';
    data: number[];
    axisYTitle?: string;
    axisYFormat?: string;
  }[];
  axisXTitle?: string;
  tooltip?: TooltipConfig;
  style?: ThemeStyle & { startAtZero?: boolean };
}
```

每个 `series[].data.length` 必须等于 `categories.length`。适合不同量纲，不用于仅仅颜色不同的同量纲系列。

各系列分别设置 `series[n].axisYFormat`，不要写在顶层。顶层 `tooltip.format` 对所有系列生效，量纲不同时避免统一设为百分比。双轴图不支持 `style.series`。

`style.startAtZero` 仅用于上述支持它的图表的单图配置，控制数值轴是否从零开始；不属于 ThemeSpec 的视觉样式字段。

帕累托使用 `column` 的 [`pareto` 标注](annotations.md#帕累托)，不用 `dual-axes`。
