import { SeeConfArtwork } from '../../../../app/gallery/seeconf-2026/SeeConfArtwork';
import type { GalleryMetadata, GalleryProps } from '../../types';
import work from './data.json';

export const metadata = {
  title: '最佳影片中的多国合拍',
  description:
    '20部多国合拍片占全部98部样本的约20.4%，不到四分之一；78部单国制作占近八成 dominance。合拍片虽非主体，但在近百年最佳影片中仍保持稳定存在，体现跨国合作传统。',
  author: {
    name: 'ez',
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
