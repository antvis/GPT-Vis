import { SeeConfArtwork } from '../../../../app/gallery/seeconf-2026/SeeConfArtwork';
import type { GalleryMetadata, GalleryProps } from '../../types';
import work from './data.json';

export const metadata = {
  title: '五个行业里的开发岗位',
  description:
    '图中五个行业按样本数从高到低依次是软件开发、金融科技、互联网与通信、医疗健康和银行与金融服务，合计20,127条记录。全栈开发在五个行业中均位居前两类。软件开发、医疗健康和银行与金融服务列出了桌面与企业应用，金融科技则列出了前端开发。',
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
