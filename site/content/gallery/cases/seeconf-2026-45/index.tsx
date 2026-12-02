import { SeeConfArtwork } from '../../../../app/gallery/seeconf-2026/SeeConfArtwork';
import type { GalleryMetadata, GalleryProps } from '../../types';
import work from './data.json';

export const metadata = {
  title: '搭建 AI Agent 的常用工具',
  description:
    '2025年Stack Overflow全球自选问卷中，AI Agent框架使用人数最多的是Ollama，有1,921人，占比超半数；其次为LangChain的1,239人与LangGraph的608人。前十框架使用人数形成明显梯队，后十名如Martian的66人和lyzr的58人则差距显著。全部19个返回结果均来自本次有效回答的3,760名Agent使用者，未纳入未填写框架的自报使用者。',
  author: {
    name: 'Janger',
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
