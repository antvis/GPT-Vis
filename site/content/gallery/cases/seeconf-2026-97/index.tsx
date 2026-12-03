import { SeeConfArtwork } from '../../../../app/gallery/seeconf-2026/SeeConfArtwork';
import type { GalleryMetadata, GalleryProps } from '../../types';
import work from './data.json';

export const metadata = {
  title: '五个行业里的开发岗位',
  description:
    '开发者人数最多的五个行业依次是软件开发、金融科技、互联网与通信、医疗健康和银行与金融服务。全栈开发在五个行业中均位居前两类，其中软件开发行业人数最多，为5,580人。其他岗位在软件开发和医疗健康中分别有4,587人和407人。',
  author: {
    name: '白瑾',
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
