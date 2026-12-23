import type { GalleryMetadata } from '../../types';

export { CoffeeGrowth as default } from '../../InteractiveWorks';

export const metadata = {
  title: '营收涨了 72%，靠什么？——连锁咖啡增长的品类来源拆解',
  description:
    '用 2023 年上半年 14.9 万笔咖啡店交易，拆解营收增长 72.3% 的来源：三家门店齐头并进，增长高度集中在咖啡与茶饮两个品类。',
  locale: 'zh',
  author: {
    name: 'man1-dev',
    url: 'https://github.com/man1-dev',
  },
  tags: ['咖啡', '零售', '增长分析', '驾驶舱', '数据分析'],
  sources: [
    {
      label: 'Kaggle · Maven Roasters Coffee Shop Sales 公开数据集（CC0）',
      url: 'https://www.kaggle.com/datasets/agungpambudi/trends-product-coffee-shop-sales-revenue-dataset',
      license: 'CC0-1.0',
    },
    {
      label: '随作品保留的聚合脚本 prepare_data.py 与静态数据 data.ts',
    },
  ],
} satisfies GalleryMetadata;
