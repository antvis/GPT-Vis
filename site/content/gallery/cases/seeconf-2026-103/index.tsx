import { SeeConfArtwork } from '../../../../app/gallery/seeconf-2026/SeeConfArtwork';
import type { GalleryMetadata, GalleryProps } from '../../types';
import work from './data.json';

export const metadata = {
  title: '2016 不同运动类别的年龄分布',
  description:
    '2016年中国奥运代表团前六大运动类别（运动员人数降序）中，年龄存在明显差异。田径52人年龄跨度18岁至37岁，射击22人集中在20岁至38岁且整体偏高，游泳43人则普遍较低、14岁为最低。',
  author: {
    name: 'cat',
  },
  tags: ['boxplot', 'olympics-summer-1988-2016'],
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
