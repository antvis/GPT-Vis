import { SeeConfArtwork } from '../../../../app/gallery/seeconf-2026/SeeConfArtwork';
import type { GalleryMetadata, GalleryProps } from '../../types';
import work from './data.json';

export const metadata = {
  title: '开源世界的账号版图',
  description:
    '2026年二季度，GitHub开发者账号最多的地区是美国，拥有3506.4239万账号，其次为印度的2901.3416万和中国大陆的1181.1657万。前两名合计超过6400万账号，占前十总量的近63%；欧洲主要国家英国、德国、法国均入围，但账号数不足美国的六分之一。样本范围为已公开地区，含不活跃账号，CN/HK/TW分别列示不代表国籍。',
  author: {
    name: '升姜',
  },
  tags: ['bar', 'github-open-source'],
  sources: [
    {
      label: 'GitHub Innovation Graph · CC0-1.0',
      url: 'https://github.com/github/innovationgraph',
    },
  ],
} satisfies GalleryMetadata;

export default function Gallery(props: GalleryProps) {
  return <SeeConfArtwork work={work} {...props} />;
}
