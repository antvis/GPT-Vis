import { SeeConfArtwork } from '../../../../app/gallery/seeconf-2026/SeeConfArtwork';
import type { GalleryMetadata, GalleryProps } from '../../types';
import work from './data.json';

export const metadata = {
  title: '开发者怎样安排办公',
  description:
    '在28286名职业开发者有效样本中，远程办公以9722人居首，占三成以上；到公司办公仅4536人，不足纯远程的一半。混合·主要到公司和混合·比较灵活合计10588人，反映混合模式仍较普遍。Stack Overflow 2025开发者自选问卷数据显示，完全固定到岗的开发者为少数，多数已实现远程或弹性办公。',
  author: {
    name: '嗯',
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
