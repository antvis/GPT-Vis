import { SeeConfArtwork } from '../../../../app/gallery/seeconf-2026/SeeConfArtwork';
import type { GalleryMetadata, GalleryProps } from '../../types';
import work from './data.json';

export const metadata = {
  title: '碳水与热量的关系',
  description:
    '这21份标签中，娃哈哈AD钙奶（标签样本二）的碳水最高，为14 g/100 mL，热量为75.287 kcal/100 mL。两份六个核桃标签的碳水分别为3.6和3.7 g/100 mL，低于怡宝菊花茶的4.6 g/100 mL，热量却更高：38.241和40.392 kcal/100 mL，对比19.598 kcal/100 mL。这些标签取自2026-11-23的样本。',
  author: {
    name: '科普',
  },
  tags: ['scatter', 'china-market-drinks'],
  sources: [
    {
      label: 'Open Food Facts 及其贡献者 · 标签整理：Sive · ODbL / DbCL',
      url: 'https://world.openfoodfacts.org/',
    },
  ],
} satisfies GalleryMetadata;

export default function Gallery(props: GalleryProps) {
  return <SeeConfArtwork work={work} {...props} />;
}
