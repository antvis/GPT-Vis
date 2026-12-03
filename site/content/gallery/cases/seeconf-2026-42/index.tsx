import { SeeConfArtwork } from '../../../../app/gallery/seeconf-2026/SeeConfArtwork';
import type { GalleryMetadata, GalleryProps } from '../../types';
import work from './data.json';

export const metadata = {
  title: '八个省级地区的景点样本分布',
  description:
    '八个省级地区中，广东的记录最多（79条），重庆和内蒙古以76条并列第二，其余五个地区各75条。天津和重庆的记录各集中在一个下级标签；成都以32条居四川首位。内蒙古与安徽合并到“其他地区”的记录最多，分别为24条和28条，超过各自单列的下级地区。样本为Kaggle历史数据，并非普查。',
  author: {
    name: '翼',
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
