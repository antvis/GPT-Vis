import { SeeConfArtwork } from '../../../../app/gallery/seeconf-2026/SeeConfArtwork';
import type { GalleryMetadata, GalleryProps } from '../../types';
import work from './data.json';

export const metadata = {
  title: '三种 AI 模型的共同用户',
  description:
    '在Stack Overflow 2025全球自选问卷的16281人模型题有效回答中，三款大模型中单独用过GPT对话模型的人数最多，三项都用过者达2659人。三集合之外另有950人均未使用，显示多数受访开发者已接触至少其中一款。数据为2025年自报样本，不推断总体普及率。',
  author: {
    name: 'sqq',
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
