import { SeeConfArtwork } from '../../../../app/gallery/seeconf-2026/SeeConfArtwork';
import type { GalleryMetadata, GalleryProps } from '../../types';
import work from './data.json';

export const metadata = {
  title: '最佳影片的类型拼图',
  description:
    '剧情片是最常见的最佳影片类型，出现84部，远超其他类型；传记、战争、爱情片分列二至四位，分别为21部、18部、17部。样本为98部奥斯卡最佳影片，数据来自Wikidata 2026-11-23，类型标签存在中英夹杂，如romantic comedy film未本地化为浪漫喜剧片。',
  author: {
    name: 'YCW',
  },
  tags: ['word-cloud', 'wikidata-best-picture'],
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
