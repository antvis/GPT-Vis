import { SeeConfArtwork } from '../../../../app/gallery/seeconf-2026/SeeConfArtwork';
import type { GalleryMetadata, GalleryProps } from '../../types';
import work from './data.json';

export const metadata = {
  title: '乳饮与植物饮品的两项营养',
  description:
    '乳饮料与植物蛋白饮料共12条蛋白质和脂肪记录。蛋白质介于0.6至2.3g/100ml，旺仔奶类饮品最高，六个核桃两类样本最低；脂肪介于0.7至2.6g/100ml，旺仔奶类饮品与六个核桃样本二最高，娃哈哈AD钙奶两类样本最低。数据为2026年11月23日获取的6份标签样本，每100ml计量。',
  author: {
    name: 'Potato',
  },
  tags: ['column', 'china-market-drinks'],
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
