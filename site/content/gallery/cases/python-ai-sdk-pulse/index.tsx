import type { GalleryMetadata } from '../../types';

export { PythonAiSdkPulse as default } from '../../InteractiveWorks';

export const metadata = {
  title: 'MCP 追上 OpenAI SDK 了吗？',
  description:
    '基于 PyPI 官方 181 天下载快照（剔除镜像），对比 openai、mcp、anthropic、langchain-core、litellm 与 langgraph 的增长、异常峰值和工作日节奏。',
  author: { name: 'ahengLLL', url: 'https://github.com/ahengLLL' },
  tags: ['AI 生态', 'PyPI', '开源趋势'],
  sources: [
    {
      label: 'PyPI Stats API（without_mirrors），2026-06-22 至 2026-12-19 快照',
      url: 'https://pypistats.org/api/',
    },
  ],
} satisfies GalleryMetadata;
