import { SeeConfArtwork } from '../../../../app/gallery/seeconf-2026/SeeConfArtwork';
import type { GalleryMetadata, GalleryProps } from '../../types';
import work from './data.json';

export const metadata = {
  title: '搭建 AI Agent 的常用工具',
  description:
    '2025年Stack Overflow全球自选问卷中，3,760名自报Agent使用者里，Ollama以1,921人居首，占比过半；LangChain（1,239人）与LangGraph（608人）分列二三位，形成明显头部梯队。第4至10位工具使用人数降至570人以下，Martian与lyzr仅以66人和58人入围前19，尾部差距悬殊。本题为单题有效回答，未涉及工具组合使用或质量评价。',
  author: {
    name: '北极星',
  },
  tags: ['word-cloud', 'developer-ai-2025'],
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
