import { SeeConfArtwork } from '../../../../app/gallery/seeconf-2026/SeeConfArtwork';
import type { GalleryMetadata, GalleryProps } from '../../types';
import work from './data.json';

export const metadata = {
  title: 'AI Agent 帮上了哪些忙',
  description:
    '在9875名AI Agent自报当前使用者中，75.81%认为Agent提高工作效率有帮助，75.41%认可缩短任务用时，但仅20.70%认同改善团队协作；改善代码质量认同率也偏低(41.62%)。数据为2025年Stack Overflow全球自报感受，非性能测试。',
  author: {
    name: 'mx',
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
