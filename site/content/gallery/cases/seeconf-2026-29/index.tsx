import { SeeConfArtwork } from '../../../../app/gallery/seeconf-2026/SeeConfArtwork';
import type { GalleryMetadata, GalleryProps } from '../../types';
import work from './data.json';

export const metadata = {
  title: 'AI Agent 用户的现成助手',
  description:
    '使用过 AI Agent 的开发者中，最常用的现成助手是 ChatGPT（6807人，81.7%），其次为 GitHub Copilot（5656人）和 Google Gemini（3952人）。Claude Code（3398人）与 Microsoft Copilot（2603人）分列第四、第五。前十名其余选项包括Perplexity、v0.dev、Bolt.new、Lovable.dev、AgentGPT，使用人数从1353人递减至419人。本次分析基于2025年全球自选问卷9875名Agent自报使用者中、回答现成助手题的8332人，为多选计数。',
  author: {
    name: 'mc',
  },
  tags: ['column', 'developer-ai-2025'],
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
