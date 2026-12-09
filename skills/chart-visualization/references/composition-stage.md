# 占比与阶段

下列配置继承主 Skill 的通用字段，代码块只列出各图表的数据和特有参数。

## `pie`

```ts
{
  type: 'pie';
  data: { category: string; value: number }[];
  innerRadius?: number;
  label?: DataLabelConfig;
}
```

`value` 使用数值权重，不使用带 `%` 的字符串。设置 `innerRadius` 可生成环图，例如 `0.6`。

## `funnel`

```ts
{
  type: 'funnel';
  data: { category: string; value: number }[];
  conversionRateLabel?: string;
  label?: DataLabelConfig;
}
```

数据顺序就是流程顺序，通常应从上一步到下一步排列。`label` 只控制各阶段的主标签，不影响转化率标注。

## `waterfall`

```ts
{
  type: 'waterfall';
  data: {
    category: string;
    value?: number;
    isIntermediateTotal?: boolean;
    isTotal?: boolean;
  }[];
  axisXTitle?: string;
  axisYTitle?: string;
  label?: DataLabelConfig;
}
```

普通增减项通过正负 `value` 表示；汇总项设置 `isIntermediateTotal` 或 `isTotal`。瀑布图色板顺序为 `[正值色, 负值色, 汇总色]`。默认只给正向变化加 `+`；显式设置 `label.format` 后，所有项都遵循该格式的符号规则。

## `liquid`

```ts
{
  type: 'liquid';
  percent: number;
  shape?: 'rect' | 'circle' | 'pin' | 'triangle';
  label?: DataLabelConfig;
}
```

`percent` 必须在 `0` 到 `1` 之间。
