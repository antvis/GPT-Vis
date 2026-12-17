import type { GalleryMetadata } from '../../types';

export { default } from './Report';

export const metadata = {
  title: '同一个秋天，三种温度与雨的节奏：京沪穗秋季气候观察',
  description:
    '基于 Open-Meteo 2026 年 9—11 月逐日数据，比较北京、上海、广州的降温轨迹、降水集中程度和干爽温和日：北京最早转冷，上海雨水最多，广州的舒适秋天来得最晚。',
  locale: 'zh',
  author: { name: 'DoubleCore', url: 'https://github.com/DoubleCore' },
  tags: ['天气', '气候', '城市', '北京', '上海', '广州', '数据叙事'],
  sources: [
    {
      label:
        'Open-Meteo Historical Weather API（2026-09-01 至 2026-11-30，Asia/Shanghai；原始响应与派生指标随作品保存）',
      url: 'https://archive-api.open-meteo.com/v1/archive?latitude=39.9042%2C31.2304%2C23.1291&longitude=116.4074%2C121.4737%2C113.2644&start_date=2026-09-01&end_date=2026-11-30&daily=weather_code%2Ctemperature_2m_max%2Ctemperature_2m_min%2Ctemperature_2m_mean%2Cprecipitation_sum%2Crain_sum&timezone=Asia%2FShanghai',
      license: 'CC BY 4.0',
    },
    {
      label:
        '署名：Weather data by Open-Meteo.com（CC BY 4.0）。原始 JSON 快照、SHA-256、逐日与月度派生指标、复算脚本均随本作品 data/ 目录保存',
      url: 'https://open-meteo.com/en/licence',
    },
  ],
} satisfies GalleryMetadata;
