import type { GalleryMetadata } from '../../types';

export const metadata = {
  title: '日出和日落，能一起变晚多久？',
  description:
    '冬至还没到，太阳已经落得更晚了。冬至都过了，日出却还在推迟。翻一翻七座城市的日历，看看这两件事会重叠多少天。',
  locale: 'zh',
  author: { name: 'cai-56', url: 'https://github.com/cai-56' },
  tags: ['冬至', '天文', '城市', '日出日落'],
  sources: [
    {
      label: '自选七个城市近似点，以 Don Cross 的 Astronomy Engine 2.1.19 推算',
      url: 'https://github.com/cosinekitty/astronomy',
      license: 'MIT',
    },
    {
      label: '美国海军天文台 · 至日前后的日出日落与均时差',
      url: 'https://aa.usno.navy.mil/faq/rs_solstices',
    },
  ],
} satisfies GalleryMetadata;

export { default } from './Almanac';
