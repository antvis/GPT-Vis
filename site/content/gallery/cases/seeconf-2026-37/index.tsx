import { SeeConfArtwork } from '../../../../app/gallery/seeconf-2026/SeeConfArtwork';
import type { GalleryMetadata, GalleryProps } from '../../types';
import work from './data.json';

export const metadata = {
  title: '开源世界的账号版图',
  description:
    '2026年二季度，GitHub开发者账号存量前三名是美国（3506.42万）、印度（2901.34万）和中国大陆（1181.17万）。美国和印度合计超过6400万，占图中前十地区总量的54.3%。印度尼西亚比德国多3,145个账号，分列第七和第八。数据为季度末存量，不跨期累加。',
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
