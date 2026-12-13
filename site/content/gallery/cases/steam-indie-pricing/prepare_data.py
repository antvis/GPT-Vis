#!/usr/bin/env python3
"""Build the offline Gallery data. Only --download needs pyarrow."""

import argparse
import gzip
import hashlib
import json
import math
import re
import statistics
import tempfile
import urllib.request
from pathlib import Path

DIRECTORY = Path(__file__).resolve().parent
REVISION = "3eed06317b32302c0a37137fd2d46d28fefd728b"
SOURCE = "https://huggingface.co/datasets/FronkonGames/steam-games-dataset"
TAGS = ["Rogue-like", "Pixel Graphics", "Simulation", "Puzzle", "Horror", "Story Rich"]
SOFTWARE_GENRES = {"Accounting", "Animation & Modeling", "Audio Production", "Design & Illustration",
                   "Education", "Game Development", "Photo Editing", "Software Training",
                   "Utilities", "Video Production", "Web Publishing"}
BANDS = ["零价格*", "$0–5", "$5–10", "$10–20", "$20–30", "$30+"]
SNAPSHOT = DIRECTORY / "snapshot.json.gz"


def tokens(value):
    return set(value.split(",")) if isinstance(value, str) else set()


def number(value):
    if isinstance(value, (int, float)) and math.isfinite(value) and value >= 0:
        return value
    return None


def normalize(row):
    if "Indie" not in tokens(row["Tags"]):
        return None
    positive, negative = number(row["Positive"]), number(row["Negative"])
    if positive is None or negative is None or positive + negative == 0:
        return None
    if int(positive) != positive or int(negative) != negative:
        raise ValueError("Review counts must be whole numbers")
    year = re.search(r"(\d{4})$", row["Release date"] or "")
    return {
        "id": row["AppID"],
        "name": row["Name"],
        "year": int(year[1]) if year else None,
        "price": number(row["Price"]),
        "base": number(row["Initial price"]),
        "positive": int(positive),
        "negative": int(negative),
        "ea": "Early Access" in tokens(row["Genres"]),
        "genres": sorted(tokens(row["Genres"])),
        "tags": sorted(tokens(row["Tags"]) & set(TAGS)),
    }


def download():
    import pyarrow.parquet as parquet

    records = []
    total = 0
    updated = []
    columns = ["AppID", "Name", "Release date", "Price", "Initial price", "Positive",
               "Negative", "Genres", "Tags", "Last updated"]
    for part in range(2):
        url = f"{SOURCE}/resolve/{REVISION}/default/train/{part:04d}.parquet"
        # Sequential transfer avoids thousands of HTTP range requests on slow links.
        with tempfile.TemporaryFile() as stream:
            with urllib.request.urlopen(url, timeout=60) as response:
                transferred = 0
                while chunk := response.read(8 * 1024 * 1024):
                    stream.write(chunk)
                    transferred += len(chunk)
                    print(f"Part {part + 1}: downloaded {transferred // (1024 * 1024)} MiB", flush=True)
            stream.seek(0)
            table = parquet.ParquetFile(stream)
            total += table.metadata.num_rows
            for batch in table.iter_batches(columns=columns, batch_size=5000):
                for row in batch.to_pylist():
                    if row["Last updated"]:
                        updated.append(row["Last updated"])
                    normalized = normalize(row)
                    if normalized:
                        records.append(normalized)
        print(f"Read part {part + 1}/2; retained {len(records):,} reviewed Indie games", flush=True)
    records.sort(key=lambda row: row["id"])
    if len({row["id"] for row in records}) != len(records):
        raise ValueError("Duplicate AppID in source")
    snapshot = {"sourceRows": total, "updatedFrom": min(updated), "updatedTo": max(updated),
                "records": records}
    payload = json.dumps(snapshot, ensure_ascii=False, separators=(",", ":")).encode()
    SNAPSHOT.write_bytes(gzip.compress(payload, mtime=0))


def band_index(price):
    if price == 0:
        return 0
    for index, boundary in enumerate([5, 10, 20, 30], start=1):
        if price < boundary:
            return index
    return 5


def reviews(row):
    return row["positive"] + row["negative"]


def rating(row):
    return 100 * row["positive"] / reviews(row)


def high_reputation(row):
    return reviews(row) >= 500 and row["positive"] * 100 >= 95 * reviews(row)


def percentile(values, fraction):
    ordered = sorted(values)
    position = (len(ordered) - 1) * fraction
    lower = math.floor(position)
    return ordered[lower] + (ordered[math.ceil(position)] - ordered[lower]) * (position - lower)


def summarize(rows):
    count = len(rows)
    if not count:
        return {"count": 0, "medianReviews": None, "meanRating": None, "medianRating": None,
                "q1Rating": None, "q3Rating": None, "highCount": 0, "highShare": None,
                "hitCount": 0, "hitShare": None}
    ratings = [rating(row) for row in rows]
    high = sum(high_reputation(row) for row in rows)
    hits = sum(reviews(row) >= 10000 for row in rows)
    return {
        "count": count, "medianReviews": statistics.median(reviews(row) for row in rows),
        "meanRating": round(statistics.mean(ratings), 2),
        "medianRating": round(statistics.median(ratings), 2),
        "q1Rating": round(percentile(ratings, 0.25), 2),
        "q3Rating": round(percentile(ratings, 0.75), 2),
        "highCount": high, "highShare": round(100 * high / count, 2),
        "hitCount": hits, "hitShare": round(100 * hits / count, 2),
    }


def game_example(row, price_mode, context):
    return {"id": row["id"], "name": row["name"], "price": row[price_mode],
            "reviews": reviews(row), "rating": round(rating(row), 1),
            "ea": row["ea"], "context": context}


def choose_example(rows, preferred, price_mode, context):
    by_id = {row["id"]: row for row in rows}
    for app_id in preferred:
        if app_id in by_id:
            return [game_example(by_id[app_id], price_mode, context)]
    if rows:
        row = max(rows, key=lambda row: (reviews(row), -row["id"]))
        return [game_example(row, price_mode, context)]
    return []


def build(snapshot):
    tagged = snapshot["records"]
    records = [row for row in tagged if SOFTWARE_GENRES.isdisjoint(row["genres"])]
    views = []
    for minimum in [1, 20, 50, 100]:
        for cohort in ["all", "recent"]:
            eligible = [row for row in records if reviews(row) >= minimum and
                        (cohort == "all" or row["year"] is not None and 2020 <= row["year"] <= 2026)]
            for price_mode in ["price", "base"]:
                selected = [row for row in eligible if row[price_mode] is not None]
                bands = []
                for index, label in enumerate(BANDS):
                    group = [row for row in selected if band_index(row[price_mode]) == index]
                    ea_ratings = [rating(row) for row in group if row["ea"]]
                    other_ratings = [rating(row) for row in group if not row["ea"]]
                    gap = statistics.mean(other_ratings) - statistics.mean(ea_ratings) if ea_ratings and other_ratings else None
                    bands.append({"label": label, **summarize(group), "eaRatingGap": gap, "ea": [
                        {"label": label, "group": "带 EA 标记" if ea else "无 EA 标记",
                         **summarize([row for row in group if row["ea"] == ea])}
                        for ea in [True, False]]})
                # Free/unknown-price entries do not participate in paid tag price comparisons.
                paid = [row for row in selected if row[price_mode] > 0]
                tags = []
                for tag in TAGS:
                    group = [row for row in paid if tag in row["tags"]]
                    tags.append({"tag": tag, **summarize(group),
                                 "medianPrice": statistics.median(row[price_mode] for row in group) if group else None,
                                 "positive90Share": round(100 * sum(rating(row) >= 90 for row in group) / len(group), 2) if group else None})
                price_examples = []
                for index, preferred in [(1, [105600, 504230]), (3, [588650, 1868140])]:
                    group = [row for row in paid if band_index(row[price_mode]) == index]
                    price_examples += choose_example(group, preferred, price_mode, BANDS[index])
                ea_comparisons = [band for band in bands[1:] if all(row["count"] >= 30 for row in band["ea"])]
                ea_focus = next((band for band in ea_comparisons if band["label"] == "$10–20"),
                                ea_comparisons[0] if ea_comparisons else None)
                ea_examples = []
                if ea_focus:
                    for ea, preferred in [(True, [739630, 108600, 892970]), (False, [588650, 1868140, 1145360])]:
                        group = [row for row in paid if BANDS[band_index(row[price_mode])] == ea_focus["label"] and row["ea"] == ea]
                        ea_examples += choose_example(group, preferred, price_mode,
                                                      "带 EA 标记" if ea else "无 EA 标记")
                comparable_tags = [tag for tag in tags if tag["count"] >= 30]
                tag_examples = []
                if comparable_tags:
                    best_tag = max(comparable_tags, key=lambda tag: tag["positive90Share"])
                    priciest_tag = max(comparable_tags, key=lambda tag: tag["medianPrice"])
                    for tag, preferred in [(best_tag, [413150, 105600, 504230, 736260]),
                                           (priciest_tag, [1145360, 588650, 2379780, 646570, 294100])]:
                        used_ids = {row["id"] for row in tag_examples}
                        group = [row for row in paid if tag["tag"] in row["tags"] and row["id"] not in used_ids]
                        tag_examples += choose_example(group, preferred, price_mode, tag["tag"])
                views.append({
                    "minimum": minimum, "cohort": cohort, "priceMode": price_mode,
                    "eligible": len(eligible), "missingPrice": len(eligible) - len(selected),
                    "summary": summarize(selected), "bands": bands, "tags": tags,
                    "spotlights": {"price": price_examples, "ea": ea_examples, "tags": tag_examples},
                })
    return {
        "provenance": {"source": SOURCE, "revision": REVISION, "accessed": "2026-12-13",
                       "sourceRows": snapshot["sourceRows"], "indieReviewed": len(records),
                       "taggedReviewed": len(tagged), "excludedSoftware": len(tagged) - len(records),
                       "excludedGenres": sorted(SOFTWARE_GENRES),
                       "updatedFrom": snapshot["updatedFrom"], "updatedTo": snapshot["updatedTo"],
                       "snapshotSha256": hashlib.sha256(SNAPSHOT.read_bytes()).hexdigest(),
                       "missingBasePrice": sum(row["base"] is None for row in records)},
        "views": views,
    }


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--download", action="store_true", help="Replace the compact snapshot from the pinned upstream revision")
    parser.add_argument("--check", action="store_true", help="Verify committed aggregates without writing or network access")
    args = parser.parse_args()
    if args.download and args.check:
        parser.error("--download and --check cannot be combined")
    if args.download:
        download()
    snapshot = json.loads(gzip.decompress(SNAPSHOT.read_bytes()))
    data = build(snapshot)
    for view in data["views"]:
        if sum(row["count"] for row in view["bands"]) != view["summary"]["count"]:
            raise ValueError("Price bands do not partition the selected sample")
        for band in view["bands"]:
            if sum(row["count"] for row in band["ea"]) != band["count"]:
                raise ValueError("EA groups do not partition the price band")
    output = DIRECTORY / "data.json"
    encoded = json.dumps(data, ensure_ascii=False, indent=2, allow_nan=False) + "\n"
    if args.check:
        if output.read_text() != encoded:
            raise SystemExit("data.json differs from the reproducible snapshot")
        print(f"Verified {len(data['views'])} views from {len(snapshot['records']):,} real records")
    else:
        output.write_text(encoded)
        print(f"Wrote {output.name}: {len(data['views'])} views")


if __name__ == "__main__":
    main()
