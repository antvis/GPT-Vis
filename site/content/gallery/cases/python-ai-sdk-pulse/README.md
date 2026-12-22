# MCP 追上 OpenAI SDK 了吗？（Python AI SDK 下载驾驶舱）

使用 [PyPI Stats API](https://pypistats.org/api/) 的公开 `without_mirrors` 日下载数据，对比 `openai`、`mcp`、`anthropic`、`langchain-core`、`litellm` 和 `langgraph` 在 `2026-06-22` 至 `2026-12-19` 共 181 天内的变化：

- **单日反超与 30 天口径**：`mcp` 近 30 天累计 `389.4M`，仍略低于 `openai`（`409.4M`，差 `20.0M`），7 日周均桶也尚未交叉；但按单日口径，自 `2026-11-29` 起已有 5 天高于 `openai`（`2026-11-29`、`2026-12-09`、`2026-12-13`、`2026-12-14`、`2026-12-19`），页面已附明细表。
- **异常识别与平稳期增速**：`litellm` 在 2026 年 7–8 月出现异常高峰（`2026-08-10` 单日 `34.7M`），9 月起回落至常态区间；9 月 vs 近 30 天增速排名为 `mcp`（`+69.2%`）> `anthropic`（`+49.8%`）> `openai`（`+39.9%`）> `litellm`（`+39.5%`）> `langgraph`（`+38.8%`）> `langchain-core`（`+9.0%`）。
- **开发节奏**：`langgraph` 的工作日/周末日均倍率达 `1.88×`，而 `litellm` 仅 `1.28×`。

## 重新抓取快照

无需任何 API Key：

```bash
node site/content/gallery/cases/python-ai-sdk-pulse/snapshot.mjs
```

## 视觉方向

参考 Bauhaus 驾驶舱，用黑框几何网格、高对比原色分区和观察窗口切换控件组织核心指标、趋势对比、增速排行与工作日节奏。
