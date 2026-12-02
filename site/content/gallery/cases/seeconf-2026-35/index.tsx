import { SeeConfArtwork } from '../../../../app/gallery/seeconf-2026/SeeConfArtwork';
import type { GalleryMetadata, GalleryProps } from '../../types';
import work from './data.json';

export const metadata = {
  title: 'AI Agent 帮上了哪些忙',
  description:
    '用过AI Agent的人中，75.81%同意其提高工作效率，75.41%认同缩短任务用时，而改善团队协作获同意比例最低仅20.70%。加快学习新知识与自动处理重复工作分别以67.81%和69.99%位居中上；改善代码质量41.62%和解决复杂问题54.30%认可度偏低，且后两者持中立或反对意见者占比显著更高。各项有效答题人数介于8720至8908人之间。',
  author: {
    name: 'cc',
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
