import { SeeConfArtwork } from '../../../../app/gallery/seeconf-2026/SeeConfArtwork';
import type { GalleryMetadata, GalleryProps } from '../../types';
import work from './data.json';

export const metadata = {
  title: '八个省级地区的景点样本分布',
  description:
    '景点记录最多的八个省级地区为天津、重庆、宁夏、四川、广东、云南、内蒙古、安徽。其中天津和重庆各仅有一组下级标签，记录数分别为75条和76条，实际为直辖市整体统计；宁夏银川占该省49条中的绝大部分。四川成都以32条居八省下级标签之首，而内蒙古、安徽的"其他地区"占比最高，显示景点分布较分散。',
  author: {
    name: 'yyds',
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
