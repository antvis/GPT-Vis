import { SeeConfArtwork } from '../../../../app/gallery/seeconf-2026/SeeConfArtwork';
import type { GalleryMetadata, GalleryProps } from '../../types';
import work from './data.json';

export const metadata = {
  title: '八个省级地区的景点样本分布',
  description:
    '八个省级地区中，广东以79条居首，重庆和内蒙古各76条，并列第二，其余五个地区各75条。宁夏的75条记录中，银川有49条（65.3%）；四川的75条中，成都以32条居省内首位，占42.7%。内蒙古合并到“其他地区”的有24条，多于任一单列城市。',
  author: {
    name: 'Svedd',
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
