import { SeeConfArtwork } from '../../../../app/gallery/seeconf-2026/SeeConfArtwork';
import type { GalleryMetadata, GalleryProps } from '../../types';
import work from './data.json';

export const metadata = {
  title: '五个行业里的开发岗位',
  description:
    '按样本数排序，前五个行业是软件开发、金融科技（1,523人）、互联网与通信（1,296人）、医疗健康和银行与金融服务。全栈开发在五个行业中都位居人数最多的两类，在软件开发行业有5,580人。互联网与通信的“其他岗位”有472人，占该行业图示人数的36.4%。',
  author: {
    name: '木木',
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
