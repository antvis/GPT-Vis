import { SeeConfArtwork } from '../../../../app/gallery/seeconf-2026/SeeConfArtwork';
import type { GalleryMetadata, GalleryProps } from '../../types';
import work from './data.json';

export const metadata = {
  title: '饮品标签里的碳水分布',
  description:
    '21份饮品标签的每100毫升碳水分布于0至14克。多数样本集中在3.2至9.7克区间，其中7.8克出现两次为唯一并列值，仅1份标签显示零碳水，最高值14克为椰树牌椰汁。数据来源于2026-11-23获取的Open Food Facts及Sive人工核对标签，不代表品牌全线或当前所有配方。',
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
