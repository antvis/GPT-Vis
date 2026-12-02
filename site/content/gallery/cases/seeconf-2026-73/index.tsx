import { SeeConfArtwork } from '../../../../app/gallery/seeconf-2026/SeeConfArtwork';
import type { GalleryMetadata, GalleryProps } from '../../types';
import work from './data.json';

export const metadata = {
  title: '样本景点的免费与收费',
  description:
    '在2443条景点记录中，收费景点2381条，免费景点仅62条。免费景点占比极低，不足总数的3%，绝大多数为收费景点；该分布反映数据集以收费景区为主导的样本特征，但受限于历史数据性质与地域覆盖范围，不宜外推至当前全国实况。',
  author: {
    name: '素夕',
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
