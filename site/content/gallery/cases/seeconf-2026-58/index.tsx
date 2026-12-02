import { SeeConfArtwork } from '../../../../app/gallery/seeconf-2026/SeeConfArtwork';
import type { GalleryMetadata, GalleryProps } from '../../types';
import work from './data.json';

export const metadata = {
  title: '糖与总碳水，并排看',
  description:
    '标糖的13份饮品中，糖与总碳水的差值范围从0到7.2g/100ml不等。两者完全相等的有7份（如可口可乐零度、脉动维生素饮料），差值最大的是李子园甜牛奶饮品（4.9 vs 1.7g/100ml），其次是康师傅冰红茶（250ml条目标签）（9.7 vs 2.5g/100ml）。差值反映配方中添加糖以外的其他碳水化合物（如淀粉、膳食纤维等）含量差异，2026-11-23样本数据。',
  author: {
    name: 'stella',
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
