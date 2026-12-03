import { SeeConfArtwork } from '../../../../app/gallery/seeconf-2026/SeeConfArtwork';
import type { GalleryMetadata, GalleryProps } from '../../types';
import work from './data.json';

export const metadata = {
  title: '500元以内景点报价与评分',
  description:
    '在返回的300条样本中，报价100元以内且评分至少4.5分的景点共14处，遍及云南、内蒙古、四川、吉林、天津、宁夏、安徽、山东等地。其中云南占5处最多，包含0.4元的大理古城；四川成都武侯祠仅6元且4.5分，内蒙古成吉思汗陵0.8元可达5分。这些低价高分样本多位于西部和东北地区，东部沿海及大城市同类样本较少。',
  author: {
    name: '佚名',
  },
  tags: ['scatter', 'tourism-attractions'],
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
