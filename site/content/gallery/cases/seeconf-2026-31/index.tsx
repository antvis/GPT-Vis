import { SeeConfArtwork } from '../../../../app/gallery/seeconf-2026/SeeConfArtwork';
import type { GalleryMetadata, GalleryProps } from '../../types';
import work from './data.json';

export const metadata = {
  title: '碳水与热量的关系',
  description:
    '碳水与热量并非简单正相关。样本中可口可乐零度碳水0g热量0kcal，而娃哈哈AD钙奶（标签样本二）以14g碳水达到最高75.287kcal；但六个核桃两款碳水仅3.6-3.7g却含38-40kcal，高于怡宝菊花茶的4.6g碳水19.598kcal。热量还受蛋白质、脂肪等影响，2026-11-23获取的21份标签不足以建立单调关系。',
  author: {
    name: 'interstellarmt',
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
