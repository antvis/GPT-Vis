import { SeeConfArtwork } from '../../../../app/gallery/seeconf-2026/SeeConfArtwork';
import type { GalleryMetadata, GalleryProps } from '../../types';
import work from './data.json';

export const metadata = {
  title: '2016 中国代表团的获奖参赛人次',
  description:
    '根据2016年中国代表团499条运动员—比赛项目记录，中国队获奖参赛人次为：金牌46人次、银牌30人次、铜牌37人次，合计获奖参赛人次113人次。需要说明的是，此为参赛人次统计，同一运动员参加多个event或团体项目多人均有独立记录，非国家奖牌榜枚数；另有386人次未获奖。',
  author: {
    name: '罗',
  },
  tags: ['pie', 'olympics-summer-1988-2016'],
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
