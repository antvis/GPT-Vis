import type { GalleryMetadata } from '../../types';

export { SteamPricing as default } from '../../InteractiveWorks';

export const metadata = {
  title: 'Steam 独立游戏：好口碑集中在哪个价格带？',
  description:
    '分别找出高口碑作品数量最多、达标率最高的价格带，再通过抢先体验、游戏标签与具体游戏案例展开比较。',
  locale: 'zh',
  author: { name: 'Chelics', url: 'https://github.com/Chelics' },
  tags: ['Steam', '独立游戏', '价格', '口碑', '数据分析'],
  sources: [
    {
      label: 'FronkonGames · Steam Games Dataset 固定上游快照',
      url: 'https://huggingface.co/datasets/FronkonGames/steam-games-dataset/tree/3eed06317b32302c0a37137fd2d46d28fefd728b',
      license: 'MIT',
    },
    {
      label: '仓内固定数据快照 snapshot.json.gz',
      url: 'https://github.com/antvis/GPT-Vis/blob/ai/site/content/gallery/cases/steam-indie-pricing/snapshot.json.gz',
    },
    {
      label: '仓内复算脚本 prepare_data.py（同目录附复算说明）',
      url: 'https://github.com/antvis/GPT-Vis/blob/ai/site/content/gallery/cases/steam-indie-pricing/prepare_data.py',
    },
  ],
} satisfies GalleryMetadata;
