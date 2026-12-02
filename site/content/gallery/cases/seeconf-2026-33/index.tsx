import { SeeConfArtwork } from '../../../../app/gallery/seeconf-2026/SeeConfArtwork';
import type { GalleryMetadata, GalleryProps } from '../../types';
import work from './data.json';

export const metadata = {
  title: '三种 AI 模型的共同用户',
  description:
    '在三款模型中，16281人的有效样本里，13424人用过GPT对话模型，7063人用过Claude Sonnet，5823人用过Gemini Flash；三者都用过的有2659人。仅用过其中一款的相对少，大量受访者同时使用多款模型，950人三款都未使用。',
  author: {
    name: 'Webb',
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
