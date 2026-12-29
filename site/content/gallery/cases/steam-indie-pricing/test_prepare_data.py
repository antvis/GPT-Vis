"""Check definitions that affect the conclusions, using small explicit examples."""

import unittest
import gzip
import json

from prepare_data import DIRECTORY, SOFTWARE_GENRES, band_index, high_reputation, normalize, summarize, reviews


class AnalysisDefinitions(unittest.TestCase):
    def test_price_boundaries_are_disjoint(self):
        values = [0, 0.99, 4.99, 5, 9.99, 10, 19.99, 20, 29.99, 30, 1000]
        self.assertEqual([band_index(value) for value in values], [0, 1, 1, 2, 2, 3, 3, 4, 4, 5, 5])

    def test_high_reputation_requires_both_rating_and_volume(self):
        self.assertTrue(high_reputation({"positive": 475, "negative": 25}))
        self.assertFalse(high_reputation({"positive": 474, "negative": 26}))
        self.assertFalse(high_reputation({"positive": 499, "negative": 0}))

    def test_mean_rating_gives_each_game_equal_weight(self):
        result = summarize([{"positive": 1, "negative": 0}, {"positive": 0, "negative": 100}])
        self.assertEqual(result["meanRating"], 50)
        self.assertEqual(result["medianReviews"], 50.5)
        self.assertEqual(result["q1Rating"], 25)
        self.assertEqual(result["q3Rating"], 75)

    def test_hit_rate_uses_games_as_denominator(self):
        result = summarize([{"positive": 9999, "negative": 1}, {"positive": 99, "negative": 0}])
        self.assertEqual(result["hitCount"], 1)
        self.assertEqual(result["hitShare"], 50)
        self.assertEqual(summarize([])["hitShare"], None)

    def test_indie_membership_zero_positive_and_missing_price(self):
        row = {"AppID": 1, "Name": "Fixture", "Release date": "Jan 1, 2020",
               "Price": 0, "Initial price": None, "Positive": 0, "Negative": 10,
               "Tags": "Indie,Horror", "Genres": "Indie,Early Access"}
        result = normalize(row)
        self.assertIsNotNone(result)
        self.assertEqual(result["price"], 0)
        self.assertIsNone(result["base"])
        self.assertIsNone(normalize({**row, "Price": None})["price"])
        self.assertTrue(result["ea"])
        self.assertEqual(result["tags"], ["Horror"])
        self.assertIsNone(normalize({**row, "Tags": "Indie-like,Horror"}))
        self.assertIsNone(normalize({**row, "Negative": 0}))
        self.assertIsNone(normalize({**row, "Negative": -1}))

    def test_explicit_software_genres_are_excluded(self):
        self.assertFalse(SOFTWARE_GENRES.isdisjoint(["Indie", "Utilities"]))
        self.assertTrue(SOFTWARE_GENRES.isdisjoint(["Indie", "Simulation"]))

    def test_game_examples_follow_the_selected_sample(self):
        records = json.loads(gzip.decompress((DIRECTORY / "snapshot.json.gz").read_bytes()))["records"]
        by_id = {row["id"]: row for row in records}
        data = json.loads((DIRECTORY / "data.json").read_text())
        for view in data["views"]:
            for section, examples in view["spotlights"].items():
                self.assertEqual(len(examples), len({game["id"] for game in examples}))
                for game in examples:
                    row = by_id[game["id"]]
                    self.assertGreaterEqual(reviews(row), view["minimum"])
                    self.assertGreater(row[view["priceMode"]], 0)
                    self.assertEqual(game["price"], row[view["priceMode"]])
                    self.assertTrue(SOFTWARE_GENRES.isdisjoint(row["genres"]))
                    if view["cohort"] == "recent":
                        self.assertIsNotNone(row["year"])
                        self.assertTrue(2020 <= row["year"] <= 2026)
                    if section == "tags":
                        self.assertIn(game["context"], row["tags"])
                    if section == "ea":
                        self.assertEqual(game["context"], "带 EA 标记" if row["ea"] else "无 EA 标记")


if __name__ == "__main__":
    unittest.main()
