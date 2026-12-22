import type { GalleryMetadata } from '../../types';

export { LibraryUsage as default } from '../../InteractiveWorks';

export const metadata = {
  title: '图书馆几点人最多？门禁数据里的工作日和周末',
  description:
    '用一所大学健康科学图书馆两年间逐小时的门禁记录，看工作日和周末的进馆人次怎么分布、延长周末开放时间之后有什么变化。',
  author: { name: 'Eureka886', url: 'https://github.com/Eureka886' },
  tags: ['图书馆', '门禁数据', '时间分布', '校园'],
  sources: [
    {
      label:
        'Harmon & Sewell (2024) 论文公开在 OSF 的逐小时门禁计数数据（Laupus Health Sciences Library, East Carolina University）',
      url: 'https://osf.io/6utk7/',
      license: 'CC BY 4.0',
    },
    {
      label:
        '论文：Shifting temporal patterns in physical usage of a health sciences library following the extension of operational hours',
      url: 'https://doi.org/10.5195/jmla.2024.1812',
    },
  ],
} satisfies GalleryMetadata;
