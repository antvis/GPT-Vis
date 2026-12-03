import { SeeConfArtwork } from '../../../../app/gallery/seeconf-2026/SeeConfArtwork';
import type { GalleryMetadata, GalleryProps } from '../../types';
import work from './data.json';

export const metadata = {
  title: '最佳影片的制作足迹',
  description:
    '美国以87部参与制作遥遥领先，占比最高；英国以17部位居第二，但与美国差距显著。其余13地参与均不足5部，其中中国香港与加拿大、德国各有2部，菲律宾、澳大利亚、比利时等9地仅各有1部，分布高度集中于好莱坞主导的制作体系。',
  author: {
    name: 'Demo',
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
