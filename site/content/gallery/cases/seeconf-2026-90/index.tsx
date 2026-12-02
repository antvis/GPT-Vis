import { SeeConfArtwork } from '../../../../app/gallery/seeconf-2026/SeeConfArtwork';
import type { GalleryMetadata, GalleryProps } from '../../types';
import work from './data.json';

export const metadata = {
  title: '三类华语片的票房分布',
  description:
    '本次27部华语片中，动作片8部全球票房跨度最大，从10.79百万美元到870.33百万美元；喜剧电影仅4部，最高686.26百万美元；剧情片12部数量最多但单片票房偏低，最低仅0.05百万美元，最高589百万美元。三级类型票房差距显著，动作片头部效应最强。',
  author: {
    name: '亦敏',
  },
  tags: ['boxplot', 'chinese-film-gross'],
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
