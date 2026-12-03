import { SeeConfArtwork } from '../../../../app/gallery/seeconf-2026/SeeConfArtwork';
import type { GalleryMetadata, GalleryProps } from '../../types';
import work from './data.json';

export const metadata = {
  title: '饮品标签里的碳水分布',
  description:
    '21份饮品标签的每100毫升碳水为0至14克，多数落在3.2至9.7克之间。娃哈哈AD钙奶（标签样本二）的碳水最高，为14克；仅1份标签标为零碳水。7.8克出现两次，其余数值各出现一次。标签于2026-11-23取自Open Food Facts并经Sive人工核对，不代表品牌全部产品或当前配方。',
  author: {
    name: 'interstellar',
  },
  tags: ['histogram', 'china-market-drinks'],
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
