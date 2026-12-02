import { SeeConfArtwork } from '../../../../app/gallery/seeconf-2026/SeeConfArtwork';
import type { GalleryMetadata, GalleryProps } from '../../types';
import work from './data.json';

export const metadata = {
  title: '八个省级地区的景点样本分布',
  description:
    '天津75条和重庆76条景点记录数居首，但各自仅一地级标签；宁夏49条集中于银川，其余分散。云南、四川、广东、内蒙古、安徽五省呈现多中心分布，成都32条、广州22条为省会最高，黄山19条为地级市最高。内蒙古“其他地区”24条占比最高，反映次级地名多元。本次样本为Kaggle 2443条历史记录中的606条，非全国普查，不含当前评分、门票信息。',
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
