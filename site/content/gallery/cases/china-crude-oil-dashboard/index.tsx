import type { GalleryMetadata } from '../../types';

export { CrudeOilDashboard as default } from '../../InteractiveWorks';

export const metadata = {
  title: '中国原油供需驾驶舱：2016—2025 产消与自给率',
  description:
    '基于国家统计局等公开数据，对比 2016—2025 年中国原油生产量与表观消费量趋势，拆解产消缺口与净进口，观察自给率与对外依存度的变化。',
  author: { name: 'luoyu-xian', url: 'https://github.com/luoyu-xian' },
  tags: ['原油', '能源', '供需', '驾驶舱'],
  sources: [
    { label: '中研网 · 全国各年度原油平衡表（2016—2022 年）' },
    { label: '国家统计局 · 2023 年国民经济和社会发展统计公报' },
    { label: '国家统计局 · 2024 年国民经济和社会发展统计公报' },
    { label: '国家统计局 · 2025 年国民经济和社会发展统计公报' },
    { label: '隆众资讯 · 2024 年 12 月中国原油进出口数据分析报告' },
    { label: '隆众资讯 · 2025 年 12 月中国原油进出口数据分析报告' },
  ],
} satisfies GalleryMetadata;
