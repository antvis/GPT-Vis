import { SeeConfArtwork } from '../../../../app/gallery/seeconf-2026/SeeConfArtwork';
import type { GalleryMetadata, GalleryProps } from '../../types';
import work from './data.json';

export const metadata = {
  title: '三个地区的 GitHub 账号增长',
  description:
    '2020年一季度至2026年二季度，中国大陆GitHub账号存量从588.50万持续增长至1181.17万，实现翻倍。同期美国从976.31万增至3506.42万，印度从419.43万增至2901.34万，中国大陆增速显著低于美印两地，绝对数量差距持续扩大：2020年中国大陆约为美国60%，2026年降至约34%。',
  author: {
    name: 'github账号增长',
  },
  tags: ['line', 'github-open-source'],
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
