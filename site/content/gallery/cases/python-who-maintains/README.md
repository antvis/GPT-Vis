# 热门 Python 库，是几个人在扛？

用 GitHub 公开 API 的 24 个常见 Python 库贡献者快照，回答三个问题：

1. 每个项目默认分支的提交量，有多少集中在前 1 名、前 10 名贡献者手里？
2. 社区规模越大，产出是否就越分散？
3. 哪些项目的维护高度依赖少数几个人？

## 主要发现（2026-12-18 快照）

- 24 个项目里，前 10 名贡献者占前 100 名账号提交量 ≥ 85% 的有 7 个（Gradio、aiohttp、Poetry、Celery、Flask、pytest、Pydantic），< 70% 的也有 7 个（Black、NumPy、Django、SymPy、scikit-learn、Transformers、PyTorch）；全部项目中位数 77.3%。
- 规模与集中度相关：贡献者少于 1,000 人的 11 个项目，前 10 名占比平均 83.4%；1,000–2,999 人的 7 个项目平均 75.9%；3,000 人以上的 6 个项目平均 57.9%。
- “一个人扛大头”并不罕见：FastAPI 的 tiangolo 一人占 71.1%，Celery 的 ask 占 70.2%，HTTPX 的 lovelydinosaur 占 60.3%，aiohttp 的 asvetlov 占 51.2%。
- 大社区也不自动分散：≥ 2,000 人的项目中，Matplotlib（2,000 人，73.9%）与 LangChain（3,800 人，73.5%）的前 10 名占比依然超过 70%；最低的 PyTorch（7,500 人）只有 32.4%。

## 数据来源与授权

- 来源：GitHub REST API 的 `/repos/{owner}/{repo}` 与 `/repos/{owner}/{repo}/contributors?per_page=100&anon=1`（2026-12-18 抓取）。
- 范围：24 个按领域人工挑选的常见 Python 库/框架（Web 与接口 7、数据科学 5、AI 与 LLM 3、开发工具 4、应用与任务 5），不是按 Star 排行的随机样本。
- 许可：GitHub API 公开数据，按 GitHub 服务条款使用；本作品只做聚合统计展示。`data.json` 仅保存公开的贡献者登录名、账号类型与前 100 名提交数。

## 口径说明

- **贡献数**：contributors 接口返回的各账号在默认分支上的提交数，每个项目只取前 100 名。
- **计数口径**：占比计算时剔除机器人账号（`type === 'Bot'`，或登录名以 `bot` / `bot[bot]` 结尾，如 `pytorchmergebot`）与匿名邮箱条目（`type === 'Anonymous'`）。分母为该项目前 100 名中剩余 GitHub 账号的提交数合计。
- **贡献者数**：由分页 `Link` 头的最后一页推算的总人数（含未关联 GitHub 账号的匿名邮箱提交者），与占比分母口径不同，不能直接互除。
- **指标**：第 1 名 / 前 10 名占比 = 对应账号提交数 ÷ 前 100 名内 GitHub 账号提交数合计。档位：≥ 85% 高度集中、70–85% 较集中、< 70% 相对分散。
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
# 1) 重新抓取快照（会消耗 48 次匿名 GitHub API 配额；data.json 已是提交的快照，一般不需要重跑）
node scripts/fetch_data.mjs data.json

# 2) 在 site/ 下启动站点并打开 /zh/gallery/python-who-maintains
pnpm dev
```

页面里所有数值都由 `data.ts` 读取 `data.json` 后现场计算，未手工改数。改动数据后无需改文案中的数字（唯一的人工标注是 `REPO_META` 里的展示名与领域分类）。

## 已知局限

- 提交数不等于决策权、评审权或代码所有权；合并提交策略、账号合并、改用户名都会影响归因。
- 只取前 100 名贡献者，尾部长尾不参与占比；占比衡量的是“头部内部有多集中”，不是“占仓库全部提交的比例”。
- 贡献者总数来自分页推算且包含匿名提交者，只适合做量级比较。
- 单日快照，Star 与贡献者数会随时间变化；24 个人工挑选的项目不足以代表整个 Python 生态。
