import { SeeConfArtwork } from '../../../../app/gallery/seeconf-2026/SeeConfArtwork';
import type { GalleryMetadata, GalleryProps } from '../../types';
import work from './data.json';

export const metadata = {
  title: '年代与片长的关系',
  description:
    '84部有效片长样本的中位数为128.5分钟。片长较长的最佳影片主要分布在1939至1962年及1990年代，如238分钟的《乱世佳人》(1939)、222分钟的《宾虚》(1959)、216分钟的《阿拉伯的劳伦斯》(1962)；2000年后仅195分钟的《辛德勒的名单》(1993)、194分钟的《泰坦尼克号》(1997)等少数超过180分钟。近年片长趋于集中，2023年《奥本海默》180.15分钟为近年较长者。',
  author: {
    name: '最佳影片',
  },
  tags: ['scatter', 'wikidata-best-picture'],
  sources: [
    {
      label: 'Wikidata · 奥斯卡最佳影片样本 · CC0',
      url: 'https://www.wikidata.org/wiki/Wikidata:Licensing',
    },
  ],
} satisfies GalleryMetadata;

export default function Gallery(props: GalleryProps) {
  return <SeeConfArtwork work={work} {...props} />;
}
