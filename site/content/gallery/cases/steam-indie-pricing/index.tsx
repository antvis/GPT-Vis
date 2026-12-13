import type { GalleryMetadata } from '../../types';

export { default } from './Report';

export const metadata = {
  title: 'Steam 独立游戏：好口碑集中在哪个价格带？',
  description:
    '从 Terraria、Dead Cells 等游戏出发，比较不同价格带的高口碑比例，再看看抢先体验和游戏标签带来的差异。',
  locale: 'zh',
  author: { name: 'Steam 数据观察' },
  showByline: false,
  tags: ['Steam', '独立游戏', '价格', '口碑', '数据分析'],
  sources: [
    {
      label: 'FronkonGames · Steam Games Dataset（作者发布的 Hugging Face 快照）',
      url: 'https://huggingface.co/datasets/FronkonGames/steam-games-dataset',
      license: 'MIT',
    },
  ],
} satisfies GalleryMetadata;
