/**
 * Cue 项目 2026-12-11 压测报告中的混合读场景结果。
 * 两条链路使用相同 JMeter 计划、测试数据基线和 45 秒运行时间。
 */
export const testResults = [
  { path: '直连双后端', vu: 50, samples: 326_740, rps: 7_312.89, p95Ms: 11, errors: 0 },
  { path: '直连双后端', vu: 150, samples: 346_571, rps: 7_760.38, p95Ms: 26, errors: 0 },
  { path: '直连双后端', vu: 300, samples: 358_359, rps: 8_015.72, p95Ms: 56, errors: 0 },
  { path: 'Rocky9 Nginx', vu: 50, samples: 229_392, rps: 5_133.3, p95Ms: 13, errors: 0 },
  { path: 'Rocky9 Nginx', vu: 150, samples: 227_584, rps: 5_095.7, p95Ms: 70, errors: 0 },
  { path: 'Rocky9 Nginx', vu: 300, samples: 233_608, rps: 5_224.38, p95Ms: 114, errors: 0 },
] as const;

export type LoadTestPath = (typeof testResults)[number]['path'];
