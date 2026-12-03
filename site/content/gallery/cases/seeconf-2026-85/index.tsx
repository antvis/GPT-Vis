import { SeeConfArtwork } from '../../../../app/gallery/seeconf-2026/SeeConfArtwork';
import type { GalleryMetadata, GalleryProps } from '../../types';
import work from './data.json';

export const metadata = {
  title: '一百千卡里的蛋白质',
  description:
    '同样100千卡，这批乳饮料和植物蛋白饮料可提供蛋白质1.33至3.16克。乳饮料普遍更高：旺仔奶类饮品达3.16克/100千卡，李子园甜牛奶饮品和娃哈哈AD钙奶约2.6至2.9克/100千卡；植物蛋白饮料六个核桃两个版本仅1.49至1.57克/100千卡。样本为2026年11月获取的6份标签，不代表品牌全线。',
  author: {
    name: '归海',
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
