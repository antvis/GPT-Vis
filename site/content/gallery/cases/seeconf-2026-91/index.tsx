import { SeeConfArtwork } from '../../../../app/gallery/seeconf-2026/SeeConfArtwork';
import type { GalleryMetadata, GalleryProps } from '../../types';
import work from './data.json';

export const metadata = {
  title: '开发者怎样安排办公',
  description:
    '职业开发者中，完全远程办公者最多，达9722人；到公司办公者4536人，占比显著低于远程。混合办公两类合计超万人，自己决定者3440人。样本为2025年Stack Overflow全球自选问卷职业开发者，28286人有效回答办公方式单选题。',
  author: {
    name: '赵新成',
  },
  tags: ['pie', 'developer-work-life-2025'],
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
