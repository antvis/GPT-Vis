import { SeeConfArtwork } from '../../../../app/gallery/seeconf-2026/SeeConfArtwork';
import type { GalleryMetadata, GalleryProps } from '../../types';
import work from './data.json';

export const metadata = {
  title: '碳水与热量的关系',
  description:
    '碳水与热量呈正相关但非绝对。可口可乐零度为0g/100ml、0kcal/100ml的极端例外；北冰洋橙汁汽水碳水最高12.1g/100ml对应49.235kcal/100ml，但盼盼就是桃仅3.9g/100ml、15.774kcal/100ml却高于大窑嘉宾的3.2g/100ml、14.101kcal/100ml，说明蛋白质与脂肪亦贡献热量，数据时段为2026-11-23。',
  author: {
    name: '科普',
  },
  tags: ['scatter', 'china-market-drinks'],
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
