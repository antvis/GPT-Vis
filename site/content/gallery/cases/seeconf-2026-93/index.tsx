import { SeeConfArtwork } from '../../../../app/gallery/seeconf-2026/SeeConfArtwork';
import type { GalleryMetadata, GalleryProps } from '../../types';
import work from './data.json';

export const metadata = {
  title: '五个行业里的开发岗位',
  description:
    '开发者最多的五个行业中，软件开发行业以5580人的全栈开发岗位居首，其次是金融科技的482人和互联网与通信的373人。各行业前四岗位多为全栈开发、后端开发、软件架构等技术方向，"其他岗位"在软件开发和医疗健康行业中占比显著。数据来自2025年Stack Overflow自选问卷，样本范围为职业开发者有效回答。',
  author: {
    name: 'simenmen',
  },
  tags: ['treemap', 'developer-work-life-2025'],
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
