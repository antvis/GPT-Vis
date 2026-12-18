from __future__ import annotations

import copy
import json
import sys
import unittest
from pathlib import Path

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE))

import prepare_data  # noqa: E402

DATA = json.loads((HERE / "data.json").read_text(encoding="utf-8"))


class PrepareDataTests(unittest.TestCase):
    def test_bundled_data_passes(self):
        self.assertEqual(prepare_data.check(DATA), [])

    def test_sample_size_mismatch_is_reported(self):
        broken = copy.deepcopy(DATA)
        broken["meta"]["sample_size"] += 1
        errors = prepare_data.check(broken)
        self.assertTrue(any("sample_size" in error for error in errors))

    def test_education_distribution_sum_mismatch_is_reported(self):
        broken = copy.deepcopy(DATA)
        broken["education_dist"][0]["count"] += 1
        errors = prepare_data.check(broken)
        self.assertTrue(any("education_dist" in error for error in errors))

    def test_forbidden_key_is_reported(self):
        broken = copy.deepcopy(DATA)
        broken["groups"]["overall"]["skills"][0]["description"] = "raw jd"
        errors = prepare_data.check(broken)
        self.assertTrue(any("forbidden keys" in error for error in errors))

    def test_skill_section_parts_must_add_up(self):
        broken = copy.deepcopy(DATA)
        skill = broken["groups"]["overall"]["skills"][0]
        skill["requirement_job_count"] += 1
        errors = prepare_data.check(broken)
        self.assertTrue(any("section parts" in error for error in errors))


if __name__ == "__main__":
    unittest.main()
