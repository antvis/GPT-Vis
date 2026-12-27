# 框检实验室 / Detection threshold audit

本案例使用自行构造的五组固定框坐标与置信度（`model.ts`，合成数据 CC0-1.0），不是来自真实图像的模型输出。用于教学理解固定阈值条件下的检测匹配，不计算 mAP、不评价模型或临床表现。11 个真值、15 个候选预测独立按场景配对。

- 置信度、IoU 均按大于或等于门槛，且 IoU 须大于零。先按预测得分降序、同分按 ID；在同类未匹配真值中选 IoU 最大者，同 IoU 按真值 ID。每个真值最多配对一次。
- 未配对的保留预测按重复、错类、定位、背景的先后顺序归入互斥 FP 类型；低分过滤不计 FP。FN 是未匹配的真值。所有场景先合计计数再计算精确率及召回率（micro）。分母为零显示未定义，而不是虚构 0 或 100%。
- 默认 conf=0.50、IoU=0.50：TP=6，FP=5（重复1、错类1、定位1、背景2），FN=5，过滤4。conf 降至 0.25 时 TP=8/FP=6/FN=3；仅放宽 IoU 至0.40 时 TP=7/FP=4/FN=4。不同门槛的结果由代码实时从固定坐标计算。

在仓库根目录用 Node.js 22.13+：

```bash
node --test site/content/gallery/cases/detection-threshold-audit/model.test.mjs
```

通过 Gallery 官方开发流程启动 `site`，打开 `/zh/gallery/detection-threshold-audit`，切换门槛与场景、选择编号复核图与表。没有额外运行时依赖；图表基于仓库原生 `LiveChart`，框图用 SVG 支持定位示意。

AI 辅助开发：OpenAI ChatGPT/Codex 辅助设计、编程、测试和文档；代码及实际验证应由提交人理解、复核。无真实模型数据或付费服务。
