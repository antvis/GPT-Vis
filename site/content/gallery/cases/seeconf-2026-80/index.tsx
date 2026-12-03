import { SeeConfArtwork } from '../../../../app/gallery/seeconf-2026/SeeConfArtwork';
import type { GalleryMetadata, GalleryProps } from '../../types';
import work from './data.json';

export const metadata = {
  title: '开发者日常设备里的操作系统',
  description:
    '在Stack Overflow 2025全球自选问卷的31417名操作系统题有效回答者中，Windows以17925人居首，MacOS和Android分别为10350人和9201人。Linux类系统 entries 分散于Ubuntu8784人、Linux本身5561人、WSL5024人等多个选项。受访者可在电脑、手机、平板多选，故各系统比例并非装机份额，而是使用覆盖面。NixOS1065人、ChromeOS710人等占比较低。',
  author: {
    name: 'dale',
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
