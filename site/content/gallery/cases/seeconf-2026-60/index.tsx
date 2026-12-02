import { SeeConfArtwork } from '../../../../app/gallery/seeconf-2026/SeeConfArtwork';
import type { GalleryMetadata, GalleryProps } from '../../types';
import work from './data.json';

export const metadata = {
  title: '职业开发者的岗位分布',
  description:
    '人数最多的三种岗位依次是全栈开发（11785人）、后端开发（6252人）和软件架构（2274人），三者合计占前十岗位总人数的84.5%。前端开发位列第四（1793人），与前三名差距显著。该分布反映2025年Stack Overflow全球自选问卷中职业开发者的岗位自报情况，非招聘市场需求。',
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
