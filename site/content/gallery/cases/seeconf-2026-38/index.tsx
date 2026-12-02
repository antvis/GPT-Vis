import { SeeConfArtwork } from '../../../../app/gallery/seeconf-2026/SeeConfArtwork';
import type { GalleryMetadata, GalleryProps } from '../../types';
import work from './data.json';

export const metadata = {
  title: '开发者日常设备里的操作系统',
  description:
    '在2025年Stack Overflow开发者调查中，31417人回答了个人操作系统使用情况。Windows以17925人居首，MacOS10350人次之，Android9201人第三。Linux发行版中Ubuntu8784人最高，其次是Debian3599人、Arch3070人和Fedora1825人。多选机制下系统类别名可重叠，WSL5024人与Linux5561人antu分开统计，iOS5963人手机与iPadOS2554人平板也分列。小众系统如NixOS1065人和Pop!_OS739人亦有记录。',
  author: {
    name: '牛奶',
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
