import { SeeConfArtwork } from '../../../../app/gallery/seeconf-2026/SeeConfArtwork';
import type { GalleryMetadata, GalleryProps } from '../../types';
import work from './data.json';

export const metadata = {
  title: '中国大陆 GitHub 账号的年度净增',
  description:
    '中国大陆GitHub账号从2020年二季度的628.1702万增至2026年二季度的1181.1657万。这六个同比区间中，2025–2026年的净增最多，为120.3519万；2020–2021年净增114.3201万，次之。2023–2024年净增71.8537万，是六个区间中最少的。',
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
