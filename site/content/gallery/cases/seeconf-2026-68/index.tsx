import { SeeConfArtwork } from '../../../../app/gallery/seeconf-2026/SeeConfArtwork';
import type { GalleryMetadata, GalleryProps } from '../../types';
import work from './data.json';

export const metadata = {
  title: '八个省级地区的景点样本分布',
  description:
    '景点记录最多的八个省级地区中，重庆以76条居首，天津紧随其后为75条；宁夏第三但高度集中，银川独占49条占该省65.3%。地方分布差异显著：四川成都有32条为该省42.1%，而内蒙古无单一城市超16条，其他地区合并达24条反而最高。613条记录属本查询未覆盖的其他省级地区。',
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
