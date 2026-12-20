# MCP 追上 OpenAI SDK 了吗？（Python AI SDK 下载驾驶舱）

使用 [PyPI Stats API](https://pypistats.org/api/) 的公开 `without_mirrors` 日下载数据，对比 `openai`、`mcp`、`anthropic`、`langchain-core`、`litellm` 和 `langgraph` 在 `2026-06-22` 至 `2026-12-19` 共 181 天内的变化：

- **交叉趋势**：`mcp` 近 30 天下载量达到 `389.4M`（半年增速 `+31.1%`），并从 `2026-11-29` 起出现 5 天单日下载量超过 `openai`。
- **异常识别**：`litellm` 在 2026 年 7–8 月出现异常高峰（`2026-08-10` 单日 `34.7M`），9 月起回落至常态区间；驾驶舱提供“平稳期 / 全 181 天”切换以防误读。
- **开发节奏**：`langgraph` 的工作日/周末日均倍率达 `1.88×`，而 `litellm` 仅 `1.28×`。

## 重新抓取快照

无需任何 API Key：

```bash
node site/content/gallery/cases/python-ai-sdk-pulse/snapshot.mjs
```

## 视觉方向

参考 Bauhaus 驾驶舱，用黑框几何网格、高对比原色分区和观察窗口切换控件组织核心指标、趋势对比、增速排行与工作日节奏。
