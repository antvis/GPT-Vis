# 数据来源与复现

## 来源

- 提供方：Open-Meteo，Historical Weather API（archive-api.open-meteo.com）。
- 请求日期：2026-12-04（Asia/Shanghai）。
- 请求区间：2026-09-01 至 2026-11-30，`timezone=Asia/Shanghai`。
- 位置：北京（请求坐标 39.9042, 116.4074）、上海（31.2304, 121.4737）、广州（23.1291, 113.2644）。
- 每日字段：`weather_code`、`temperature_2m_max`、`temperature_2m_min`、`temperature_2m_mean`、`precipitation_sum`、`rain_sum`。
- 许可：Open-Meteo API 数据按 [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) 提供，署名 [Weather data by Open-Meteo.com](https://open-meteo.com/)；许可说明见 https://open-meteo.com/en/licence 。
- 原始响应：`open-meteo-2026-autumn.json`，为上述三坐标按 Open-Meteo 多位置请求返回的 JSON 数组，未改写数值。

完整请求 URL：

```text
https://archive-api.open-meteo.com/v1/archive?latitude=39.9042,31.2304,23.1291&longitude=116.4074,121.4737,113.2644&start_date=2026-09-01&end_date=2026-11-30&daily=weather_code,temperature_2m_max,temperature_2m_min,temperature_2m_mean,precipitation_sum,rain_sum&timezone=Asia%2FShanghai
```

## 指标定义

- 秋季均温：91 天 `temperature_2m_mean` 的算术平均。
- 累计降水：91 天 `precipitation_sum` 之和。
- 雨日：日降水量至少 1 mm；本文阈值下，日降水量至少 10 mm 记为「大雨日」（用于同口径城市对比，非气象部门暴雨/大雨分级）。
- 干爽温和日：日平均气温在 18–26°C（含边界），且日降水量不足 1 mm。它是本作品的简化统计指标，不是气象入秋标准，也不是包含湿度、风速、日照的人体舒适度模型。
- 最大三日降水占比：每城秋季降水量最大的三天之和除以该城全季降水量。
- 温度折线：截至当日（含）最近 7 天日平均气温的算术平均；前 6 天没有完整窗口，故从 9 月 7 日开始。

## 复算

在作品根目录运行（脚本只读取同目录的 `open-meteo-2026-autumn.json`）：

```bash
python3 data/derive_metrics.py
```

脚本只使用 Python 标准库，校验 91 天日期完整性及字段非空，然后重新生成 `metrics.json`。`metrics.json` 同时保存原始文件的 SHA-256，便于核对快照。

网格值来自再分析/模式网格而非城市气象站实测，可能与其他来源或后续修订不同；城市坐标与实际网格高程见 `metrics.json`。本作品没有把 2026 年数据与历史常年值比较，因此不作「较常年偏暖/偏多」等距平判断。
