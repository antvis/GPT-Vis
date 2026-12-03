import { SeeConfArtwork } from '../../../../app/gallery/seeconf-2026/SeeConfArtwork';
import type { GalleryMetadata, GalleryProps } from '../../types';
import work from './data.json';

export const metadata = {
  title: '饮品标签上的钠含量',
  description:
    '直接标注钠含量的饮品中，112毫克与0毫克相差最大，跨度达112毫克/100毫升。乳饮料普遍较高，娃哈哈AD钙奶居首，旺仔奶类饮品次之；多数茶饮、碳酸饮料在8至24毫克区间，加多宝凉茶为唯一零钠样本。数值分布极不均匀，偏高值集中于乳饮料与植物蛋白饮料类别，15条为2026年11月23日获取的人工分类互斥样本。',
  author: {
    name: 'clw',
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
