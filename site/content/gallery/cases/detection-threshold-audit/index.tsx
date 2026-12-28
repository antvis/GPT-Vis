import type { GalleryMetadata } from '../../types';

export { default } from './Dashboard';

export const metadata = {
  title: '框检实验室：调高检测阈值，真的会更好吗？',
  description:
    '在五组完全可复现的模拟检测场景中，调节置信度和 IoU 阈值，观察正确检测、漏检和四类误检如何重新分配，并从每个预测框追溯原因。',
  locale: 'zh',
  author: { name: 'ypl120403', url: 'https://github.com/ypl120403' },
  tags: ['计算机视觉', '目标检测', '数据可视化', '交互实验'],
  sources: [
    {
      label:
        '本作品自行构造的固定坐标真值框与模拟预测框；数据见 model.ts。无真实图像或模型推理结果。',
      license: 'CC0-1.0',
    },
  ],
} satisfies GalleryMetadata;
