import { SeeConfArtwork } from '../../../../app/gallery/seeconf-2026/SeeConfArtwork';
import type { GalleryMetadata, GalleryProps } from '../../types';
import work from './data.json';

export const metadata = {
  title: '五地区500元以内收费报价',
  description:
    '符合筛选条件的五个地区依次为云南、北京、天津、安徽、山西，每区各75条样本。票价分布显示：云南存在0.4元的极低值，北京、天津均有低于1元的记录，整体区间跨度大；多数票价集中在20至150元，但各区均出现200元以上的较高报价，如天津385元、山西280元。数据来源于历史记录，不代表当前门票价格。',
  author: {
    name: 'ls',
  },
  tags: ['boxplot', 'tourism-attractions'],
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
