import { SeeConfArtwork } from '../../../../app/gallery/seeconf-2026/SeeConfArtwork';
import type { GalleryMetadata, GalleryProps } from '../../types';
import work from './data.json';

export const metadata = {
  title: '两档票房的电影时长',
  description:
    '全球票房1亿美元起的样本为16部，片长分布在99分钟至176分钟之间；票房不足1亿美元的9部片长分布在98分钟至230分钟之间。两组片长范围高度重叠，但高票房组集中在中段(99–142分钟占13部)，低票房组出现171分钟、185分钟及230分钟三个明显偏长的离群值，最低值相近而高值差异显著。',
  author: {
    name: '洛锦',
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
