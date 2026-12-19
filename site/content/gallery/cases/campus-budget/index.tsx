import type { GalleryMetadata } from '../../types';
import Ledger from './Ledger';

export const metadata = {
  title: '大学生生活费：一个月的预算，周末花掉了多少？',
  description:
    '用一份模拟校园账本拆解工作日和周末的日均开销，试算怎样把月支出控制在 1,500 元以内。',
  author: { name: 'yanmuuuu', url: 'https://github.com/yanmuuuu' },
  tags: ['校园生活', '消费分析', '预算'],
  sources: [
    {
      label: '自制模拟数据：一名虚拟大学生 2026 年 6 月的逐日分类支出，按星期划分，不调整节假日。',
    },
  ],
} satisfies GalleryMetadata;

export default Ledger;
