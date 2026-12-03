import { SeeConfArtwork } from '../../../../app/gallery/seeconf-2026/SeeConfArtwork';
import type { GalleryMetadata, GalleryProps } from '../../types';
import work from './data.json';

export const metadata = {
  title: '开发者日常设备里的操作系统',
  description:
    '参与Stack Overflow 2025全球自选问卷个人操作系统题的31417人中，Windows占比最高达17925人，其次为MacOS的10350人和移动端的Android与Ubuntu。Linux发行版分散于Ubuntu、Linux、Debian等多个选项，合计使用广泛；WSL有5024人使用但独立于Linux计数。各系统使用人数差异显著，头部系统与长尾小众发行版并存，体现开发者群体操作系统的多元选择。样本为2025年全球自选问卷，不推断总体装机率或因果关联。',
  author: {
    name: '关于操作系统的第一个antv卡片',
  },
  tags: ['word-cloud', 'developer-work-life-2025'],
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
