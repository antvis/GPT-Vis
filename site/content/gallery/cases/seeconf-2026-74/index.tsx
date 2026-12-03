import { SeeConfArtwork } from '../../../../app/gallery/seeconf-2026/SeeConfArtwork';
import type { GalleryMetadata, GalleryProps } from '../../types';
import work from './data.json';

export const metadata = {
  title: '七个年代的电影时长',
  description:
    '1950—2019年57部最佳影片样本显示，各年代片长中位数集中于118至132分钟。2010年代最短100分钟与最长133分钟差距33分钟最小，1950年代差距131分钟最大，184至222分钟的长片仅见于1950年代。',
  author: {
    name: 'double',
  },
  tags: ['boxplot', 'wikidata-best-picture'],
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
