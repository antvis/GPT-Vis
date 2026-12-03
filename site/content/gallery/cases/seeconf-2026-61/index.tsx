import { SeeConfArtwork } from '../../../../app/gallery/seeconf-2026/SeeConfArtwork';
import type { GalleryMetadata, GalleryProps } from '../../types';
import work from './data.json';

export const metadata = {
  title: '样本景点的免费与收费',
  description:
    '本题样本中景点共2443条。按is_free标记严格划分，62条免费、2381条收费，收费景点占绝对多数。免费样本极小，不足总数3%。数据来源为Kaggle同名数据集的data.xlsx历史记录，含3A至5A及未评级景点，非全国普查或当前门票价格。',
  author: {
    name: '甜荔枝',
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
