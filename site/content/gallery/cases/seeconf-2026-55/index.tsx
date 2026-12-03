import { SeeConfArtwork } from '../../../../app/gallery/seeconf-2026/SeeConfArtwork';
import type { GalleryMetadata, GalleryProps } from '../../types';
import work from './data.json';

export const metadata = {
  title: '年代与片长的关系',
  description:
    '84部影片的片长中位数为128.5分钟。较长的影片包括《乱世佳人》（1939年，238分钟）、《宾虚》（1959年，222分钟）和《阿拉伯的劳伦斯》（1962年，216分钟）。1990年代有《辛德勒的名单》（1993年，195分钟）和《泰坦尼克号》（1997年，194分钟）。2000年后，样本中只有《奥本海默》（2023年，180.15分钟）超过180分钟。',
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
