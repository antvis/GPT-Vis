import { SeeConfArtwork } from '../../../../app/gallery/seeconf-2026/SeeConfArtwork';
import type { GalleryMetadata, GalleryProps } from '../../types';
import work from './data.json';

export const metadata = {
  title: '五个行业里的开发岗位',
  description:
    '开发者最多的五个行业依次为软件开发、互联网与通信、金融科技、医疗健康和银行与金融服务。其中全栈开发在四个行业中位列第一或第二，后端开发普遍进入前四；软件开发行业规模最大，全栈开发人数达5580人，显著高于其他行业。互联网与通信的"其他岗位"占比最高，达到472人。本数据覆盖Stack Overflow 2025自选问卷职业开发者样本，各行业前四岗位加其他归类呈现。',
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
