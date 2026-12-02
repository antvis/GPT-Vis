import { SeeConfArtwork } from '../../../../app/gallery/seeconf-2026/SeeConfArtwork';
import type { GalleryMetadata, GalleryProps } from '../../types';
import work from './data.json';

export const metadata = {
  title: '开发者怎样安排办公',
  description:
    '职业开发者中9722人纯远程办公，4536人固定到公司办公，另有11092人采用两种混合模式。完全不进公司者占有效样本34.4%，固定通勤者仅16.0%，87.5%的开发者原则上不必每日到岗。28286名有效受访者来自2025年Stack Overflow全球自选问卷。',
  author: {
    name: '未来工作模式',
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
