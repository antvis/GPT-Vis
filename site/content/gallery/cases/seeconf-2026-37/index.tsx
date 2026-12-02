import { SeeConfArtwork } from '../../../../app/gallery/seeconf-2026/SeeConfArtwork';
import type { GalleryMetadata, GalleryProps } from '../../types';
import work from './data.json';

export const metadata = {
  title: '开源世界的账号版图',
  description:
    '2026年二季度，GitHub开发者账号存量前三大地区为美国（3506.42万）、印度（2901.34万）和中国大陆（1181.17万）。前两名合计超6400万，占前十总量的六成以上；德国与印度尼西亚账号数接近（约575万），存在排名并列可能。本数据为季度末存量快照，不跨期累加。',
  author: {
    name: 'nocte',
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
