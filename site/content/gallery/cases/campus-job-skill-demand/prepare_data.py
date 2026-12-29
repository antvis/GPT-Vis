#!/usr/bin/env python3
"""Validate the bundled aggregate data for the Gallery work.

The bundled data.json is copied from the public dataset repository
https://github.com/HY-Kai741/cn-campus-jobs-open-data
(data/aggregates/aggregate.json). This script only checks internal consistency
and the privacy boundary; it does not need network access or raw job records.
"""

from __future__ import annotations

import argparse
import hashlib
import json
import re
from pathlib import Path

DIRECTORY = Path(__file__).resolve().parent
DATA = DIRECTORY / "data.json"

EMAIL_RE = re.compile(r"[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}")
PHONE_RE = re.compile(r"(?<!\d)1[3-9]\d{9}(?!\d)")
FORBIDDEN_KEYS = {"description", "source_url", "evidence", "job_id", "contact_user", "user_id"}


def walk_keys(obj, path: str = "") -> list[str]:
    hits: list[str] = []
    if isinstance(obj, dict):
        for key, value in obj.items():
            if key in FORBIDDEN_KEYS:
                hits.append(f"{path}.{key}")
            hits.extend(walk_keys(value, f"{path}.{key}"))
    elif isinstance(obj, list):
        for index, value in enumerate(obj):
            hits.extend(walk_keys(value, f"{path}[{index}]"))
    return hits


def check(data: dict) -> list[str]:
    errors: list[str] = []
    if walk_keys(data):
        errors.append(f"forbidden keys: {walk_keys(data)[:5]}")
    raw = json.dumps(data, ensure_ascii=False)
    if EMAIL_RE.search(raw):
        errors.append("email pattern found")
    if PHONE_RE.search(raw):
        errors.append("phone pattern found")

    meta = data.get("meta") or {}
    total = int(meta.get("sample_size") or 0)
    if total <= 0:
        errors.append("sample_size must be positive")
    groups = data.get("groups") or {}
    overall = groups.get("overall") or {}
    if int(overall.get("sample_size") or 0) != total:
        errors.append("groups.overall.sample_size != meta.sample_size")

    for name, slice_ in [("overall", overall)] + [
        (f"{group}.{k}", v)
        for group in ("by_source", "by_recruitment", "by_cell")
        for k, v in (groups.get(group) or {}).items()
    ]:
        if int(slice_.get("sample_size") or 0) != int(slice_.get("matched_jobs") or 0) + (
            int(slice_.get("sample_size") or 0) - int(slice_.get("matched_jobs") or 0)
        ):
            errors.append(f"{name}: matched/sample mismatch")
        for key in ("education_dist", "experience_dist", "recruitment_type_dist"):
            dist = slice_.get(key) or []
            if sum(int(item.get("count") or 0) for item in dist) != int(slice_.get("sample_size") or 0):
                errors.append(f"{name}.{key}: count sum != sample_size")
        for row in slice_.get("skills") or []:
            for field in ("share_all", "share_matched"):
                value = row.get(field)
                if value is not None and not (0 <= float(value) <= 100):
                    errors.append(f"{name} skill {row.get('skill_id')} {field} out of range")
            if int(row.get("job_count") or 0) > int(slice_.get("sample_size") or 0):
                errors.append(f"{name} skill {row.get('skill_id')} job_count > sample_size")
            parts = (
                int(row.get("requirement_job_count") or 0)
                + int(row.get("duty_only_job_count") or 0)
                + int(row.get("section_unknown_job_count") or 0)
            )
            if parts != int(row.get("job_count") or 0):
                errors.append(f"{name} skill {row.get('skill_id')} section parts != job_count")

    for group in ("by_source", "by_recruitment", "by_cell"):
        for key, slice_ in (groups.get(group) or {}).items():
            size = int(slice_.get("sample_size") or 0)
            if size <= 0 or size > total:
                errors.append(f"{group}.{key} sample_size out of range")
    if "education_inferred_jobs" in (data.get("coverage") or {}):
        errors.append("education inference must not be reported")
    if "experience_inferred_jobs" in (data.get("coverage") or {}):
        errors.append("experience inference must not be reported")

    source_sum = sum(int(row.get("count") or 0) for row in data.get("source_dist") or [])
    if source_sum != total:
        errors.append(f"source_dist count sum {source_sum} != sample_size {total}")
    for key in ("education_dist", "experience_dist", "recruitment_type_dist"):
        dist_sum = sum(int(row.get("count") or 0) for row in data.get(key) or [])
        if dist_sum != total:
            errors.append(f"{key} count sum {dist_sum} != sample_size {total}")
    return errors


def main() -> int:
    parser = argparse.ArgumentParser(description="Validate Gallery aggregate data")
    parser.add_argument("--check", action="store_true")
    parser.add_argument("--data", default=str(DATA))
    args = parser.parse_args()

    path = Path(args.data)
    data = json.loads(path.read_text(encoding="utf-8"))
    errors = check(data)
    if errors:
        print("FAILED")
        for error in errors:
            print(f"- {error}")
        return 1
    digest = hashlib.sha256(path.read_bytes()).hexdigest()
    meta = data.get("meta") or {}
    print(
        json.dumps(
            {
                "status": "ok",
                "sample_size": meta.get("sample_size"),
                "sources": meta.get("source_count"),
                "companies": meta.get("company_count"),
                "skills": len(data.get("skills") or []),
                "collected_at": meta.get("collected_at"),
                "sha256": digest,
            },
            ensure_ascii=False,
        )
    )
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
