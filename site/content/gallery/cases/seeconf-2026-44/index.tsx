import { SeeConfArtwork } from '../../../../app/gallery/seeconf-2026/SeeConfArtwork';
import type { GalleryMetadata, GalleryProps } from '../../types';
import work from './data.json';

export const metadata = {
  title: '样本景点的免费与收费',
  description:
    '在这份2443条历史景点数据中，收费景点占绝大多数，共2381条；免费景点仅62条。免费占比不足3%，呈现显著的收费主导分布。该数据为历史记录快照，非当前景点普查，门票价格与免费状态以源表标记为准，未从实际报价推断。',
  author: {
    name: 'sean',
  },
  tags: ['pie', 'tourism-attractions'],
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
