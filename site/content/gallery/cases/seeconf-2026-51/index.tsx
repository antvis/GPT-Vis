import { SeeConfArtwork } from '../../../../app/gallery/seeconf-2026/SeeConfArtwork';
import type { GalleryMetadata, GalleryProps } from '../../types';
import work from './data.json';

export const metadata = {
  title: '三种 AI 模型的共同用户',
  description:
    '在16,281名有效受访者中，9,508人至少用过这三种模型之一。仅用过GPT对话模型的有7,660人（占比47.0%），仅用过Claude Sonnet的有396人，仅用过Gemini Flash的有2人。三者都用过2,659人（16.3%），意味着约四成GPT用户同时接触过Sonnet或Flash。完全未用此三者的950人占5.8%，显示主流模型高度集中。2025年Stack Overflow全球自选数据。',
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
