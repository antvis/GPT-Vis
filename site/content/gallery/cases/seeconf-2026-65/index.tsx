import { SeeConfArtwork } from '../../../../app/gallery/seeconf-2026/SeeConfArtwork';
import type { GalleryMetadata, GalleryProps } from '../../types';
import work from './data.json';

export const metadata = {
  title: '职业开发者的岗位分布',
  description:
    '全栈开发11785人、后端开发6252人、软件架构2274人是人数最多的三种岗位，三者合计占有效基数33686人的61.3%。',
  author: {
    name: '程序员的岗位分布',
  },
  tags: ['bar', 'developer-work-life-2025'],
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
