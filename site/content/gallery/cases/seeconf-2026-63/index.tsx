import { SeeConfArtwork } from '../../../../app/gallery/seeconf-2026/SeeConfArtwork';
import type { GalleryMetadata, GalleryProps } from '../../types';
import work from './data.json';

export const metadata = {
  title: '中国大陆 GitHub 账号的年度净增',
  description:
    '2020年二季度，中国大陆 GitHub 账号存量为628.1702万。此后六年间，年度同比净增波动变化：2020→2021年净增最高达114.3201万，2023→2024年最低为71.8537万，2025→2026年回升至120.3519万。2026年二季度存量累计至1181.1657万，类别名覆盖完整的存量时点与年度净增，单位均为万。',
  author: {
    name: 'Z微',
  },
  tags: ['waterfall', 'github-open-source'],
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
