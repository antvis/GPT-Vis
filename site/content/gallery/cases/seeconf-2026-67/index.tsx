import { SeeConfArtwork } from '../../../../app/gallery/seeconf-2026/SeeConfArtwork';
import type { GalleryMetadata, GalleryProps } from '../../types';
import work from './data.json';

export const metadata = {
  title: '全球票房是预算的几倍',
  description:
    '本批11部有预算记录的影片中，10部的全球票房金额超过预算，仅头文字D的value为0.90不足1倍。哪吒之魔童降世以value36.3倍最高，功夫瑜伽以3.91倍最低入列，頭文字D未达参考线。金额为名义美元，统计日各异。',
  author: {
    name: '1',
  },
  tags: ['bar', 'chinese-film-gross'],
  sources: [
    {
      label: 'Wikidata · 所选华语电影全球美元票房 · CC0',
      url: 'https://www.wikidata.org/wiki/Wikidata:Licensing',
    },
  ],
} satisfies GalleryMetadata;

export default function Gallery(props: GalleryProps) {
  return <SeeConfArtwork work={work} {...props} />;
}
