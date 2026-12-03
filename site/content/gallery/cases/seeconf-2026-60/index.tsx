import { SeeConfArtwork } from '../../../../app/gallery/seeconf-2026/SeeConfArtwork';
import type { GalleryMetadata, GalleryProps } from '../../types';
import work from './data.json';

export const metadata = {
  title: '职业开发者的岗位分布',
  description:
    '人数最多的三类岗位是全栈开发（11,785人）、后端开发（6,252人）和软件架构（2,274人）。三类合计20,311人，占图中十类岗位总人数（28,532人）的71.2%。前端开发以1,793人位居第四。数据来自2025年Stack Overflow自选问卷的岗位自报，不代表招聘需求。',
  author: {
    name: '韶音的分析',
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
