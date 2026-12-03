import { SeeConfArtwork } from '../../../../app/gallery/seeconf-2026/SeeConfArtwork';
import type { GalleryMetadata, GalleryProps } from '../../types';
import work from './data.json';

export const metadata = {
  title: '开发者怎样安排办公',
  description:
    '在28286名自报职业开发者中，9722人选择远程办公为当前工作方式，占比最高；4536人选择到公司办公，约占16%。两类混合办公合计10588人，略高于纯远程办公。数据来自2025年Stack Overflow全球自选问卷，非随机样本。',
  author: {
    name: 'Yt',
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
