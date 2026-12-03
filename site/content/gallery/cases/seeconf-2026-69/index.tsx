import { SeeConfArtwork } from '../../../../app/gallery/seeconf-2026/SeeConfArtwork';
import type { GalleryMetadata, GalleryProps } from '../../types';
import work from './data.json';

export const metadata = {
  title: '三个国家的抽样年总报酬',
  description:
    '三国开发者抽样年薪均以美元计，美国（n=100）样本分布在5,000至750,000美元，德国（n=100）为70至348,044美元，英国（n=100）为31,982至449,267美元。美国整体位于更高区间，德国出现极低值70美元，英国上限接近45万。三国均从年初有效样本各抽固定100人，非三国均值直接比较。',
  author: {
    name: 'Travel',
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
