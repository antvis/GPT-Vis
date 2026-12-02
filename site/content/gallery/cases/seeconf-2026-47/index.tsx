import { SeeConfArtwork } from '../../../../app/gallery/seeconf-2026/SeeConfArtwork';
import type { GalleryMetadata, GalleryProps } from '../../types';
import work from './data.json';

export const metadata = {
  title: '公司规模与办公方式',
  description:
    '大公司（万人及以上）的远程办公占比26.5%与中小公司差异不大，但混合·主要到公司比例达24.7%高于小公司；自由职业者远程办公比例最高64.5%，而自己决定选项在单人公司中17.6%显著高于其他组。整体样本26,593人中，远程办公在20—99人公司34.1%和不到20人公司39.5%均较突出，500—999人公司的混合·比较灵活比例20.5%为各组最高。',
  author: {
    name: '我的作品',
  },
  tags: ['sankey', 'developer-work-life-2025'],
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
