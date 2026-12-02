import { SeeConfArtwork } from '../../../../app/gallery/seeconf-2026/SeeConfArtwork';
import type { GalleryMetadata, GalleryProps } from '../../types';
import work from './data.json';

export const metadata = {
  title: '所选华语片的全球票房',
  description:
    '在27部样本中，長津湖以902.17百万美元全球票房居首，戰狼2和你好，李煥英分别以870.33百万美元和822.01百万美元位列前三。前12名跨度从902.17百万美元至259.4百万美元，仅3部超800百万美元，显示头部集中度较高。',
  author: {
    name: '徐飞飞',
  },
  tags: ['bar', 'chinese-film-gross'],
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
