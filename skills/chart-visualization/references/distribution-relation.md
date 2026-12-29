# 分布与关系

下列配置继承主 Skill 的通用字段，代码块只列出各图表的数据和特有参数。

## `scatter`

```ts
{
  type: 'scatter';
  data: { x: number; y: number | string; group?: string; size?: number; label?: string | number | null }[];
  axisXTitle?: string;
  axisYTitle?: string;
  axisXFormat?: string;
  axisYFormat?: string;
  tooltip?: TooltipConfig;
  label?: DataLabelConfig;
}
```

`group` 用于区分点的类别系列。`data[].size` 自 GPT-Vis `1.6.0` 起支持，可填人数等有限正观测量，点面积按原值成比例，不要先转成半径。缺失、无效或所有有效值相等时使用普通散点大小。

### 类目散点和哑铃图

类目散点、点标签、`dumbbell` 和 `sideColumns` 自 GPT-Vis `1.6.1` 起支持。

类目散点也使用 `{ x, y, group?, size? }`。`x` 始终是有限数字，类目固定写入 `y` 并逐行排列。`y` 使用字符串时不转换数字字符串，也不能与数字混用；全是数字时仍为普通数值散点。`axisXTitle` 和 `axisYTitle` 分别对应实际横轴与纵轴。类目散点只用 `axisXFormat` 格式化数值轴，省略 `axisYFormat`。

```json
{
  "type": "scatter",
  "data": [
    { "x": 0.35, "y": "华东 App", "group": "发现", "sample": 3100 },
    { "x": 0.42, "y": "华东 App", "group": "验证" },
    { "x": 0.3, "y": "沉默用户", "group": "发现", "sample": 1250 },
    { "x": 0.3, "y": "沉默用户", "group": "验证" }
  ],
  "annotations": [
    { "type": "dumbbell" },
    { "type": "sideColumns", "columns": [{ "field": "sample", "title": "样本数" }] }
  ],
  "label": { "format": ".0%" }
}
```

- `dumbbell` 对同类目恰好两个不同 `group` 的观测连线；缺失或配对不明确时只画点。相等的端点沿类目方向错开，不连线，数值不变。
- 顶层 `label` 默认关闭，用 `true` 或 `{ "format": ".0%" }` 开启。各点可用 `data[].label` 提供文本或有限数值，省略、传 `null` 或值无效时类目散点取 `x`，数值散点取 `y`；空字符串隐藏该点标签。`format` 只格式化数值。
- `sideColumns.columns` 用于样本量、投入、收入等类目级信息。每列写 `{ "field": "sample", "title": "样本数" }`；每个类目、字段只显示唯一的有效值，冲突时留空。附列在右侧按行对齐，空间不足时收起，不向提示框追加内容。排序或过滤应先更新 `data`。
- 类目散点的 `mean`、`median`、`quantile` 和固定 `target` 省略 `axis` 时使用唯一的数值轴 `x`；明确指定类目轴 `y` 时不画标注。
- 使用严格 JSON。比较实际值与目标刻线时改用 [`bullet`](trend-comparison.md#bullet)。

## `histogram`

```ts
{
  type: 'histogram';
  data: number[];
  bin?:
    | { mode: 'targetCount'; count: number }
    | { mode: 'fixedWidth'; width: number; boundary?: number };
  binColor?: { thresholds: number[] };
  separateZero?: boolean;
  annotations?: (
    | { type: 'thresholdX'; threshold: number; label?: string }
    | { type: 'path'; data: { value: number } | { count: number } | { value: number; count: number }[]; label?: string }
  )[];
  axisXTitle?: string;
  axisYTitle?: string;
  axisXFormat?: string;
  axisYFormat?: string;
  tooltip?: TooltipConfig;
}
```

`bin`、`binColor`、`separateZero` 和直方图上的 `thresholdX`、`path` 自 GPT-Vis `1.6.1` 起支持。旧版本不要传这些选项。

传入原始连续样本，不要传入已经聚合的 `{区间, 频数}` 数据。没有分箱要求时省略 `bin`；否则只选一种模式，不混用字段。结构化生成可用 [`bin` 的 JSON Schema](histogram-bin.schema.json)。

- `targetCount`：`count` 是 1 到 1000 的整数，只表示目标箱数，不保证实际箱数。
- `fixedWidth`：填有限正数 `width`。`boundary` 是可选的有限对齐边界（默认 `0`），不是轴起点。固定分箱左闭右开；跨批数据对齐时保持相同的 `width` 和 `boundary`。

用 `binColor.thresholds` 按**箱中心**着色，不是按观测分组，也不拆箱。传入有限且严格递增的分界值；中心等于分界值时用右侧颜色。N 个阈值至少需要 N+1 种颜色，按区间顺序使用 `style.palette` 或主题色。自动和固定分箱都可着色。不要用这种配色计算实际进入各业务区间的观测数量。

零值有独立业务含义时才启用 `separateZero: true`：精确零值（含 `-0`）仅在连续 X 轴的 `0` 处画一个独立频数标记，不占用分箱配色。缺失、非数字及非有限值不会补零或计入频数。

标注业务已经计算的均值、P50、P90 或 P99 时，每个有限数值用一条 `thresholdX`，并用 `label` 指明口径；不要传箱中心或用于重新计算的 `p`，也不要因为分开显示零值而从计算口径中自行去掉零值。

```json
{
  "type": "histogram",
  "data": [0, 0, 0, 12, 18, 24, 34, 46, 52, 66, 78, 90],
  "bin": { "mode": "fixedWidth", "width": 20 },
  "binColor": { "thresholds": [40, 80] },
  "separateZero": true,
  "annotations": [
    { "type": "thresholdX", "threshold": 35, "label": "均值" },
    { "type": "thresholdX", "threshold": 76.8, "label": "P90" }
  ]
}
```

## `heatmap`

`type: 'heatmap'` 自 GPT-Vis `1.6.0` 起支持。

```ts
{
  type: 'heatmap';
  data: { row: string; column: string; value: number | null; label?: string }[];
  label?: DataLabelConfig;
  tooltip?: TooltipConfig;
  axisXTitle?: string;
  axisYTitle?: string;
}
```

每个行列组合传一条记录。`value` 传已计算的统计量（如 z 值、贡献金额或相关系数），同图有正负值时以 0 为中心对称着色。用 `data[].label` 写单元格文本，`\n` 显式换行。未提供文本时显示按顶层 `label` 格式化的 `value`；顶层 `label: false` 隐藏所有单元格数据标签，不隐藏标注。标签放不下时会整段隐藏。悬浮提示只显示行、列和原始 `value`。缺失组合省略或令 `value` 为 `null`，不要补零；`null` 会保留对应行列。行和列按首次出现顺序排列。

需要强调已有单元格时，用 `annotations: [{ type: 'highlight', data: { row, column } }]`。也可传目标数组；默认只强调描边，不改底色或淡化其他格。用 `style.stroke` 和 `style.lineWidth` 指定描边样式。计算标注的支持范围与角标显示规则见[标注参考](annotations.md)。

## `boxplot` / `violin`

```ts
{
  type: 'boxplot' | 'violin';
  data: { category: string; value: number; group?: string }[];
  axisXTitle?: string;
  axisYTitle?: string;
  axisYFormat?: string;
  tooltip?: TooltipConfig;
  style?: ThemeStyle & { startAtZero?: boolean };
}
```

每个 `category` 应包含多条原始样本；`group` 用于同一分类下进一步分组。

## `radar`

```ts
{
  type: 'radar';
  data: { name: string; value: number; group?: string }[];
  align?: boolean;
  axisYFormat?: string;
  tooltip?: TooltipConfig;
}
```

同一 `group` 表示一个对比对象。自 GPT-Vis `1.6.2` 起，有负值时会标出零点。默认各维度独立定标，各轴零点可能不同。指标单位相同且需要比较绝对量级时用 `align: true` 共享刻度，正负值并存时会显示零值环。

雷达图的 `style.series[name].line.type` 自 GPT-Vis `1.6.2` 起支持。仅用于单图 JSON，不写入 ThemeSpec。按 `data[].group` 完整名称指定轮廓线型（`solid`、`dashed`、`dotted`），例如 `"style": { "series": { "对照组": { "line": { "type": "dashed" } } } }`，不要传入维度名称。

## `venn`

```ts
{
  type: 'venn';
  data: {
    sets: string | string[];
    value: number;
    label?: string;
  }[];
}
```

JSON 优先使用数组表达交集，例如 `"sets": ["A", "B"]`。

`style.startAtZero` 仅用于上述支持它的图表的单图配置，控制数值轴是否从零开始；不属于 ThemeSpec 的视觉样式字段。
