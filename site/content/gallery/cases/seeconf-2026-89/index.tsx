import { SeeConfArtwork } from '../../../../app/gallery/seeconf-2026/SeeConfArtwork';
import type { GalleryMetadata, GalleryProps } from '../../types';
import work from './data.json';

export const metadata = {
  title: '预算与全球票房',
  description:
    '这11部有预算记录的华语片中，预算分布为12至200百万美元，全球票房分布为10.79至902.17百万美元。多数影片如《长津湖》《你好，李焕英》《哪吒之魔童降世》《流浪地球》的票房显著高于预算；但《头文字D》票房仅10.79百万美元，低于其12百万美元预算，为唯一票房低于预算的例外。样本为1993—2024年间27部人工选择华语片中的子集，金额均为名义美元未校正通胀。',
  author: {
    name: 'MG',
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
