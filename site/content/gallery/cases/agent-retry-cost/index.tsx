import type { GalleryMetadata } from '../../types';

export { default } from './RetryExperiment';

export const metadata = {
  title: '多救回一次工具调用，要重试多少次？',
  description: '调节首次失败率和持续失败比例，比较 AI Agent 每增加一轮重试的调用成本和成功收益。',
  author: { name: 'NeuralCowboy', url: 'https://github.com/NeuralCowboy' },
  tags: ['AI Agent', '工具调用', '模拟实验'],
  sources: [{ label: '自建概率模型，按参数实时计算模拟期望值' }],
} satisfies GalleryMetadata;
