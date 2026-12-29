# 图形标注与分析标注

当前源码提供 **32 种分析标注**和 6 种基础标注。使用 npm/CDN 前确认所选版本包含需要的能力；不要假定安装 Skill 会升级 SDK，也不要编造最低支持版本。旧版未包含时，使用已支持的发布版本或包含实现的源码构建。

## 配置职责

在 JSON 图表配置中生成 `annotations` 数组；图表 Syntax 不支持该数组。公共类型入口为 `Annotation<T>`；`T` 是原始业务数据。各视图只接受适合自己的能力和数据目标。

- `type` 选择标注能力。
- `data` 描述作用的数据、位置或字段映射。使用原始字段，不传 G2/G6 内部 ID、坐标映射函数或绘制配置。
- `n`、`threshold`、`range`、`minProminence`、`minDistance` 等专有参数放外层。
- `label` 是完整文字；`style` 控制外观。省略 `label` 时使用该标注的默认行为，显式字符串显示指定文字，空字符串隐藏说明。本期不支持 `{rank}`、`{value}` 等模板变量。
- 默认视觉跟随主题；只在有明确表达要求时覆盖样式。不要给 point/highlight 添加 shape、halo 等未开放配置。
- 同一图表推荐只选择一种主分析强调，例如 topN、group 或 thresholdHighlight；可搭配 path、range、point、text 提供参照和说明。除固定区间高亮的覆盖规则外，不要依赖不同强调方式的覆盖顺序。

统计图中的选择器按所有给定字段等值匹配；对象数组选择并集，保留原始观测顺序，重复目标不重复计数。需要定位单个对象时提供足以唯一匹配的字段。选择目标不会替换图表数据。

类目散点用 `dumbbell` 标注自动配对，用 `sideColumns` 显示附列，参见[类目散点示例](distribution-relation.md#类目散点和哑铃图)。`sideColumns` 也支持子弹图、条形图和柱状图。

```json
{
  "type": "column",
  "data": [
    { "category": "A", "value": 30 },
    { "category": "B", "value": 50 },
    { "category": "C", "value": 20 }
  ],
  "annotations": [
    { "type": "topN", "n": 2 },
    { "type": "path", "data": { "value": 40 }, "label": "参考值" }
  ]
}
```

## 基础标注

单轴区间优先用 `rangeX` 或 `rangeY`。同时限定两个轴的矩形用固定 `range`，如 `{"type":"range","data":{"x":[1,5],"y":[2,4]},"highlight":true}`。这三种固定区间的 `highlight` 自 GPT-Vis `1.6.2` 起支持。动态区间带不支持 `highlight`。

| type      | data                                   | 专有配置与限制                                                                                           |
| --------- | -------------------------------------- | -------------------------------------------------------------------------------------------------------- |
| path      | 单个轴值对象，或按顺序排列的锚点数组   | 单轴值绘制贯穿线；数组绘制路径；关系图只接受锚点数组                                                     |
| range     | 原始轴字段到两个边界值的映射           | 省略的轴覆盖绘图区；统计图支持，关系图不支持                                                             |
| connector | 恰好两个锚点的数组                     | shape：line、curve、dimension、bracket；orientation：horizontal、vertical，仅 dimension/bracket 使用     |
| point     | 一个位置或多个位置的数组               | 数组绘制多个独立标记；pulse 默认动画，false 保持静态；直角坐标图可用 dropTo: ["x", "y"] 向指定轴画短虚线 |
| text      | 一个位置                               | label 必填，是文字正文                                                                                   |
| highlight | 原始数据选择器、表格行列目标或摘要文本 | 强调已有内容；多个标注共同选择并集并统一弱化其他内容                                                     |

path、range、connector、point、text 当前接入 line、area、column、bar、scatter；关系图 network-graph 接入除 range 外的基础标注。直方图的 `path` 自 GPT-Vis `1.6.1` 起支持，用 `value` 表示连续样本值、`count` 表示频数；单轴值画贯穿线，至少两个完整坐标画路径。pie 当前仅支持 highlight 和下表列出的分析能力。表格和摘要仅使用自身支持的强调及分析能力。

heatmap 支持用 highlight 的 `data.row`、`data.column` 选择单元格，默认仅画描边，不改变色标或其他单元格的透明度。

热力图标注和 `point.dropTo` 自 GPT-Vis `1.6.0` 起支持。

```json
[
  { "type": "path", "data": { "value": 40 }, "label": "参考值" },
  { "type": "range", "data": { "time": ["2026-01-01", "2026-01-07"] } },
  { "type": "point", "data": { "time": "2026-01-03", "value": 50 }, "pulse": false },
  {
    "type": "connector",
    "data": [{ "time": "2026-01-01" }, { "time": "2026-01-03" }],
    "label": "上升"
  }
]
```

折线的 `highlight` 按观测条件选择时只强调点，即使选中同一系列的所有点；要强调整条线，用 `group` 或只包含系列字段的 `highlight` 选择器。点和系列可以同时强调，样式互不覆盖。

选择器匹配零行或多行、或坐标无法映射时，`text`、`point` 跳过对应标记；`path` 或 `connector` 缺少必需锚点时跳过整条连接。统计图和网络图的 `highlight` 保留所有匹配目标，忽略失配项；若全部失配，不会淡化原图。

`range` 的固定 `data` 同时指定两个轴字段时绘制矩形。折线图的动态区间带自 GPT-Vis `1.6.0` 起支持：使用 `type: "range"` 和二维 `range` 数组；此时 `data` 可选，只筛选源数据行。区间段至少需要两个不同的 X 位置，否则不画，也不扩大 Y 轴；`label` 为整条带显示一次。需要标记观测点时，改用 `rangeInside` 或 `rangeOutside`。

## 选择与强调（19 种分析标注）

| type                       | 专有参数                                      | 支持的图表                                                    |
| -------------------------- | --------------------------------------------- | ------------------------------------------------------------- |
| maxX / minX                | 无                                            | line、area、column、bar、scatter；x 必须是数值或 ISO 日期     |
| maxY / minY                | 无                                            | line、area、column、bar、scatter                              |
| first / last               | 无                                            | line、area、column、bar、scatter、heatmap；输入必须有业务顺序 |
| peak / valley              | minProminence、minDistance                    | line、area                                                    |
| topN / bottomN             | n 必填                                        | line、area、column、bar、scatter、pie、heatmap、table         |
| thresholdHighlight         | threshold 必填，direction、inclusive 可选     | line、area、column、bar、scatter、heatmap、table              |
| rangeInside / rangeOutside | range 必填；line 也接受动态区间               | line、area、column、bar、scatter、heatmap、table              |
| outlier                    | factor 可选，默认 1.5                         | line、area、column、bar、scatter、heatmap、table              |
| group                      | 无；data 必填                                 | line、area、column、bar、scatter                              |
| contribution               | 无；data 必填                                 | line、area、column、bar、scatter、pie、heatmap、table         |
| pareto                     | threshold 必填                                | column（单系列、不分组）                                      |
| dumbbell                   | 同一类目恰有两条记录且 group 不同             | scatter（Y 为类目）                                           |
| sideColumns                | columns 数组，每项含 field，可选 title、align | bar、column、bullet、scatter（Y 为类目）                      |

highlight 另支持 summary。尚未接入的图表类型不能因为底层同样使用 G2/G6 就视为已支持。

### 极值、首尾与排名

- 折线、面积和散点的逐点分析默认给选中观测加脉冲光晕，和原图是否已绘点无关。整系列强调和连续阈值区域不逐点加光晕。
- maxX/minX、maxY/minY 选择并列极值的所有观测。X/Y 表示数据映射的逻辑轴，不是图表转置后的屏幕方向。
- first/last 按原始业务顺序选首尾，不按坐标或选择器数组重排。自 GPT-Vis `1.6.0` 起，last 省略 data 时跳过空值和非有限数值，标出每个可见系列的最后一个有效观测；没有系列字段时只标一个点。指定 data 时仍按输入顺序取最后一条匹配记录。热力图始终取最后一个有效的匹配格，不逐行或逐列选择。
- topN/bottomN 在候选数据中按图表已有数值映射排名：散点为 y，其他已接入统计图为 value。不要额外传 data.field 覆盖统计图映射。
- 热力图通过 `row` / `column` 限定候选格，按 `value` 计算，跳过缺失格。命中格默认使用主题文字色描边，不淡化其他格。`first`、`last`、`topN`、`bottomN` 的说明放在格内左上角（如 `First`、`Last`、`Top 1`），不替代居中数值；放不下时只保留描边。
- n 是正整数，最多选择 n 项；同值保持输入顺序。当前多系列整体排名，不自动逐系列排名。
- 每项默认展示 Top 1、Top 2 或 Bottom 1 等名次；自定义 label 对每项完整覆盖。饼图排名文字位于扇区内部。

```json
{ "type": "topN", "n": 3, "data": { "group": "North" } }
```

### 自动峰谷

- 仅适用于 line/area 的有序序列，按各系列原始数值检测局部峰谷；不对散点、无序分类或堆叠后的累计轮廓做峰谷识别。
- minProminence 是最小显著度，使用原始数值单位，默认 0，必须是非负有限数值；显著度基于周围基线，而不是只看相邻差值。
- minDistance 是同一系列两个结果之间的最小观测位置间距，默认 1，必须是正整数；不是像素、天数或横轴数值距离。距离冲突时保留更高的峰或更深的谷，同值保留原顺序。
- 连续相等的平台取中间位置，偶数长度取靠前的中间位置。缺失和非有限值断开序列，端点不作为峰谷。
- 先在完整系列中识别，再用 data 筛选结果；不能先删除中间观测再把原本不相邻的点连起来检测。

```json
{ "type": "peak", "minProminence": 10, "minDistance": 3 }
```

### 阈值与区间

- threshold 是有限数值，direction 默认 above，也可为 below；inclusive 默认 false，表示严格大于或小于阈值。
- thresholdHighlight 在笛卡尔统计图中组合阈值参考线和强调效果。折线改变越界线段颜色；面积、柱条改变越界部分填充；散点强调符合条件的对象。表格和热力图只强调目标，不绘制参考线。
- thresholdHighlight 的 style 支持 fill、stroke、lineWidth、labelFill、labelFontSize，不提供 fillOpacity、dimOpacity；强调保留图表主题的填充效果，不额外配置透明度。
- 折线和面积的阈值 data 只能选择完整系列，不能选择一个系列的零散观测来改变整条路径。
- 固定 range 是两个有序有限数值 `[下界, 上界]`。rangeInside 包含端点，rangeOutside 只选择严格在区间外的观测；不增加另一套 inside/outside 配置。
- rangeInside / rangeOutside 在笛卡尔统计图中绘制区间背景，并强调符合条件的观测；表格和热力图只强调对应行或单元格，不绘制区间背景。
- 折线的固定区间自动显示上下界参考线；上下界与实际观测一起决定 Y 轴范围。`label: ''` 隐藏标注文字，不隐藏参考线。
- 折线的动态区间（自 GPT-Vis `1.6.0` 起支持）也用 `range`，格式为 `[[原始横轴值, 下界, 上界], ...]`。生成配置时保留图表 `data` 中的实测行，把分析结果按三元组写进标注。三元组第一项原样取自折线的 `time`，不是行号，也不转换值的类型。同一标注中不能重复配置横轴值；未匹配源行的边界不生效。不同系列在同一位置有不同边界时，分别配置标注，用 `data: { group: ... }` 选择系列。
- 只有可绘制的区间段参与 Y 轴定标；孤立的观测有有效边界仍可判定内外。缺失或无效的上下界使区间带断开，该行不参与判定。
- 折线的 rangeInside / rangeOutside 标记符合条件的观测，并沿用点强调规则淡化未选中的普通点。`style.dimOpacity` 只控制这些普通点，不改变源折线的颜色、线宽或透明度。
- 统计图使用已有数值映射，表格通过 data.field 指定比较字段。

```json
[
  { "type": "thresholdHighlight", "threshold": 80, "direction": "below", "inclusive": true },
  { "type": "rangeOutside", "range": [20, 80] }
]
```

动态区间请使用 JSON 配置，实测与参考边界分开传：

```json
{
  "type": "line",
  "data": [
    { "time": "Mon", "value": 811 },
    { "time": "Tue", "value": 940 }
  ],
  "annotations": [
    {
      "type": "rangeOutside",
      "range": [
        ["Mon", 876, 1068],
        ["Tue", 890, 1090]
      ]
    }
  ]
}
```

### 自动异常值检测

- outlier 使用 IQR（四分位距）法：`IQR = Q3 - Q1`，严格小于 `Q1 - factor × IQR` 或大于 `Q3 + factor × IQR` 的观测被标记。分位数采用 R-7 线性插值，与 G2 箱线图一致。
- factor 默认 1.5，必须为正有限数值；越大越严格。本期仅提供这一种算法，不增加 method 选项。
- data 限定参与计算的候选数据；省略时分析全部输入。统计图按原始数值、逐系列独立检测，表格用 data.field 指定计算字段，data.row 可限定候选行。
- 每组少于 4 个有限数值时不标记；缺失、NaN 和 Infinity 不参与计算。IQR 为零时边界收缩到 Q1/Q3，严格在边界之外的值仍会标记，全等数据不会标记。
- 散点只检测 y 值异常，不进行二维空间离群检测；时序数据不进行趋势、季节性或上下文异常识别。
- 每个结果分别生成说明；label 覆盖完整文字，空字符串隐藏。业务已判定的异常观测直接使用 highlight。

```json
{ "type": "outlier", "factor": 1.5 }
```

### 系列强调与显式目标

- group 仅接受 `data: { "group": "本期" }` 或多个系列目标组成的数组，强调完整系列；不接受 time、category 等观测条件，也不执行聚类。
- 省略 label 时逐个显示系列名称和色块；自定义 label 时显示一条共用说明，label: "" 隐藏说明。
- 折线、面积、散点必须已有系列映射；柱、条还必须设置 group: true 或 stack: true。说明使用对应系列色块加文字，优先放在绘图区右上方并参与避让；没有引线，不指向具体观测。所选系列全部隐藏或没有有效位置时不显示说明。
- 饼图、表格的多项选择，以及网络图已选节点、边或路径，都使用 highlight；额外连接说明使用 connector。不自动寻路或补齐节点、边。

```json
{ "type": "group", "data": [{ "group": "本期" }, { "group": "预算" }], "label": "重点系列" }
```

### 自动贡献占比

`contribution = 所选观测的数值之和 / 当前图表全部输入观测的数值之和`。

- data 选择贡献项；多个目标去重后合计为一个占比，筛选目标不缩小分母范围。仅指定系列时不逐点加光晕，指定具体观测时在适用图型上逐点强调。
- 统计图复用已有数值映射，表格明确指定计算字段；只对非负、可加总的数值使用此分析。
- 总和为 0 时不生成占比标注。不要传 total/share，也不需要预先计算百分比。
- 默认文字包含计算后的百分比；自定义 label 覆盖完整说明。饼图单个贡献项优先复用可见的原生百分比，避免重复；原生文字不可见时保留标注说明。
- 贡献说明使用汇总括线，合计比例只展示一次。柱、折线、面积、散点使用上方括线，条图和表格使用右侧括线，从第一个可见选中项括到最后一个，不逐项连接。带坐标轴的统计图（热力图除外）未选中项默认使用原透明度的 16%，style.dimOpacity 可覆盖；多个强调标注保留所选目标并集的原透明度，说明共同避让。
- 热力图贡献以所有有效格子的合计为分母，描边强调所选格、显示一条合计说明，不绘制括线或淡化其他格。
- 饼图贡献使用外侧弧形括线，连续选中扇区合并，不连续选中扇区分段括起、共用说明，不包含未选中扇区。highlight 保留原色和原边框，不额外增加默认描边；显式 style.stroke、style.lineWidth 仍生效。数据标签文字描边独立保留。

```json
{ "type": "contribution", "data": [{ "category": "A" }, { "category": "B" }] }
```

### 帕累托

`pareto` 自 GPT-Vis `1.6.0` 起支持。

- 在 `column.annotations` 中添加一项 `pareto`，不要加透明柱或用 `path` 模拟累计线。该标注生成累计线、共轴定标、水平门槛虚线、首个达标点、排名轴投影和柱强调。
- `column.data[].value` 是相对于**完整总体**的 `[0, 1]` 占比，类目唯一，按排名传入。GPT-Vis 按展示顺序累加，不排序、不归一化。AVA 返回 0–100 百分数时除以 100，保留原精度。非零占比须合计为 `1`，不能截取；类目过多时可将剩余占比合并为「其他」。
- 阈值为 `[0, 1]`，包含等于阈值的观测。空数据或全零数据没有达标标注。总量为零时传零，不传 `NaN`。有正值时阈值 `0` 取第一个显示点，阈值 `1` 取首个达到 100% 的点。
- 单项占比（柱）和累计占比（线）各有图例入口，可独立显隐；达标点和投影跟随累计线，水平门槛线保持显示。`label` 只控制达标点文字。

```json
{
  "type": "column",
  "data": [
    { "category": "1", "value": 0.6 },
    { "category": "2", "value": 0.28 },
    { "category": "3", "value": 0.12 }
  ],
  "annotations": [{ "type": "pareto", "threshold": 0.8 }]
}
```

## 统计参考与空间分析（13 种分析标注）

| type       | 最简配置                                    | 支持图表                                    |
| ---------- | ------------------------------------------- | ------------------------------------------- |
| mean       | `{"type":"mean"}`                           | line、area、column、bar、scatter            |
| median     | `{"type":"median"}`                         | line、area、column、bar、scatter            |
| quantile   | `{"type":"quantile","p":0.9}`               | line、area、column、bar、scatter            |
| thresholdX | `{"type":"thresholdX","threshold":3}`       | line、area、column、bar、scatter、histogram |
| thresholdY | `{"type":"thresholdY","threshold":40}`      | line、area、column、bar、scatter            |
| target     | `{"type":"target","target":60}`             | line、area、column、bar、scatter            |
| event      | `{"type":"event","data":{"time":3}}`        | line、area、column、bar                     |
| rangeX     | `{"type":"rangeX","range":[2,4]}`           | line、area、column、bar、scatter            |
| rangeY     | `{"type":"rangeY","range":[20,60]}`         | line、area、column、bar、scatter            |
| quadrant   | `{"type":"quadrant","data":{"x":3,"y":40}}` | scatter                                     |
| centroid   | `{"type":"centroid"}`                       | scatter                                     |
| trendLine  | `{"type":"trendLine"}`                      | 数值 scatter                                |
| crossing   | `{"type":"crossing","threshold":40}`        | line、area                                  |

### 散点拟合线

`trendLine`（自 GPT-Vis `1.6.2` 起支持）仅支持 `method: "linear"`（默认）。每个面板对当前可见行做带截距的普通最小二乘拟合，只覆盖可见点的 X 范围。`group` 不拆分拟合，点大小不影响权重。Y 恒定时绘制水平线。比较分层和总体时，在 `facet.chart.annotations` 中配置一次，并设置 `includeOverall: true`。

单图中，图例切换分组显隐时，按可见行自动调整坐标轴范围并重新拟合。可见点的 X 取值不足两种时，隐藏线和标签，散点恢复原有透明度。分面共享坐标轴范围，图例不提供过滤交互。

拟合线默认不显示标签。要添加文字，可用 `{ "type": "trendLine", "label": "线性拟合" }`。

绘制拟合线时，散点默认淡化，无需另设透明度。要保留原有点样式，可设 `style.mark.point.opacity: 1`。

全量拟合须传入完整配对数据。不能从相关系数和样本量还原直线，也不能用显示抽样冒充全量。若上游已提供全量拟合端点，可用 `path.data` 直接连接。

### 统计参考、阈值线、目标与事件

`mean`、`median`、`quantile` 和固定 `target` 的 `axis` 默认是 `"y"`。类目散点只有 `"x"` 是数值轴，省略时使用 `"x"`；显式指定 `"y"` 或传入目标路径时不绘制。

`mean/median/quantile` 计算 `axis` 上的有限数值；`data` 可限定候选数据。空集不绘制。quantile 必须提供 [0, 1] 内的 `p`，使用 R-7 插值。轴向参考线默认虚线并跟随主题文字色，显式 `style.stroke` 优先。

`target` 可以提供有限的固定 `target` 值，或至少两个完整位置组成的 `data` 变化基准路径，两者不能同时提供。

`event` 默认 `axis: "x"`。折线图和面积图只给事件轴位置时，画线并标出可见曲线或面积数据边界的交点；柱状图和条形图只画线。观测之间显示的是曲线读数；重合成一段时只标两端，不显示单值。落在两个类别之间的交点也不显示标签。给完整坐标时，画线并只标出该坐标，不吸附到曲线；用唯一观测选择器时，画线并只标出匹配的可见观测。同一事件线也有指定点时，不自动标交点。指定点和自动交点默认使用相同的脉冲光晕；指定点不淡化其他点。`event` 不检测变化点。

事件的点标记自 GPT-Vis `1.6.0` 起支持。只想画线时用 `path` 并传入单个轴值，只想标点时用 `point`。`1.5.0` 的完整坐标和观测选择器只画线；迁移时可用 `path` 保持原效果，按需保留 `label` 和 `style.lineDash`。

thresholdX 接受数值、时间或分类位置，thresholdY 接受有限数值。`thresholdY.span` 自 GPT-Vis `1.6.0` 起支持，用 `[from, to]` 指定 X 轴起止位置。两者只绘制参考线，越界部分变色用 thresholdHighlight。

直方图自 GPT-Vis `1.6.1` 起支持 `thresholdX` 和 `path`。`thresholdX` 的阈值必须是有限数值，用它标出与上游分析口径一致的均值或分位数；参考线不参与分箱，也不改变 X 轴范围。

`event` 用来定位观测的选择器若匹配不到或匹配多行，会被跳过；只提供事件轴字段时不要求唯一匹配观测。

rangeX/rangeY 默认只绘制逻辑轴区间背景，另一轴覆盖绘图区；边界须同类型，数值有限且有序，字符串对应分类或时间。rangeInside/rangeOutside 则按数值选中观测并绘制参考背景。

要给区间内的图形变色，用 `{"type":"rangeX","range":[2,5],"highlight":true}` 或 `{"type":"rangeY","range":[30,60],"highlight":true}`。与固定 `range` 一样，包含端点，改变曲线和点、柱条相交部分或中心命中的散点颜色，面积填充不变。用 `style.fill` 指定颜色，`style.fillOpacity: 0` 仅隐藏背景。重叠时后声明的高亮区间优先于之前的区间和 `thresholdHighlight`。不要为此生成渐变百分比。

### 象限与中心

`quadrant` 的 `data` 必须包含两个数值轴的分界值。`labels` 分别覆盖 `topRight`、`topLeft`、`bottomLeft`、`bottomRight`，单个名称设为 `""` 隐藏该名称。`label` 控制两条分界线说明，`label: ""` 隐藏全部文字。

`quadrant.highlight` 自 GPT-Vis `1.6.0` 起支持，可取上述四个区域名之一，例如 `highlight: "topRight"` 只填充右上区域。两条分界线和各区域标签仍保留；省略 `highlight` 时填充所有四个区域。这个参数不选择散点，按观测强调点应另用 `type: "highlight"`。

`centroid` 对有效数值坐标对计算普通中心。`weight` 指定原始数据中的权重字段，权重须有限、非负且总和大于零。中心是计算位置，默认用带脉冲光晕的十字标记；`pulse: false` 保留静态光晕。

```json
[
  {
    "type": "quadrant",
    "data": {
      "x": 3,
      "y": 40
    },
    "highlight": "topRight",
    "labels": {
      "topRight": "High return",
      "bottomLeft": "Low return"
    }
  },
  {
    "type": "centroid",
    "weight": "weight"
  }
]
```

### 自动求交与阈值穿越

阈值穿越提供有限的 `threshold`，可用 `data` 选择一个系列。双系列求交省略 `threshold`，在 `data.series` 提供恰好两个不重叠的系列选择器。方向以第一个系列相对于第二个系列判断：`"up"`、`"down"` 或默认的 `"both"`。

只支持未堆叠的折线／面积。原生曲线形状支持 `line`／`linear`、`smooth`、`hv`、`vh`、`hvh`，其他形状会被拒绝。每个系列的 X 必须唯一，数值 X 须单调。数值系列只在共同定义域内求交，不外推；分类 X 使用穿越后的实际观测，不伪造中间分类。缺失值断开路径；接触后返回原侧不记为穿越，等值平台换侧时取首个等值位置。

三角形保留绿色／红色的固定方向语义，并针对深色背景调整。光晕默认播放脉冲动画；`pulse: false` 保留静态光晕。交点默认不显示坐标或点标签；可传 `label` 添加说明。阈值参考线默认仍显示调用方提供的阈值。面积图不会在原有面积上叠加另一层方向色填充。

```json
[
  {
    "type": "crossing",
    "threshold": 40,
    "direction": "down"
  },
  {
    "type": "crossing",
    "data": {
      "series": [
        {
          "group": "Actual"
        },
        {
          "group": "Budget"
        }
      ]
    }
  }
]
```

## 表格与摘要的数据目标

表格 highlight 用 row 选择原始行，column 指定强调列；可仅给 column 强调整列。多个目标使用数组。outlier 属于计算标注，使用下述 field/row/column 映射。

表格计算标注通过 data.field 指定计算字段，data.row 可限制候选行，data.column 可指定强调列；省略 column 强调整行。contribution 必须提供 row 选择贡献项，分母仍为全部输入行的对应字段之和。field 和 column 分别是计算来源与强调位置，不可混淆。

```json
[
  { "type": "highlight", "data": { "row": { "product": "Pro" }, "column": "revenue" } },
  { "type": "topN", "n": 3, "data": { "field": "revenue", "column": "revenue" } },
  { "type": "outlier", "data": { "field": "revenue", "column": "revenue" } },
  { "type": "contribution", "data": { "field": "revenue", "row": { "product": "Pro" } } }
]
```

摘要 highlight 用 data.text 精确选择可见文字，可跨 T8 行内片段；目标文字必须非空且能唯一匹配。

```json
{
  "type": "summary",
  "text": "收入达到 [240](metric_value)。",
  "annotations": [{ "type": "highlight", "data": { "text": "240" }, "label": "收入" }]
}
```

## 样式字段

- 有说明标签的标注支持 `style.labelFill`、`style.labelFontSize`。`dumbbell` 仅支持线条样式；`sideColumns` 不接受 `style`。两者都不接受 `label`。
- 自 GPT-Vis `1.6.2` 起，`sideColumns` 右侧附列可设 `align: 'left' | 'center' | 'right'`。`title: ''` 隐藏表头。附列收起后也不会出现在提示框中，重要信息请另附明细。
- path、connector 及其统计参考派生支持 `stroke`、`lineWidth`、`lineDash`。
- range、rangeX/rangeY、quadrant 另支持 `fill`、`fillOpacity`；象限填充用于区域，线样式用于分界线。
- point、centroid、crossing 支持 `fill`、`stroke`、`lineWidth`、`size`。
- highlight 及选择类分析强调支持 `fill`、`fillOpacity`、`stroke`、`lineWidth`、`dimOpacity`；thresholdHighlight 不提供透明度选项。
- 默认不硬编码外观；只有 crossing 的向上／向下箭头保留绿／红方向语义。
