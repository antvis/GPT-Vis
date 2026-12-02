import { SeeConfArtwork } from '../../../../app/gallery/seeconf-2026/SeeConfArtwork';
import type { GalleryMetadata, GalleryProps } from '../../types';
import work from './data.json';

export const metadata = {
  title: '2016中国八类主要运动与获奖记录',
  description:
    '2016年中国代表团499条参赛记录中，游泳未获奖最多(69条)，其他类别获金牌40条为各类最高；体操是唯一无金牌银牌的入榜类别，曲棍球则17条全未获奖。',
  author: {
    name: '史TT',
  },
  tags: ['sankey', 'olympics-summer-1988-2016'],
  sources: [
    {
      label: '夏季奥运历史样本 · Kaggle（截至 2016）',
      url: 'https://www.kaggle.com/datasets/heesoo37/120-years-of-olympic-history-athletes-and-results',
    },
  ],
} satisfies GalleryMetadata;

export default function Gallery(props: GalleryProps) {
  return <SeeConfArtwork work={work} {...props} />;
}
