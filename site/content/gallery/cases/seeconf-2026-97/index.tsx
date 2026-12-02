import { SeeConfArtwork } from '../../../../app/gallery/seeconf-2026/SeeConfArtwork';
import type { GalleryMetadata, GalleryProps } from '../../types';
import work from './data.json';

export const metadata = {
  title: '五个行业里的开发岗位',
  description:
    '开发者最多的五个行业依次为软件开发、金融科技、医疗健康、互联网与通信和银行与金融服务。各行业岗位分布显示全栈开发在多个行业中占据主导，其中软件开发行业全栈开发人数最多达5580人，显著高于其他行业；其他岗位在软件开发和医疗健康领域分别为4587人和407人，表明岗位多样性较高。',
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
