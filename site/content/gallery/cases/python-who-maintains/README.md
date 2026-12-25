# 热门 Python 库，是几个人在扛？

用 GitHub 公开 API 的 24 个常见 Python 库贡献者快照，回答三个问题：

1. 每个项目默认分支的提交量，有多少集中在前 1 名、前 10 名贡献者手里？
2. 社区规模越大，产出是否就越分散？
3. 哪些项目的维护高度依赖少数几个人？

## 主要发现（2026-12-25 快照）

- 24 个项目里，前 10 名贡献者占前 100 名账号提交量 ≥ 85% 的有 7 个（Gradio、aiohttp、Poetry、Celery、Flask、pytest、Pydantic），< 70% 的也有 7 个（Black、NumPy、Django、SymPy、scikit-learn、Transformers、PyTorch）；全部项目中位数 77.3%。
- 规模与集中度相关：贡献者少于 1,000 人的 13 个项目，前 10 名占比平均 82.5%（FastAPI 907 人、pip 912 人）；1,000–2,999 人的 5 个项目平均 75.0%；3,000 人以上的 6 个项目平均 57.9%。
- “一个人扛大头”并不罕见：FastAPI 的 tiangolo 一人占 71.2%，Celery 的 ask 占 70.2%，HTTPX 的 lovelydinosaur 占 60.3%，aiohttp 的 asvetlov 占 51.1%。
- 大社区也不自动分散：≥ 2,000 人的 7 个项目中，LangChain（3,758 人，73.5%）和 pandas（4,455 人，71.7%）的前 10 名占比仍超过 70%；最低的 PyTorch（7,491 人）只有 32.5%。

## 数据来源与授权

- 来源：GitHub REST API 的 `/search/repositories`（仓库 Star、许可与归档状态）与 `/repos/{owner}/{repo}/contributors?per_page=100&anon=1`（2026-12-25 抓取）。
- 范围：24 个按领域人工挑选的常见 Python 库/框架（Web 与接口 7、数据科学 5、AI 与 LLM 3、开发工具 4、应用与任务 5），不是按 Star 排行的随机样本。
- 许可：GitHub API 公开数据，按 GitHub 服务条款使用；本作品只做聚合统计展示。`data.json` 仅保存公开的贡献者登录名、账号类型与前 100 名提交数。

## 口径说明

- **贡献数**：contributors 接口返回的各账号在默认分支上的提交数，每个项目只取前 100 名。
- **计数口径**：占比计算时剔除机器人账号（`type === 'Bot'`，或登录名以 `bot` / `bot[bot]` 结尾，如 `pytorchmergebot`）与匿名邮箱条目（`type === 'Anonymous'`）。分母为该项目前 100 名中剩余 GitHub 账号的提交数合计。
- **贡献者数**：按 contributors 分页 `Link` 头定位实际末页，再请求末页并读取末页的实际条数：`(末页 − 1) × 100 + 末页条数`。末页通常不满 100 条，不能默认满页；该计数包含未关联 GitHub 账号的匿名邮箱提交者，与占比分母口径不同，不能直接互除。
- **指标**：第 1 名 / 前 10 名占比 = 对应账号提交数 ÷ 前 100 名内 GitHub 账号提交数合计。档位：≥ 85% 高度集中、70–85% 较集中、< 70% 相对分散。指标卡「第 1 名占比最高」独立按第 1 名占比在当前筛选范围内取最高，不随排行依据切换。
- **中位数**：24 个（或筛选后）项目的占比中位数。

## 目录结构

```
python-who-maintains/
├── index.tsx            # metadata（构建期读取）与默认导出
├── Dashboard.tsx        # 页面组件：筛选、条形图、散点图、项目档案、明细表
├── Dashboard.module.css # 局部样式（名册配色、表格、发现卡片）
├── theme.ts             # 页面配色与 GPT-Vis 图表主题
├── data.ts              # 类型、分类标注与所有指标计算（不含硬编码数值）
├── data.json            # GitHub API 原始快照（24 个项目，每个前 100 名）
├── scripts/fetch_data.mjs  # 抓取脚本，可重新生成 data.json
└── preview.webp         # 作品截图
```

## 复算与验证

```bash
# 1) 重新抓取快照（3 次搜索请求 + 最多 48 次核心请求：每个项目读第一页，再读实际末页；
#    匿名核心限额 60 次/小时，如被限流可设 GITHUB_TOKEN；data.json 已是提交的快照，一般不需要重跑）
node scripts/fetch_data.mjs data.json

# 2) 在 site/ 下启动站点并打开 /zh/gallery/python-who-maintains
pnpm dev
```

页面里所有数值都由 `data.ts` 读取 `data.json` 后现场计算，未手工改数；只有上面“主要发现”的摘要数字需在重抓数据后同步更新。

## 已知局限

- 提交数不等于决策权、评审权或代码所有权；合并提交策略、账号合并、改用户名都会影响归因。
- 只取前 100 名贡献者，尾部长尾不参与占比；占比衡量的是“头部内部有多集中”，不是“占仓库全部提交的比例”。
- 贡献者总数来自分页统计且包含匿名提交者，只适合做量级比较。
- 单日快照，Star 与贡献者数会随时间变化；24 个人工挑选的项目不足以代表整个 Python 生态。
