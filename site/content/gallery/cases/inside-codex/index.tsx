import type { GalleryMetadata } from '../../types';

export { default } from './Dashboard';

export const metadata = {
  title: 'Inside Codex · AI 编程智能体的执行轨迹',
  description:
    '一次 Python 任务要调用多少次工具？对比五类任务的耗时与 Token 用量，逐步回放从读取文件到验证结果的过程。',
  author: { name: 'Inv1sibl4', url: 'https://github.com/Inv1sibl4' },
  tags: ['AI Agent', 'Codex', 'Python', '可观测性'],
  sources: [
    { label: 'Inv1sibl4 自采 · Codex CLI 脱敏事件快照' },
    { label: 'Codex CLI 事件格式', url: 'https://developers.openai.com/codex/noninteractive/' },
  ],
} satisfies GalleryMetadata;
