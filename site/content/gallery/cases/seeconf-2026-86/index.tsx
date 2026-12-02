import { SeeConfArtwork } from '../../../../app/gallery/seeconf-2026/SeeConfArtwork';
import type { GalleryMetadata, GalleryProps } from '../../types';
import work from './data.json';

export const metadata = {
  title: '每百毫升的饮品热量',
  description:
    '热量最高的三款依次为娃哈哈AD钙奶（75.287千卡/100毫升）、旺仔奶类饮品（72.897千卡/100毫升）和北冰洋橙汁汽水（49.235千卡/100毫升）。乳饮料占据热量前两名，显著高于果汁、茶饮料等其他类别；12条高能量标签中乳饮料与植物蛋白饮料共6条，能量分布跨度从34至75.287千卡/100毫升，差距超过一倍。数据源自Open Food Facts 2026-11-23版本，经人工核对营养标签，kJ已按4.184换算为千卡。',
  author: {
    name: 'Esan',
  },
  tags: ['bar', 'china-market-drinks'],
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
