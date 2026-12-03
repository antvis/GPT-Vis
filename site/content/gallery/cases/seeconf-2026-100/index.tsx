import { SeeConfArtwork } from '../../../../app/gallery/seeconf-2026/SeeConfArtwork';
import type { GalleryMetadata, GalleryProps } from '../../types';
import work from './data.json';

export const metadata = {
  title: '预算与全球票房',
  description:
    '11部有预算记录的华语片中，200百万美元预算的長津湖获最高票房，12百万美元预算的头文字D票房最低仅10.79百万美元。预算与票房无固定正比关系：臥虎藏龍以15百万美元低成本获213.5百万美元回报，而116.63百万美元预算的唐人街探案3票房不及59百万美元预算的你好，李煥英。2026-11-23数据，名义美元未校正通胀。',
  author: {
    name: 'savifar',
  },
  tags: ['scatter', 'chinese-film-gross'],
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
