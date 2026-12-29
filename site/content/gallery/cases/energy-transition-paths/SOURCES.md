# 数据来源与口径

## 来源

- Our World in Data, **Energy dataset**, 2026-09-10 版本。
- 固定版本 CSV：https://catalog.ourworldindata.org/garden/energy/2026-09-10/owid_energy/owid_energy.csv
- 数据集说明与各原始来源：https://catalog.ourworldindata.org/energy/owid_energy/
- 下载文件 SHA-256：`9d8efc4a9b1cc2ffdfa7f7f6f1e171b2922e0be2d97c0edf2982e874357ed6de`。
- 引用建议：Energy Institute – Statistical Review of World Energy (2026) and other sources – with major processing by Our World in Data。

OWID 汇编了 Energy Institute、Ember、EIA 等来源。原始来源的许可仍然适用；本作品保留来源说明，不把整个数据快照标为单一开放许可证。

## 本地快照

`data.json` 仅保留中国、美国、德国 2000—2025 年的 78 条年度记录。每条记录代表一个国家的一年，电力数值单位为 TWh，占比单位为 %。

运行以下命令可重新下载固定版本、校验 SHA-256 并重建快照：

```bash
node site/content/gallery/cases/energy-transition-paths/prepare-data.mjs
```

也可在无法联网时显式提供已经校验的本地 CSV：

```bash
node site/content/gallery/cases/energy-transition-paths/prepare-data.mjs --local /path/to/owid_energy.csv
```

运行 `node site/content/gallery/cases/energy-transition-paths/verify-data.mjs` 可检查 78 条记录、年份覆盖、能源分项平衡、占比和关键端点。

## 指标

- 可再生能源：水电、风电、太阳能及包含生物能的其他可再生能源之和。
- 化石能源：煤、天然气和石油发电之和；核电单独展示，不计入可再生能源。
- 发电占比 = 对应能源发电量 / 该国当年总发电量 × 100；界面保留 OWID 原始占比字段。
- “占比变化”使用百分点（pp），不是百分比增长率。
- “增长来源”用结束年份减开始年份，展示水电、风电、太阳能和其他可再生能源的发电量变化。
- 数据只描述发电量结构，不直接代表装机容量、消费量或碳排放，也不据此推断单一政策因果。
