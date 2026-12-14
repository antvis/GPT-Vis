# Steam 独立游戏价格与口碑

这件 Gallery 作品比较独立游戏的快照价格、累计评测热度和高口碑覆盖，并下钻 EA 标记与六类游戏标签。使用 GPT-Vis 的柱状图、分组柱状图和气泡散点图，提供评测门槛、发行时间、价格口径和 EA 指标切换。

页面开头分别回答高口碑作品的数量和达标率集中在哪个付费价格带。默认样本中，$0–5 档达标数量最多，为 340 款；在至少 30 款的付费档中，$30+ 达标率最高，为 6/48，即 12.5%。价格章节可切换数量与达标率，标题和主图高亮共用同一份比较结果。$10–20 相对低价档的约 2.2 倍比较作为补充发现。

同在 $10–20 档，EA 组平均好评率低 7.1 个百分点，两组万评率分别为 6.5% 与 6.3%；六个标签中像素画面的高分率最高，约 38.0%。这些数值随筛选条件更新。EA 好评率差值从各组未舍入的均值计算。

`prepare_data.py` 为每个筛选组合生成价格、EA、标签三个章节的案例。优先选择 Terraria、Dead Cells、Phasmophobia、Stardew Valley、Hades 等熟悉的作品，再从所选分组中按评测数补齐。游戏简介依据对应的 Steam 商店页面。案例的价格、好评率、累计评测数取自固定快照，与筛选条件一起更新。

作品署名为 [Chelics](https://github.com/Chelics)，与 Gallery 的 `author` 字段一致。

本地预览路径为 `/zh/gallery/steam-indie-pricing`。

## 数据来源与授权

- 原始来源：[FronkonGames / Steam Games Dataset](https://huggingface.co/datasets/FronkonGames/steam-games-dataset)，由作者使用 Steam 与 SteamSpy API 收集。
- [Kaggle 同名数据集主页](https://www.kaggle.com/datasets/fronkongames/steam-games-dataset)供参考；本作品使用 Hugging Face 的固定修订。
- 固定 Parquet 修订为 `3eed06317b32302c0a37137fd2d46d28fefd728b`，获取日期为 2026-12-13。具体源记录数、字段更新时间范围和本地快照 SHA-256 由 `data.json` 保存。
- 数据集在 Hugging Face 元数据中标注 MIT 许可证。本目录保留来源归属；游戏名称等内容的权利归各自权利人所有。
- `snapshot.json.gz` 仅保存 Indie 标签且有有效评测记录的作品，以及复算需要的字段，不包含图片、商店介绍或用户评测正文。

## 分析定义

`Tags` 完整包含 `Indie`，正负评测数为有效非负整数，且两者之和大于 0，才纳入研究样本。独立游戏按数据源的 Indie 标签识别。

源数据包含部分非游戏软件。聚合时排除 Genres 包含 Accounting、Animation & Modeling、Audio Production、Design & Illustration、Education、Game Development、Photo Editing、Software Training、Utilities、Video Production、Web Publishing 的记录。固定快照中 48,472 条有评测的 Indie 标签记录排除 233 条后，研究样本为 48,239 款。游戏与软件的区分采用数据源的 Genres 分类。压缩快照保留这些记录的分类，方便离线复算排除过程。

价格分档为字段价格等于 0、大于 0 且低于 5 美元、5 至低于 10、10 至低于 20、20 至低于 30、30 及以上。Price 为采集时售价，可能包含折扣。Initial price 为采集时折前价格。零价格项只表示所选字段等于 0；缺失值单独排除。付费档的全档数量比较使用正价格记录，达标率最高值比较再要求档内至少 30 款。

折前价格使用另一子样本。默认其他条件下，快照售价视图纳入 17,412 款，折前价格视图为 1,344 款，覆盖率约 7.7%，另有 16,068 款缺少折前价格。页面在切换后醒目标出对应覆盖比例和样本变化。

高口碑作品需同时满足好评率至少 95% 和总评测至少 500 条。分母是筛选后档内全部作品。高口碑采用本报告的上述阈值定义。万评率的分子是总评测至少 10,000 条的作品数，分母为组内作品数。EA 的平均好评率按游戏等权计算。

EA 标记来自采集时 `Genres` 中的 `Early Access`，无标记组可能包含已退出 EA 的作品。同一价格档两组均达到 30 款，才进入图表和文字比较，并在明细表显示比率；全部分组的作品数和万评作品数始终保留。`100 条 + 2020–2026 年 + 折前价格` 下没有可比档，页面显示明确空态，保留 10 行分组计数。

六个标签允许重叠。标签图仅纳入所选价格大于 0 的作品，比较价格中位数与好评率至少 90% 的作品占比。`Rogue-like` 使用数据源中的实际拼写。好评率四分位数采用线性插值，描述档内游戏好评率的分布。

发行时间可切换全部年份或 2020–2026 年。后者按发行年份筛选，并排除年份缺失的记录。热度指标使用快照中的累计评测数。

## 离线复算与检查

在本目录运行以下命令，只需要 Python 标准库，不访问网络。

```sh
python prepare_data.py --check
python -m unittest test_prepare_data.py
```

在仓库根目录运行 `pnpm exec vitest run __tests__/gallery/steam-indie-pricing.test.ts`，验证所有筛选组合的全档最高值、图表高亮、EA 双组资格和 30 款边界。

要从附带快照重新生成 `data.json`，运行 `python prepare_data.py`。脚本同时检查价格带、EA 分组是否完整划分当前样本，空组返回空值，避免制造 0% 口碑。

要重新提取同一上游版本，先在临时虚拟环境安装 `pyarrow`，再运行 `python prepare_data.py --download`。此操作需要网络，会替换本目录内的快照和聚合结果，不改变固定修订号。

## 实现与视觉方向

页面使用深蓝背景、薄网格、薄荷绿重点色与章节编号，保持页面和图表配色一致。没有使用游戏封面或外部字体。

`prepare_data.py` 负责数据边界、指标定义与聚合。`data.json` 保存 16 种筛选组合，页面只导入聚合数据，不在访客浏览器下载或解压原始快照。`analysis.ts` 统一选择数量/达标率最高的付费档与 EA 双组资格，供标题、高亮、图表和表格共用。`Report.tsx` 拥有筛选状态，从预计算视图读取展示数据。

`index.tsx` 导出静态 metadata 和客户端报告组件。`theme.ts` 定义 GPT-Vis 主题，`report.module.css` 隔离页面样式。共用的 LiveChart 负责图表初始化、响应式尺寸和卸载清理。价格带图提供数值明细，EA 小样本和空视图有明确提示。

保留 Gallery 默认的作品源码及作者栏，来源列表分别提供固定上游快照和仓内复算脚本入口。标签图旁固定注明所选价格 >0 的范围以及标签重叠。

预览图应从实际运行的默认筛选页面截取，包含主要图表和数据来源。页面发生视觉变化后同步更新 `preview.webp`。
