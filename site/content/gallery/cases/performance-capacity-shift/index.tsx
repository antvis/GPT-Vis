import type { GalleryMetadata } from '../../types';

export { PerformanceCapacityShift as default } from './PerformanceCapacityShift';

export const metadata = {
  title: 'VU 增加六倍，吞吐为什么几乎不变？',
  description:
    '以 Cue Java 演出票务与社区平台为例，用同一份 JMeter 计划对照直连双后端与 Rocky9 Nginx 链路，观察 50、150、300 VU 下的吞吐量和 P95 延迟，并说明这组数据能回答什么、不能证明什么。',
  author: { name: 'Landelos1', url: 'https://github.com/Landelos1' },
  tags: ['压测', 'JMeter', '后端性能', '延迟', '吞吐量'],
  sources: [
    {
      label: 'Cue 项目自采 JMeter 压测结果（2026-12-11；两条请求链路，各 50、150、300 VU，45 秒）',
      url: 'https://github.com/Landelos1/Cue',
    },
  ],
} satisfies GalleryMetadata;
