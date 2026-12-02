import { SeeConfArtwork } from '../../../../app/gallery/seeconf-2026/SeeConfArtwork';
import type { GalleryMetadata, GalleryProps } from '../../types';
import work from './data.json';

export const metadata = {
  title: '年代与全球票房档位',
  description:
    '在27部样本中，全球票房过亿美元的华语片共18部。按年代分布：2010年代11部最多，2020年代4部，2000年代3部。无1990年代影片过亿。1990年代仅1部不足千万美元；2010年代档位分布最均衡，同时含各档影片。',
  author: {
    name: '强子',
  },
  tags: ['sankey', 'chinese-film-gross'],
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
