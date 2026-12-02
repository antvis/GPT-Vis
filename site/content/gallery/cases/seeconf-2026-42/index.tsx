import { SeeConfArtwork } from '../../../../app/gallery/seeconf-2026/SeeConfArtwork';
import type { GalleryMetadata, GalleryProps } from '../../types';
import work from './data.json';

export const metadata = {
  title: '八个省级地区的景点样本分布',
  description:
    '景点记录最多的八省级地区依次为天津、重庆、宁夏、四川、广东、云南、内蒙古、安徽。四川成都以32条居地区之首，但天津、重庆两地数据高度集中于单一标签（各75条、76条），而内蒙古、安徽则因地区分散导致"其他地区"占比最高（分别为24条、28条）。样本为Kaggle历史数据，非普查性质。',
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
