import { SeeConfArtwork } from '../../../../app/gallery/seeconf-2026/SeeConfArtwork';
import type { GalleryMetadata, GalleryProps } from '../../types';
import work from './data.json';

export const metadata = {
  title: '收费景点报价中位数比较',
  description:
    '在收费且正报价的景点中，西藏收费景点报价中位数最高为150元，中国澳门以135.5元次之，青海108元列第三，显著高于浙江103.5元和吉林98元等东部省份。前十组样本量均在38至76条之间，数据来源于历史记录非当前门票价格，且未涵盖全体地区。',
  author: {
    name: '余泽',
  },
  tags: ['bar', 'tourism-attractions'],
  sources: [
    {
      label: '旅游景点样本 · Kaggle tour123',
      url: 'https://www.kaggle.com/datasets/jyxhttp/tour123',
    },
  ],
} satisfies GalleryMetadata;

export default function Gallery(props: GalleryProps) {
  return <SeeConfArtwork work={work} {...props} />;
}
