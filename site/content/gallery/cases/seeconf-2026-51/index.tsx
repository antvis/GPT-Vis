import { SeeConfArtwork } from '../../../../app/gallery/seeconf-2026/SeeConfArtwork';
import type { GalleryMetadata, GalleryProps } from '../../types';
import work from './data.json';

export const metadata = {
  title: '三种 AI 模型的共同用户',
  description:
    '16,281名有效受访者中，15,331人至少用过这三种模型中的一种。仅用过GPT对话模型、Claude Sonnet或Gemini Flash的分别为5,492人、911人和608人。GPT用户中，59.1%也用过另外至少一种模型。三种都用过的有2,659人（16.3%），三种都未用过的有950人（5.8%）。数据来自2025年Stack Overflow自选问卷。',
  author: {
    name: 'leo',
  },
  tags: ['venn', 'developer-ai-2025'],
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
