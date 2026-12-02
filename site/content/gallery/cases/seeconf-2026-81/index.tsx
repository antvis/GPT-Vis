import { SeeConfArtwork } from '../../../../app/gallery/seeconf-2026/SeeConfArtwork';
import type { GalleryMetadata, GalleryProps } from '../../types';
import work from './data.json';

export const metadata = {
  title: '五地区500元以内报价的分布',
  description:
    '五个地区375条收费景点样本中，报价主要分布在0至不足50元和50至不足100元两个区间，低价段占比极高；仅少数景点超过200元，0.4元等极端低值存在特殊票种或单位差异。样本来自历史数据，非当前票价普查。',
  author: {
    name: 'zhmx',
  },
  tags: ['histogram', 'tourism-attractions'],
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
