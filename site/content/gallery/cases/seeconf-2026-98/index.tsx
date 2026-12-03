import { SeeConfArtwork } from '../../../../app/gallery/seeconf-2026/SeeConfArtwork';
import type { GalleryMetadata, GalleryProps } from '../../types';
import work from './data.json';

export const metadata = {
  title: '最佳影片中的多国合拍',
  description:
    '在98部奥斯卡最佳影片样本中，多国合拍影片为20部，占比约20.4%；单国制作占78部，近八成。合拍片与独资片的分布显示，最佳影片以单一国家制作为主，但跨国合作仍保持可观比例。',
  author: {
    name: 'Tony',
  },
  tags: ['pie', 'wikidata-best-picture'],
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
