import { SeeConfArtwork } from '../../../../app/gallery/seeconf-2026/SeeConfArtwork';
import type { GalleryMetadata, GalleryProps } from '../../types';
import work from './data.json';

export const metadata = {
  title: '一百千卡里的蛋白质',
  description:
    '在同样100千卡条件下，这批6份乳饮料和植物蛋白饮料标签的蛋白质含量分布在1.33至3.16克/100千卡区间。3.16克/100千卡最高，来自旺仔奶类饮品；1.33克/100千卡最低，来自娃哈哈AD钙奶（标签样本二）。六个核桃两款样本因energy_kcal_100ml差异（38.24与40.39），蛋白质/热量之比分别为1.57与1.49克/100千卡，体现同产品不同标签版本的热量标注差异。数据来源Open Food Facts 2026-11-23，6份标签由Sive逐张核对，不代表品牌全线配方。',
  author: {
    name: '珊珊',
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
