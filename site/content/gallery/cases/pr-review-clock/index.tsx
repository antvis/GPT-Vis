import type { GalleryMetadata } from '../../types';

export { ReviewClock as default } from '../../InteractiveWorks';

export const metadata = {
  title: '等一次合并，要多久？',
  description: '追踪 AntV G2 半年内新开的 29 个 PR，比较改动规模、首次评审和最终合并的时间。',
  author: { name: 'joker530-Y', url: 'https://github.com/joker530-Y' },
  tags: ['开源协作', 'GitHub', '代码评审'],
  sources: [
    {
      label: 'GitHub · antvis/G2，2026 年上半年创建的公开 PR，12 月 18 日快照',
      url: 'https://github.com/antvis/G2/pulls?q=is%3Apr+created%3A2026-01-01..2026-06-30',
    },
  ],
} satisfies GalleryMetadata;
