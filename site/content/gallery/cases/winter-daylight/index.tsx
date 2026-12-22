import type { GalleryMetadata } from '../../types';

export const metadata = {
  title: '日出和日落，能一起变晚多久？',
  description:
    '冬至前，日落越来越晚，白天却还在缩短。按三亚样点推算，日出和日落连续 56 天一起推迟，为什么时刻表上只看得出 7 次？',
  locale: 'zh',
  author: { name: 'cai-56', url: 'https://github.com/cai-56' },
  tags: ['冬至', '天文', '城市', '日出日落'],
  sources: [
    {
      label: '自选七城样点及三亚北移对照点，以 Don Cross 的 Astronomy Engine 2.1.19 推算',
      url: 'https://github.com/cosinekitty/astronomy',
      license: 'MIT',
    },
    {
      label: '美国海军天文台 · 至日前后的日出日落与均时差',
      url: 'https://aa.usno.navy.mil/faq/rs_solstices',
    },
    {
      label: '三亚对照的另一种算法 · 参考 NOAA 的 Meeus 太阳位置公式独立计算',
      url: 'https://gml.noaa.gov/grad/solcalc/calcdetails.html',
    },
  ],
} satisfies GalleryMetadata;

export { WinterDaylight as default } from '../../InteractiveWorks';
