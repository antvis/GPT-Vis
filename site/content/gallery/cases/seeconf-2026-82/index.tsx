import { SeeConfArtwork } from '../../../../app/gallery/seeconf-2026/SeeConfArtwork';
import type { GalleryMetadata, GalleryProps } from '../../types';
import work from './data.json';

export const metadata = {
  title: '2016 中国代表团的年龄分布',
  description:
    '2016年中国奥运代表团392名运动员的年龄分布显示，23岁是出现最频繁的年龄，其次是25岁和27岁。 youngest 14岁与oldest 38岁相差24岁，整体集中在20至30岁区间，体现竞技体育黄金年龄特征。',
  author: {
    name: '奥运统计',
  },
  tags: ['histogram', 'olympics-summer-1988-2016'],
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
