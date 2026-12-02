import { SeeConfArtwork } from '../../../../app/gallery/seeconf-2026/SeeConfArtwork';
import type { GalleryMetadata, GalleryProps } from '../../types';
import work from './data.json';

export const metadata = {
  title: '最佳影片的制作足迹',
  description:
    '美国以87部遥遥领先，占可统计关联的绝大多数；英国以17部居第二，其余13地合计仅21部。合拍片中中国香港参与2部，中华人民共和国仅1部。全部15个制作地中，12地涉及电影数不足3部，呈现高度集中于英语国家的分布特征。',
  author: {
    name: 'zzy',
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
