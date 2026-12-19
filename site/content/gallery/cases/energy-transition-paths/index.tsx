import type { GalleryMetadata } from '../../types';

export { EnergyTransition as default } from '../../InteractiveWorks';

export const metadata = {
  title: '电力转型三条路：中美德能源驾驶舱',
  description:
    '同样是发展可再生能源，中国、美国和德国走出了怎样的不同路径？切换国家与时间范围，联动观察发电量、能源占比和增长来源。',
  author: { name: '开源轻训营贡献者' },
  tags: ['能源', '公共数据', '交互驾驶舱'],
  sources: [
    {
      label: 'Our World in Data：Energy dataset（2026-09-10 固定版本 CSV）',
      url: 'https://catalog.ourworldindata.org/garden/energy/2026-09-10/owid_energy/owid_energy.csv',
    },
  ],
} satisfies GalleryMetadata;
