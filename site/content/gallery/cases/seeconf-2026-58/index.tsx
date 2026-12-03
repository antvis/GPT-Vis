import { SeeConfArtwork } from '../../../../app/gallery/seeconf-2026/SeeConfArtwork';
import type { GalleryMetadata, GalleryProps } from '../../types';
import work from './data.json';

export const metadata = {
  title: '糖与总碳水，并排看',
  description:
    '13份标注糖含量的饮品标签中，有6份的标示糖含量与总碳水相等。以总碳水减去标示糖含量，康师傅冰红茶（250 mL条目标签）的差值最大，为7.2 g/100 mL；李子园甜牛奶饮品其次，为3.2 g/100 mL。这个差值不能用来判断添加糖含量。数据为2026-11-23的标签样本。',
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
