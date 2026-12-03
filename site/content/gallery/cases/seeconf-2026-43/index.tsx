import { SeeConfArtwork } from '../../../../app/gallery/seeconf-2026/SeeConfArtwork';
import type { GalleryMetadata, GalleryProps } from '../../types';
import work from './data.json';

export const metadata = {
  title: '景点样本的 A 级构成',
  description:
    '未标注景点1530条最多，远超有等级景区总和。4A560条次之，5A268条与3A85条依次递减。本数据为Kaggle数据集2443条历史记录，非当前普查，地区标签混有省市级单位。',
  author: {
    name: '布蕾',
  },
  tags: ['column', 'tourism-attractions'],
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
