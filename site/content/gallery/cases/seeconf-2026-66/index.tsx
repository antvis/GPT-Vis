import { SeeConfArtwork } from '../../../../app/gallery/seeconf-2026/SeeConfArtwork';
import type { GalleryMetadata, GalleryProps } from '../../types';
import work from './data.json';

export const metadata = {
  title: '八个省级地区的景点样本分布',
  description:
    '图中八个省级地区共606条记录。广东最多（79条），重庆和内蒙古各76条，其余五个地区各75条。天津和重庆的记录各集中在一个下级标签；银川占宁夏75条中的49条，成都占四川75条中的32条（42.7%）。这些是Kaggle历史样本，不代表全国普查。',
  author: {
    name: '朱重八',
  },
  tags: ['treemap', 'tourism-attractions'],
  sources: [
    {
      label: '旅游景点样本 · Kaggle tour123',
      url: 'https://www.kaggle.com/datasets/jyxhttp/tour123',
    },
  ],
} satisfies GalleryMetadata;

export default function Gallery(props: GalleryProps) {
  return <SeeConfArtwork work={work} {...props} />;
}
