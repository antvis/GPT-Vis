import { SeeConfArtwork } from '../../../../app/gallery/seeconf-2026/SeeConfArtwork';
import type { GalleryMetadata, GalleryProps } from '../../types';
import work from './data.json';

export const metadata = {
  title: '五部影片与其余样本',
  description:
    '票房前五的影片合计4020268210美元，在全部27部样本中占比约45.8%，与其余22部的4764892833美元接近对半。分母8785161043美元为全部样本票房之和，统计日不同或未注明，金额为名义美元未校正通胀。',
  author: {
    name: 'Brother',
  },
  tags: ['pie', 'chinese-film-gross'],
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
