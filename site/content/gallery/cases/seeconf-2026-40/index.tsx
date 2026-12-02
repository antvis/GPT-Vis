import { SeeConfArtwork } from '../../../../app/gallery/seeconf-2026/SeeConfArtwork';
import type { GalleryMetadata, GalleryProps } from '../../types';
import work from './data.json';

export const metadata = {
  title: '五个行业里的开发岗位',
  description:
    '开发者最多的五个行业依次为软件开发、金融科技、医疗健康、互联网与通信、银行与金融服务，共计1296条可统计样本。全栈开发在五个行业中均为人数最多的岗位之一，后端开发和软件架构也普遍进入前四；仅金融科技和银行与金融服务的前四岗位包含桌面与企业应用或前端开发，呈现差异化分布。',
  author: {
    name: '飞旭',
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
