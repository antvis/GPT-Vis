# 分布与关系

下列配置继承主 Skill 的通用字段，代码块只列出各图表的数据和特有参数。

## `scatter`

```ts
{
  type: 'scatter';
  data: { x: number; y: number; group?: string; size?: number }[];
  axisXTitle?: string;
  axisYTitle?: string;
}
```

`group` 用于区分点的类别系列。`size` 可填人数等有限正观测量，点面积按原值成比例，不要先转成半径。缺失、无效或所有有效值相等时使用普通散点大小；`style.mark.point.size` 仍是点的像素样式，不是数据量。

## `histogram`

```ts
{
  type: 'histogram';
  data: number[];
  binNumber?: number;
  bin?: { step: number; boundary?: number };
  binColor?: { thresholds: number[] };
  separateZero?: boolean;
  annotations?: { type: 'thresholdX'; threshold: number; label?: string }[];
  axisXTitle?: string;
  axisYTitle?: string;
}
```

传入原始连续样本，不要传入已经聚合的 `{区间, 频数}` 数据。用 `binNumber` 控制自动分箱，或用 `bin.step` 指定有限正箱宽，不同时设置。`bin.boundary` 是一条有限的对齐边界（默认 `0`），不是 X 轴起点；固定分箱左闭右开。跨批数据想要对齐时，保持相同的箱宽和边界。

用 `binColor.thresholds` 按**箱中心**着色，不是按观测分组，也不拆箱。传入有限且严格递增的分界值；中心等于分界值时用右侧颜色。N 个阈值至少需要 N+1 种颜色，按区间顺序使用 `style.palette` 或主题色。自动和固定分箱都可着色。不要用这种配色计算实际进入各业务区间的观测数量。

零值有独立业务含义时才启用 `separateZero: true`：精确零值（含 `-0`）仅在连续 X 轴的 `0` 处画一个独立频数标记，不占用分箱配色。缺失、非数字及非有限值不会补零或计入频数。

标注业务已经计算的均值、P50、P90 或 P99 时，每个有限数值用一条 `thresholdX`，并用 `label` 指明口径；不要传箱中心或用于重新计算的 `p`，也不要因为分开显示零值而从计算口径中自行去掉零值。

```json
{
  "type": "histogram",
  "data": [0, 0, 0, 12, 18, 24, 34, 46, 52, 66, 78, 90],
  "bin": { "step": 20 },
  "binColor": { "thresholds": [40, 80] },
  "separateZero": true,
  "annotations": [
    { "type": "thresholdX", "threshold": 35, "label": "均值" },
    { "type": "thresholdX", "threshold": 76.8, "label": "P90" }
  ]
}
```

## `heatmap`

```ts
{
  type: 'heatmap';
  data: { row: string; column: string; value: number | null; label?: string }[];
  label?: DataLabelConfig;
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
}
```

同一 `group` 表示一个对比对象。`align: true` 让各维度共享同一最大值，适合比较绝对量级。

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
