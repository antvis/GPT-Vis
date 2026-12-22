import type { GalleryMetadata } from '../../types';

export { Retail as default } from '../../InteractiveWorks';

export const metadata = {
  title: '零售经营驾驶舱：从总览到区域',
  description:
    '官方驾驶舱示例：切换区域和周数，联动总览、趋势和明细，同时保留同周期的区域对照。全部为模拟数据。',
  author: { name: 'GPT-Vis 官方示例', url: 'https://github.com/antvis/GPT-Vis' },
  tags: ['demo', '零售', '驾驶舱'],
  sources: [{ label: '为本示例编写的24条区域周度模拟记录', license: 'CC0-1.0' }],
} satisfies GalleryMetadata;
