import { SeeConfArtwork } from '../../../../app/gallery/seeconf-2026/SeeConfArtwork';
import type { GalleryMetadata, GalleryProps } from '../../types';
import work from './data.json';

export const metadata = {
  title: '三类饮品的热量差别',
  description:
    '这批样本中，茶饮料（n=8）热量分布为19.6至39.4千卡/100ml，汽水（n=3）跨度最大、0至49.2千卡/100ml，含零热量样本；乳饮料（n=4）整体最高、34.2至75.3千卡/100ml。三类最低值差异约15至34千卡/100ml，最高值相差可达36千卡/100ml以上。',
  author: {
    name: '哈哈',
  },
  tags: ['boxplot', 'china-market-drinks'],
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
