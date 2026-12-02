import { SeeConfArtwork } from '../../../../app/gallery/seeconf-2026/SeeConfArtwork';
import type { GalleryMetadata, GalleryProps } from '../../types';
import work from './data.json';

export const metadata = {
  title: '最佳影片的类型拼图',
  description:
    '在98部奥斯卡最佳影片样本中，剧情片以84部位居首位，显著领先于其他类型；第二梯队传记电影为21部，战争片和爱情片分别为18部和17部。前12名类型的影片数量均不低于12部，呈现明显的头部集中特征，体现出最佳影片对戏剧冲突与人文叙事的偏好。数据截止2026年11月23日，多国合拍片可跨类型重复计入。',
  author: {
    name: 'ccccc',
  },
  tags: ['word-cloud', 'wikidata-best-picture'],
  sources: [
    {
      label: 'Wikidata · 奥斯卡最佳影片样本 · CC0',
      url: 'https://www.wikidata.org/wiki/Wikidata:Licensing',
    },
  ],
} satisfies GalleryMetadata;

export default function Gallery(props: GalleryProps) {
  return <SeeConfArtwork work={work} {...props} />;
}
