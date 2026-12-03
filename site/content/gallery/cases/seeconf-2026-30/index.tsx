import { SeeConfArtwork } from '../../../../app/gallery/seeconf-2026/SeeConfArtwork';
import type { GalleryMetadata, GalleryProps } from '../../types';
import work from './data.json';

export const metadata = {
  title: 'AI 编程中最常见的困扰',
  description:
    '当前AI使用者中，18584人（74.9%）认为答案差一点才对是最大困扰，其次是调试反而更费时的12043人。对自己解题没信心（5744人）和难理解生成的代码（4266人）占比更低。四项困扰可并存，数据来自Stack Overflow 2025全球自选问卷24,827名当前AI使用者子样本。',
  author: {
    name: '不如怀念',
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
