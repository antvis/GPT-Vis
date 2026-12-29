# 泽西市与霍博肯共享单车：工作日与周末的出行高峰有什么不同？

用 Citi Bike Jersey City 2026 年 9–11 月的公开行程数据，对比工作日与周末的逐小时出行节律。**样本范围说明：JC 月度行程文件同时包含泽西市与霍博肯（Hoboken）起点，本文标题、图表与结论均按“泽西市与霍博肯”口径表述，未按单一泽西市站点筛选。**

- 作品形式：Candy Soda 叙事报告（3 张图 + 指标卡 + 章节导读 + 图旁注释）
- 作者：GWC246890（https://github.com/GWC246890）
- 数据窗口：2026-09-01 ~ 2026-11-30（本地时间，直接取 `started_at` 的年月日与小时）
- 样本口径：`JC-2026xx-citibike-tripdata` 月度文件中的全部行程（含 Hoboken 起点）；峰值仅描述行程量的小时分布，不推断通勤或其他出行目的。

## 数据来源与许可

- 来源：Citi Bike Trip Data（S3 公开桶）<https://s3.amazonaws.com/tripdata/>
- 使用文件（2026 年 9/10/11 月 Jersey City 月度行程文件，含 Hoboken 起点）：
  - `JC-202609-citibike-tripdata.csv.zip`
  - `JC-202610-citibike-tripdata.zip`
  - `JC-202611-citibike-tripdata.zip`
- 许可：**NYCBS Data Use Policy** / Data Sharing Policy <https://www.citibikenyc.com/data-sharing-policy>。数据由 Lyft Bikes and Scooters, LLC 依该协议提供，可用于分析、报告等用途；本作品仅使用聚合后的计数，不重新分发原始行程数据，也不代表 Citi Bike / Lyft 的认可或背书。

下载原始 zip（**不提交入库**，仅用于本地重算）：

```bash
curl -fL -o JC-202609-citibike-tripdata.csv.zip https://s3.amazonaws.com/tripdata/JC-202609-citibike-tripdata.csv.zip
curl -fL -o JC-202610-citibike-tripdata.zip https://s3.amazonaws.com/tripdata/JC-202610-citibike-tripdata.zip
curl -fL -o JC-202611-citibike-tripdata.zip https://s3.amazonaws.com/tripdata/JC-202611-citibike-tripdata.zip
```

## 重新生成 `data.ts`

仅依赖 Python 标准库（在仓库根目录执行）：

```bash
python site/content/gallery/cases/jersey-city-bike-peaks/prepare_data.py --zips <下载 zip 所在目录> --out site/content/gallery/cases/jersey-city-bike-peaks/data.ts
```

## 统计口径

- 按 `started_at` 所在日期与小时聚合行程数；数据中的时间为当地时刻，不做时区换算。
- 样本为 JC 月度文件全部行程，包含泽西市与霍博肯（Hoboken）起点。
- 日期分类：周一至周五为工作日，周六、周日为周末。
- 剔除窗口内 4 个美国联邦节假日（整天剔除，不计入工作日或周末）：
  - 2026-09-07 Labor Day
  - 2026-10-12 Columbus Day
  - 2026-11-11 Veterans Day
  - 2026-11-26 Thanksgiving Day
- 清洗结果：扫描 302,750 行，无效 0 行，窗口外 11 行，节假日 10,511 行；得到 87 个有效日（61 个工作日 + 26 个周末日，无缺失日），有效行程 292,228 次（工作日 218,929，周末 73,299）。
- 逐小时均值：该类型全部有效日在该小时的行程数 ÷ 该类型有效日数（工作日 / 61，周末 / 26）。
- 时段均值：时段内各小时均值再取算术平均（早高峰 7–9 时、午间 11–14 时、晚高峰 17–19 时、夜间 20–23 时，均含首尾小时）。
- 周内日均：该星期几的总行程数 ÷ 该星期几的有效日数。
- 峰值：工作日早峰取 5–11 时内最大值，晚峰取 16–21 时内最大值；周末峰值取全天 0–23 时最大值。峰值仅描述行程分布，不推断通勤或其他出行目的。

## 图表与要点

1. **逐小时折线（工作日 vs 周末）**：工作日 08:00（298.3 次/小时）与 17:00（413.4 次/小时）双峰，晚峰比早峰高 38.6%；周末 12:00 达到单峰 209.1 次/小时，比工作日早峰晚 4 小时。
2. **四个时段分组柱状（工作日 vs 周末）**：差距最大的是晚高峰 17–19 时（339.6 对 172.6 次/小时）；午间 11–14 时是周末唯一反超的时段（202.2 对 147.7 次/小时，高 36.9%）。
3. **周一至周日日均柱状（高亮周末）**：剔除 11/26 感恩节后，最高日由周三变为周四（3839.1 次；周三 3755.9 次）；周六 3306.1 次接近工作日日均（3589.0 次）的 92.1%，周日最低（2332.3 次），比周六低 29.5%。
4. 日均对比：工作日 3589.0 次/日，周末 2819.2 次/日，周末日均比工作日低 21.4%。

## 文件说明

- `index.tsx`：作品主体（server component，字面量 `metadata`）。
- `report.module.css`：作品局部样式。
- `theme.ts`：Candy Soda 调色板与图表主题（工作日蓝、周末橙）。
- `data.ts`：由 `prepare_data.py` 生成的聚合数据（勿手改）。
- `prepare_data.py`：数据聚合脚本。
- `preview.webp`：Gallery 缩略图。
