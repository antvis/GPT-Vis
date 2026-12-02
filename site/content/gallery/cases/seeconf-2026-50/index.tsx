import { SeeConfArtwork } from '../../../../app/gallery/seeconf-2026/SeeConfArtwork';
import type { GalleryMetadata, GalleryProps } from '../../types';
import work from './data.json';

export const metadata = {
  title: '账号规模与公开代码推送',
  description:
    '账号数与公开推送数呈正相关，但分布差异显著。美国以3506.4万账号、7227.7万推送居首，中国大陆账号1181.2万但推送仅524.4万，远低于账号相近的巴西（1985.2万推送）。同量级账号地区中，日本（623.6万账号）推送1507.0万，而印度尼西亚（575.3万账号）仅991.5万，显示推送密度分布离散。',
  author: {
    name: '筱雨',
  },
  tags: ['scatter', 'github-open-source'],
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
