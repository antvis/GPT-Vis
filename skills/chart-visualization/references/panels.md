# 组合与分面

仅在目标 SDK 支持面板图时使用，1.6.0 尚不支持。旧版本改为每张单图独立容器。只输出严格 JSON 对象，不生成 `vis`、嵌套组合、布局坐标或函数。复用单图数据字段和标注规则。整组可设 `title`、`subtitle`、`theme`、`style`，子图可覆盖样式。容器允许自动换行、向下展开。

## 不同数据或不同图形：concat

`charts` 是非空数组，每项为完整的 `bar`、`column`、`line`、`area`、`scatter` 或 `pie`。默认各自定标。不确定单位可比时不共享；只有前四种图可使用 `shareScales: ["value"]`，类别或时间仍独立。饼图数据非负且总和为正。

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

`by` 是真实字段名，每行必须有非空字符串标签；不是路径或表达式。只在顶层给一份非空 `data`。模板 `chart` 不能带 `title` 或 `data`，支持上述除 `pie` 外的五种图。按首次出现顺序分面，坐标域共享，不填零。`group` 是独立的系列字段，所有行都要有或都省略。仅 `scatter` 支持 `includeOverall: true`，将全样本放在第一格，不做自动汇总、拟合。每行提供完整有限数值对；不要将统计汇总行混入明细。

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
