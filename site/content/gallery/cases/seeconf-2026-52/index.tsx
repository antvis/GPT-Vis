import { SeeConfArtwork } from '../../../../app/gallery/seeconf-2026/SeeConfArtwork';
import type { GalleryMetadata, GalleryProps } from '../../types';
import work from './data.json';

export const metadata = {
  title: '不止一次的最佳影片导演',
  description:
    '威廉·惠勒是唯一执导过3部最佳影片的导演，其余12位导演各执导2部。威廉·惠勒数量领先，但样本仅含98部奥斯卡最佳影片（2026-11-23获取），未覆盖全部获奖史；多导演影片每位均独立计数，可能高估个人贡献。',
  author: {
    name: '最佳影片',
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
