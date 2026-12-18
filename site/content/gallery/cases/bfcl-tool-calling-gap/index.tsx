import type { GalleryMetadata } from '../../types';

export { default } from './Dashboard';

export const metadata = {
  title: '大模型工具调用的能力断层：BFCL V4 单轮、多轮与成本前沿',
  description:
    '基于 UC Berkeley BFCL V4 公开榜单（2026-04-12 快照，109 个评测配置），拆解大模型从单轮合成调用（中位数 83.00%）进入多轮交互（16.50%）、Agent 记忆（15.70%）与联网搜索（10.50%）后的准确率断层，并对比 Proprietary 与非 Proprietary 许可模型的基准评测估计成本前沿。',
  author: { name: 'mmmmiss', url: 'https://github.com/mmmmiss' },
  tags: ['AI Agent', '工具调用', '大模型评测', 'BFCL', '驾驶舱'],
  sources: [
    {
      label: 'UC Berkeley Gorilla · BFCL V4 总榜数据快照（2026-04-12，109 个配置 × 36 项指标）',
      url: 'https://gorilla.cs.berkeley.edu/data_overall.csv',
      license: 'Apache-2.0',
    },
    {
      label: 'UC Berkeley Gorilla · BFCL V4 Leaderboard 与官方仓库',
      url: 'https://github.com/ShishirPatil/gorilla',
      license: 'Apache-2.0',
    },
  ],
} satisfies GalleryMetadata;
