#!/usr/bin/env python3
"""Derive display metrics from the saved Open-Meteo response using stdlib only."""

from __future__ import annotations

import hashlib
import json
import statistics
from datetime import date, timedelta
from pathlib import Path

CASE_DIR = Path(__file__).resolve().parent.parent
SNAPSHOT = CASE_DIR / "data" / "open-meteo-2026-autumn.json"
OUTPUT = CASE_DIR / "data" / "metrics.json"
CITIES = (
    {"name": "北京", "requestedLatitude": 39.9042, "requestedLongitude": 116.4074},
    {"name": "上海", "requestedLatitude": 31.2304, "requestedLongitude": 121.4737},
    {"name": "广州", "requestedLatitude": 23.1291, "requestedLongitude": 113.2644},
)
START = date(2026, 9, 1)
END = date(2026, 11, 30)


def rounded(value: float) -> float:
    return round(value + 0.0, 1)


def main() -> None:
    raw = json.loads(SNAPSHOT.read_text(encoding="utf-8"))
    if len(raw) != len(CITIES):
        raise ValueError(f"Expected {len(CITIES)} city responses, got {len(raw)}")

    expected_dates = []
    cursor = START
    while cursor <= END:
        expected_dates.append(cursor.isoformat())
        cursor += timedelta(days=1)

    city_metrics = []
    rolling_rows = []
    for city, response in zip(CITIES, raw, strict=True):
        daily = response["daily"]
        dates = daily["time"]
        if dates != expected_dates:
            raise ValueError(f"{city['name']}: unexpected date coverage")
        for key in (
            "weather_code",
            "temperature_2m_max",
            "temperature_2m_min",
            "temperature_2m_mean",
            "precipitation_sum",
            "rain_sum",
        ):
            if len(daily[key]) != len(expected_dates) or any(v is None for v in daily[key]):
                raise ValueError(f"{city['name']}: missing or short series {key}")

        rows = [
            {
                "date": day,
                "code": daily["weather_code"][index],
                "tmax": daily["temperature_2m_max"][index],
                "tmin": daily["temperature_2m_min"][index],
                "tmean": daily["temperature_2m_mean"][index],
                "precipitation": daily["precipitation_sum"][index],
                "rain": daily["rain_sum"][index],
            }
            for index, day in enumerate(dates)
        ]

        total_precip = sum(row["precipitation"] for row in rows)
        wettest = max(rows, key=lambda row: row["precipitation"])
        warmest = max(rows, key=lambda row: row["tmax"])
        coldest = min(rows, key=lambda row: row["tmin"])
        wettest_three = sorted(rows, key=lambda row: row["precipitation"], reverse=True)[:3]
        november = [row for row in rows if row["date"][5:7] == "11"]
        months = []
        for month, label in (("09", "9月"), ("10", "10月"), ("11", "11月")):
            selected = [row for row in rows if row["date"][5:7] == month]
            months.append(
                {
                    "month": f"2026-{month}",
                    "label": label,
                    "meanTemp": rounded(statistics.mean(row["tmean"] for row in selected)),
                    "precipitation": rounded(sum(row["precipitation"] for row in selected)),
                    "rainDays": sum(row["precipitation"] >= 1 for row in selected),
                    "mildDays": sum(18 <= row["tmean"] <= 26 for row in selected),
                    "comfortDays": sum(
                        18 <= row["tmean"] <= 26 and row["precipitation"] < 1
                        for row in selected
                    ),
                }
            )

        city_metrics.append(
            {
                **city,
                "latitude": response["latitude"],
                "longitude": response["longitude"],
                "elevation": response["elevation"],
                "timezone": response["timezone"],
                "days": len(rows),
                "meanTemp": rounded(statistics.mean(row["tmean"] for row in rows)),
                "avgMaxTemp": rounded(statistics.mean(row["tmax"] for row in rows)),
                "avgMinTemp": rounded(statistics.mean(row["tmin"] for row in rows)),
                "totalPrecipitation": rounded(total_precip),
                "rainDays": sum(row["precipitation"] >= 1 for row in rows),
                "heavyRainDays": sum(row["precipitation"] >= 10 for row in rows),
                "comfortDays": sum(
                    18 <= row["tmean"] <= 26 and row["precipitation"] < 1 for row in rows
                ),
                "mildDays": sum(18 <= row["tmean"] <= 26 for row in rows),
                "maxDailyPrecipitation": rounded(wettest["precipitation"]),
                "maxDailyPrecipitationDate": wettest["date"],
                "warmestDay": {"date": warmest["date"], "value": warmest["tmax"]},
                "coldestNight": {"date": coldest["date"], "value": coldest["tmin"]},
                "novemberFreezingNights": sum(row["tmin"] <= 0 for row in november),
                "top3Precipitation": rounded(
                    sum(row["precipitation"] for row in wettest_three)
                ),
                "top3PrecipitationShare": rounded(
                    100 * sum(row["precipitation"] for row in wettest_three) / total_precip
                ),
                "top3PrecipitationDates": [row["date"] for row in wettest_three],
                "months": months,
            }
        )

    for index, day in enumerate(expected_dates):
        if index < 6:
            continue
        row = {"date": day}
        for city, response in zip(CITIES, raw, strict=True):
            values = response["daily"]["temperature_2m_mean"][index - 6 : index + 1]
            row[city["name"]] = rounded(statistics.mean(values))
        rolling_rows.append(row)

    result = {
        "start": START.isoformat(),
        "end": END.isoformat(),
        "timezone": "Asia/Shanghai",
        "dailyRecords": len(expected_dates) * len(CITIES),
        "snapshot": SNAPSHOT.name,
        "snapshotSha256": hashlib.sha256(SNAPSHOT.read_bytes()).hexdigest(),
        "definitions": {
            "meanTemp": "秋季逐日 temperature_2m_mean 的算术平均",
            "precipitation": "逐日 precipitation_sum 累计",
            "rainDay": "日降水量 >= 1 mm",
            "heavyRainDay": "日降水量 >= 10 mm",
            "comfortDay": "日平均气温 18–26°C（含边界）且日降水量 < 1 mm 的干爽温和日；不是人体热舒适模型",
            "top3PrecipitationShare": "降水量最大的三天之和 / 全季降水量",
            "rollingTemp": "截至当日（含当日）最近 7 天日平均气温的算术平均，前 6 天不绘制",
        },
        "cities": city_metrics,
        "rollingTemperature": rolling_rows,
    }
    OUTPUT.write_text(json.dumps(result, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(f"Wrote {OUTPUT}")
    for city in city_metrics:
        print(
            city["name"],
            f"mean={city['meanTemp']}C",
            f"precip={city['totalPrecipitation']}mm",
            f"rainDays={city['rainDays']}",
            f"comfort={city['comfortDays']}",
            f"top3={city['top3PrecipitationShare']}%",
        )


if __name__ == "__main__":
    main()
