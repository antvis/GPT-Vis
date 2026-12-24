export type ChartLocale = 'en-US' | 'zh-CN';

export const resolveChartLocale = (locale?: string): ChartLocale =>
  locale?.toLowerCase().startsWith('zh') ? 'zh-CN' : 'en-US';

/** Bullet series names are shared by the color scale, legend and tooltip. */
export function getBulletMetricNames(locale?: string) {
  return resolveChartLocale(locale) === 'zh-CN'
    ? { actual: '实际值', target: '目标', range: '区间' }
    : { actual: 'Actual', target: 'Target', range: 'Range' };
}
