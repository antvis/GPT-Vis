# 组合与分面

仅在目标 SDK 支持面板图时使用，1.6.0 尚不支持。旧版本改为每张单图独立容器。只输出严格 JSON 对象，不生成 `vis`、嵌套组合、布局坐标或函数。复用单图数据字段和标注规则。整组可设 `title`、`subtitle`、`theme`、`style`，子图可覆盖样式。容器允许自动换行、向下展开。

| 模式                                           | 支持的子图类型                                    |
| ---------------------------------------------- | ------------------------------------------------- |
| `concat.charts`，默认不共享刻度                | `bar`、`column`、`line`、`area`、`scatter`、`pie` |
| `concat.charts`，设置 `shareScales: ["value"]` | `bar`、`column`、`line`、`area`                   |
| `facet.chart`，固定为一种图表类型              | `bar`、`column`、`line`、`area`、`scatter`        |
| `facet`，设置 `includeOverall: true`           | 仅 `chart.type: "scatter"`                        |

## 不同数据或不同图形：concat

`charts` 是包含完整单图配置的非空数组，允许混排上表支持的图表。不确定单位可比时不共享；共享数值刻度时，类别或时间仍独立。饼图数据非负且总和为正。

```json
{
  "type": "concat",
  "charts": [
    {
      "type": "line",
      "title": "月订单数",
      "data": [
        { "time": "1月", "value": 20 },
        { "time": "2月", "value": 30 }
      ]
    },
    {
      "type": "pie",
      "title": "渠道占比",
      "data": [
        { "category": "门店", "value": 12 },
        { "category": "线上", "value": 38 }
      ]
    }
  ]
}
```

## 同一指标按维度对比：facet

`by` 是真实字段名，每行必须有非空字符串标签；不是路径或表达式。只在顶层给一份非空 `data`。模板 `chart` 不能带 `title` 或 `data`。按首次出现顺序分面，坐标域共享，不填零。`group` 是独立的系列字段，所有行都要有或都省略。

散点图每行提供完整的有限 `x`、`y` 数值对；`includeOverall: true` 在第一格绘制原始全样本，不自动汇总或拟合。其他类型不要输出 `includeOverall`。需要总体条形图、柱状图、折线图或面积图时，先按业务口径汇总（如合计、加权平均或重新计算比率），再用 `concat` 并置总体与明细。不要把统计汇总行混入分面明细。

```json
{
  "type": "facet",
  "by": "region",
  "chart": { "type": "line", "axisYTitle": "订单数" },
  "data": [
    { "region": "华东", "time": "1月", "value": 20 },
    { "region": "华东", "time": "2月", "value": 30 },
    { "region": "华南", "time": "1月", "value": 16 },
    { "region": "华南", "time": "2月", "value": 22 }
  ]
}
```
