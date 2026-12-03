import { SeeConfArtwork } from '../../../../app/gallery/seeconf-2026/SeeConfArtwork';
import type { GalleryMetadata, GalleryProps } from '../../types';
import work from './data.json';

export const metadata = {
  title: '开源世界的账号版图',
  description:
    '2026年二季度，GitHub开发者账号最多的三个地区是美国（3506.42万）、印度（2901.34万）和中国大陆（1181.17万）。美国和印度占图中前十地区总量的54.3%。欧洲入围的三个国家中，英国的账号数略高于美国的六分之一，德国和法国则低于六分之一。数据涵盖已公开地区的账号，含不活跃账号，不代表用户国籍。',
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
