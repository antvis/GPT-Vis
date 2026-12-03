import { SeeConfArtwork } from '../../../../app/gallery/seeconf-2026/SeeConfArtwork';
import type { GalleryMetadata, GalleryProps } from '../../types';
import work from './data.json';

export const metadata = {
  title: '最佳影片的制作足迹',
  description:
    '美国以87部遥遥领先，占本次98部奥斯卡最佳影片样本的主导地位；英国以17部次之。其余13个地区均不超过4部，法国为4部，意大利为3部，中国香港、加拿大、德国各2部，另有9地仅各1部。合拍机制使总计125条关联超过实际片数。',
  author: {
    name: 'Kex',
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
