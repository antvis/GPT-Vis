import { SeeConfArtwork } from '../../../../app/gallery/seeconf-2026/SeeConfArtwork';
import type { GalleryMetadata, GalleryProps } from '../../types';
import work from './data.json';

export const metadata = {
  title: '开发者用过的 AI 模型',
  description:
    '这份问卷中，开发者用过人数最多的三个AI模型依次是GPT 对话模型（13424人）、Claude Sonnet（7063人）和Gemini Flash（5823人），三者合计已覆盖绝大多数当前使用者。样本来自Stack Overflow 2025全球自选问卷，模型使用题有效基数为16281人，OpenAI 推理模型（5716人）与Gemini Pro（4221人）位列第四、第六，显示OpenAI和Google系模型占据主导地位，但DeepSeek R（3848人）作为非美系模型也进入前十。',
  author: {
    name: '孙',
  },
  tags: ['bar', 'developer-ai-2025'],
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
