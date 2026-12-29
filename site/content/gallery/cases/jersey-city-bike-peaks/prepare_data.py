#!/usr/bin/env python3
"""Aggregate Citi Bike Jersey City trip zips into data.ts for this gallery work.

Usage:
    python prepare_data.py --zips <dir-containing-the-three-zips> [--out data.ts]

Source files (S3 public bucket, see README.md for download commands):
    JC-202609-citibike-tripdata.csv.zip
    JC-202610-citibike-tripdata.zip
    JC-202611-citibike-tripdata.zip

Note: these JC monthly files include Hoboken origins, so the aggregated sample
covers Jersey City and Hoboken (no station-level filtering is applied).

Only Python's standard library is required.
"""

from __future__ import annotations

import argparse
import csv
import io
import json
import re
import zipfile
from collections import Counter
from datetime import date, timedelta
from pathlib import Path

START = date(2026, 9, 1)
END = date(2026, 11, 30)

INPUT_ZIPS = (
    "JC-202609-citibike-tripdata.csv.zip",
    "JC-202610-citibike-tripdata.zip",
    "JC-202611-citibike-tripdata.zip",
)

# U.S. federal holidays inside the window, excluded from both weekday and weekend averages.
HOLIDAYS = {
    date(2026, 9, 7): "Labor Day",
    date(2026, 10, 12): "Columbus Day",
    date(2026, 11, 11): "Veterans Day",
    date(2026, 11, 26): "Thanksgiving Day",
}

# Four reading periods: (label, first hour, last hour), inclusive.
PERIODS = (
    ("早高峰 7–9 时", 7, 9),
    ("午间 11–14 时", 11, 14),
    ("晚高峰 17–19 时", 17, 19),
    ("夜间 20–23 时", 20, 23),
)

WEEKDAY_NAMES = ("周一", "周二", "周三", "周四", "周五", "周六", "周日")

STARTED_AT_RE = re.compile(r"^(\d{4}-\d{2}-\d{2})[ T](\d{2}):(\d{2})")


def parse_started_at(value: str) -> tuple[date, int] | None:
    value = (value or "").strip()
    match = STARTED_AT_RE.match(value)
    if not match:
        return None
    day_text, hour_text = match.group(1), match.group(2)
    try:
        day = date.fromisoformat(day_text)
    except ValueError:
        return None
    hour = int(hour_text)
    if not (0 <= hour <= 23):
        return None
    return day, hour


def valid_calendar_days() -> list[date]:
    days: list[date] = []
    cursor = START
    while cursor <= END:
        if cursor not in HOLIDAYS:
            days.append(cursor)
        cursor += timedelta(days=1)
    return days


def iter_csv_members(zip_path: Path):
    with zipfile.ZipFile(zip_path) as archive:
        members = [
            name
            for name in archive.namelist()
            if name.lower().endswith(".csv") and not name.startswith("__MACOSX/")
        ]
        if not members:
            raise RuntimeError(f"no csv member found in {zip_path}")
        with archive.open(members[0]) as raw:
            text = io.TextIOWrapper(raw, encoding="utf-8-sig", newline="")
            yield from csv.DictReader(text)


def aggregate(zips_dir: Path):
    trips = {"weekday": Counter(), "weekend": Counter()}
    date_totals: Counter[date] = Counter()
    scanned_rows = 0
    invalid_rows = 0
    outside_window_rows = 0
    holiday_rows = 0

    for name in INPUT_ZIPS:
        path = zips_dir / name
        if not path.exists():
            raise FileNotFoundError(f"missing zip: {path}")
        for row in iter_csv_members(path):
            scanned_rows += 1
            parsed = parse_started_at(row.get("started_at", ""))
            if parsed is None:
                invalid_rows += 1
                continue
            day, hour = parsed
            if day < START or day > END:
                outside_window_rows += 1
                continue
            if day in HOLIDAYS:
                holiday_rows += 1
                continue
            kind = "weekend" if day.weekday() >= 5 else "weekday"
            trips[kind][hour] += 1
            date_totals[day] += 1

    stats = {
        "scannedRows": scanned_rows,
        "invalidRows": invalid_rows,
        "outsideWindowRows": outside_window_rows,
        "holidayRows": holiday_rows,
    }
    return trips, date_totals, stats


def build_payload(trips, date_totals, stats):
    calendar_days = valid_calendar_days()
    weekday_days = [day for day in calendar_days if day.weekday() < 5]
    weekend_days = [day for day in calendar_days if day.weekday() >= 5]
    missing_days = sorted(day for day in calendar_days if day not in date_totals)

    weekday_day_count = len(weekday_days)
    weekend_day_count = len(weekend_days)

    hourly_average = [
        {
            "hour": hour,
            "weekday": round(trips["weekday"][hour] / weekday_day_count, 1),
            "weekend": round(trips["weekend"][hour] / weekend_day_count, 1),
        }
        for hour in range(24)
    ]

    period_compare = []
    for label, first_hour, last_hour in PERIODS:
        hours = range(first_hour, last_hour + 1)
        weekday_value = sum(hourly_average[h]["weekday"] for h in hours) / len(hours)
        weekend_value = sum(hourly_average[h]["weekend"] for h in hours) / len(hours)
        period_compare.append(
            {
                "period": label,
                "weekday": round(weekday_value, 1),
                "weekend": round(weekend_value, 1),
            }
        )

    weekday_average = []
    for idx, label in enumerate(WEEKDAY_NAMES):
        count_days = sum(1 for day in calendar_days if day.weekday() == idx)
        total = sum(total for day, total in date_totals.items() if day.weekday() == idx)
        weekday_average.append(
            {
                "day": label,
                "value": round(total / count_days, 1) if count_days else 0.0,
                "isWeekend": idx >= 5,
            }
        )

    weekday_series = {item["hour"]: item["weekday"] for item in hourly_average}
    weekend_series = {item["hour"]: item["weekend"] for item in hourly_average}

    def peak_in(series, first_hour, last_hour):
        best_hour = first_hour
        best_value = series[first_hour]
        for hour in range(first_hour + 1, last_hour + 1):
            if series[hour] > best_value:
                best_hour, best_value = hour, series[hour]
        return best_hour, best_value

    am_hour, am_value = peak_in(weekday_series, 5, 11)
    pm_hour, pm_value = peak_in(weekday_series, 16, 21)
    weekend_hour, weekend_value = peak_in(weekend_series, 0, 23)

    weekday_total = sum(trips["weekday"].values())
    weekend_total = sum(trips["weekend"].values())

    summary = {
        "weekdayDays": weekday_day_count,
        "weekendDays": weekend_day_count,
        "weekdayDailyAverage": round(weekday_total / weekday_day_count, 1),
        "weekendDailyAverage": round(weekend_total / weekend_day_count, 1),
        "weekdayAmPeakHour": am_hour,
        "weekdayAmPeakValue": am_value,
        "weekdayPmPeakHour": pm_hour,
        "weekdayPmPeakValue": pm_value,
        "weekendPeakHour": weekend_hour,
        "weekendPeakValue": weekend_value,
        "weekendPeakDelayHours": weekend_hour - am_hour,
    }

    meta = {
        "window": f"{START.isoformat()} .. {END.isoformat()}",
        "holidays": {day.isoformat(): name for day, name in HOLIDAYS.items()},
        "stats": stats,
        "observedDays": len(date_totals),
        "missingValidDays": [day.isoformat() for day in missing_days],
        "weekdayDays": weekday_day_count,
        "weekendDays": weekend_day_count,
        "weekdayTrips": weekday_total,
        "weekendTrips": weekend_total,
    }

    return {
        "hourlyAverage": hourly_average,
        "periodCompare": period_compare,
        "weekdayAverage": weekday_average,
        "summary": summary,
        "meta": meta,
    }


def render_data_ts(payload) -> str:
    hourly = json.dumps(payload["hourlyAverage"], ensure_ascii=False, indent=2)
    periods = json.dumps(payload["periodCompare"], ensure_ascii=False, indent=2)
    weekdays = json.dumps(payload["weekdayAverage"], ensure_ascii=False, indent=2)
    summary = json.dumps(payload["summary"], ensure_ascii=False, indent=2)
    meta = json.dumps(payload["meta"], ensure_ascii=False, indent=2)

    return f"""// Generated by prepare_data.py from Citi Bike Jersey City public trip data.
// Do not edit by hand; rerun the script to refresh the numbers.

export interface HourlyAveragePoint {{
  hour: number;
  weekday: number;
  weekend: number;
}}

export interface PeriodCompareItem {{
  period: string;
  weekday: number;
  weekend: number;
}}

export interface WeekdayAveragePoint {{
  day: string;
  value: number;
  isWeekend: boolean;
}}

export interface BikeSummary {{
  weekdayDays: number;
  weekendDays: number;
  weekdayDailyAverage: number;
  weekendDailyAverage: number;
  weekdayAmPeakHour: number;
  weekdayAmPeakValue: number;
  weekdayPmPeakHour: number;
  weekdayPmPeakValue: number;
  weekendPeakHour: number;
  weekendPeakValue: number;
  weekendPeakDelayHours: number;
}}

export const hourlyAverage: HourlyAveragePoint[] = {hourly};

export const periodCompare: PeriodCompareItem[] = {periods};

export const weekdayAverage: WeekdayAveragePoint[] = {weekdays};

export const summary: BikeSummary = {summary};

export const dataMeta = {meta};
"""


def main() -> None:
    parser = argparse.ArgumentParser(description="Aggregate JC Citi Bike zips into data.ts")
    parser.add_argument(
        "--zips",
        required=True,
        help="directory containing the three JC-2026xx Citi Bike zips",
    )
    parser.add_argument(
        "--out",
        default=str(Path(__file__).resolve().parent / "data.ts"),
        help="output data.ts path (default: next to this script)",
    )
    args = parser.parse_args()

    zips_dir = Path(args.zips).resolve()
    trips, date_totals, stats = aggregate(zips_dir)
    payload = build_payload(trips, date_totals, stats)

    out_path = Path(args.out)
    out_path.write_text(render_data_ts(payload), encoding="utf-8")

    print(json.dumps(payload["meta"], ensure_ascii=False, indent=2))
    print("--- summary ---")
    print(json.dumps(payload["summary"], ensure_ascii=False, indent=2))
    print("--- weekday average ---")
    print(json.dumps(payload["weekdayAverage"], ensure_ascii=False, indent=2))
    print(f"written: {out_path}")


if __name__ == "__main__":
    main()
