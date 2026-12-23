import type { GalleryMetadata } from '../../types';

export { default } from './Experiment';

export const metadata = {
  title: '光照不均，为什么背景也被认成了硬币？——基于模糊 C 均值（FCM）的图像分割实验',
  description: '用灰度圆盘模拟一枚硬币。拖动滑块让右侧逐渐变暗，观察只看灰度的算法从哪里开始认错。',
  locale: 'zh',
  author: { name: 'sccotwei', url: 'https://github.com/sccotwei' },
  tags: ['图像分割', 'FCM', '交互实验'],
  sources: [
    { label: '本作品自行生成的 256 × 192 灰度圆盘与固定噪声场（种子 42），均为模拟数据。' },
  ],
} satisfies GalleryMetadata;
