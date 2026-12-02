import { SeeConfArtwork } from '../../../../app/gallery/seeconf-2026/SeeConfArtwork';
import type { GalleryMetadata, GalleryProps } from '../../types';
import work from './data.json';

export const metadata = {
  title: '最佳影片里的长片',
  description:
    '片长最长的三部最佳影片为《乱世佳人》238分钟、《宾虚》222分钟、《阿拉伯的劳伦斯》216分钟。三者与第四部《辛德勒的名单》195分钟的差距分别为43分钟、27分钟和21分钟。本次12部样本中，仅有这三部超过200分钟，其余九部分布于172至195分钟区间。',
  author: {
    name: '奥斯卡',
  },
  tags: ['bar', 'wikidata-best-picture'],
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
