# VisualCI 截图

`cases.ts` 从站点样例和标注变体中选取代表用例，共 26 种图表、34 种标注、72 个 case。新增站点样例不必同步添加截图用例；需要固定覆盖的新行为才加入对应分组。每页最多六格，按组生成 15 张 PNG。新增用例放组尾或新页；删除用例用 `null` 保留格位。不要提交 PNG。

```sh
pnpm exec playwright install chromium
pnpm build
pnpm visual:capture
```

本地只出图，不做像素比较。默认输出到 `test-results/visualci`，重跑时用 `VISUAL_OUTPUT_DIR` 指定新的目录。CI 使用固定的 Chromium 与 Linux 字体环境，原生 macOS/Windows 截图不用作 CI 基线。

在 [VisualCI](https://app.visualci.com/) 的 `antvis/GPT-Vis` 项目选择 `ai` 为基准分支，再从 **Tokens → Create Token** 创建项目 token，存为 GitHub Actions 仓库 secret `VISUALCI_TOKEN`。这份 CI 合入 `ai` 的 push 会提供首个基线。VisualCI 保管截图，并按真实 head SHA 的提交历史选择基线、比较像素和记录审批。

相关 `ai` push 和发往 `ai` 的同仓 PR 会在 Build job 内截图并上传，不另存 GitHub artifact。符合条件的运行如果缺少 token，上传步骤会失败；fork 和 Dependabot 触发的运行仍跳过截图与上传。token 只传给 VisualCI action，不作为截图脚本的环境变量；同一 job 不是安全隔离，须信任同仓 PR 代码。
