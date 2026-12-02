import { SeeConfArtwork } from '../../../../app/gallery/seeconf-2026/SeeConfArtwork';
import type { GalleryMetadata, GalleryProps } from '../../types';
import work from './data.json';

export const metadata = {
  title: '五种办公方式的抽样满意度',
  description:
    '五种办公方式各抽取100名开发者的JobSat满意度分布显示：全远程办公者总体规模最大为7908人，0至10分的个体满意度的具体数值可见于查询结果。抽样范围内，远程办公（n=100）和混合·比较灵活（n=100）组出现10分的高满意度记录，而到公司办公（n=100）与混合·主要到公司（n=100）组亦包含0分的低满意度个案，各组分布需查看完整500行数据。',
  author: {
    name: '中会',
  },
  tags: ['boxplot', 'developer-work-life-2025'],
  sources: [
    {
      label: 'Stack Overflow Developer Survey 2025 · Stack Exchange Inc. · ODbL 1.0 / DbCL 1.0',
      url: 'https://survey.stackoverflow.co/2025/',
    },
  ],
} satisfies GalleryMetadata;

export default function Gallery(props: GalleryProps) {
  return <SeeConfArtwork work={work} {...props} />;
}
