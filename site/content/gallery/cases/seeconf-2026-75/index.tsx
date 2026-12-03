import { SeeConfArtwork } from '../../../../app/gallery/seeconf-2026/SeeConfArtwork';
import type { GalleryMetadata, GalleryProps } from '../../types';
import work from './data.json';

export const metadata = {
  title: '开发者怎样安排办公',
  description:
    '28,286名有效受访者中，远程办公有9,722人，到公司办公有4,536人，另有3,440人可自行决定。两类混合办公合计10,588人，其中5,622人主要到公司、4,966人安排较灵活。除“到公司办公”外，其他类别合计占84.0%。图中是2025年Stack Overflow自选问卷的办公安排，没有统计实际到岗频率。',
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
