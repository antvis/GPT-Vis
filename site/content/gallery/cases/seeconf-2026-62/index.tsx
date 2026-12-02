import { SeeConfArtwork } from '../../../../app/gallery/seeconf-2026/SeeConfArtwork';
import type { GalleryMetadata, GalleryProps } from '../../types';
import work from './data.json';

export const metadata = {
  title: 'AI Agent 帮上了哪些忙',
  description:
    '在9875名自报Agent当前使用者中，提高工作效率与缩短任务用时的同意比例最高，分别为75.81%和75.41%；改善团队协作最低，仅20.70%。加快学习新知识与自动处理重复工作位列其次，约67.81%和69.99%。五级分布显示"改善代码质量"和"改善团队协作"的中立与反对比例明显高于其他项。',
  author: {
    name: '栗嘉男',
  },
  tags: ['radar', 'developer-ai-2025'],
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
