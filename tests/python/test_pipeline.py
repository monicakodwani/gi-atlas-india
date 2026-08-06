"""Unit tests for the data pipeline's parsing and normalization rules.

Run with:  npm run test:py   (python3 -m unittest discover -s tests/python)
"""

import sys
import unittest
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent.parent.parent / "scripts"))

from gi_common import (
    is_logo_registration,
    logo_base_name,
    parse_app_numbers,
    parse_date_token,
    parse_dates,
    parse_state_cell,
    slugify,
)


class TestDates(unittest.TestCase):
    def test_standard_dot_format(self):
        self.assertEqual(parse_date_token("02.04.2004"), "2004-04-02")

    def test_dash_format(self):
        self.assertEqual(parse_date_token("31-03-2023"), "2023-03-31")

    def test_malformed_month(self):
        # Registry artifact "03.012.2024" must NOT be silently guessed.
        self.assertIsNone(parse_date_token("03.012.2024"))

    def test_impossible_future_year(self):
        # Snapshot is 2025-12-31; a 2027 filing date is a registry error.
        self.assertIsNone(parse_date_token("27.02.2027"))

    def test_multiple_dates_newline(self):
        result = parse_dates("19.11.2007\n22.11.2007")
        self.assertEqual(result["dates"], ["2007-11-19", "2007-11-22"])
        self.assertEqual(result["malformed"], [])

    def test_multiple_dates_ampersand_newline(self):
        result = parse_dates("05.01.2009 &\n09.02.2009")
        self.assertEqual(result["dates"], ["2009-01-05", "2009-02-09"])

    def test_malformed_kept(self):
        result = parse_dates("03.012.2024")
        self.assertEqual(result["dates"], [])
        self.assertEqual(result["malformed"], ["03.012.2024"])


class TestAppNumbers(unittest.TestCase):
    def test_single(self):
        self.assertEqual(parse_app_numbers("7"), ["7"])

    def test_ampersand(self):
        self.assertEqual(parse_app_numbers("1 & 2"), ["1", "2"])

    def test_ampersand_no_space(self):
        self.assertEqual(parse_app_numbers("116 &117"), ["116", "117"])

    def test_comma_and_ampersand(self):
        self.assertEqual(parse_app_numbers("139, 379 & 497"), ["139", "379", "497"])

    def test_kept_as_strings(self):
        for n in parse_app_numbers("139, 379 & 497"):
            self.assertIsInstance(n, str)


class TestStates(unittest.TestCase):
    def test_single_state(self):
        result = parse_state_cell("Madhya Pradesh")
        self.assertEqual(result["scope"], "single-state")
        self.assertEqual(result["states"], ["Madhya Pradesh"])

    def test_jammu_kashmir_single(self):
        result = parse_state_cell("Jammu & Kashmir")
        self.assertEqual(result["states"], ["Jammu and Kashmir"])
        self.assertEqual(result["scope"], "single-state")

    def test_case_typo_aliases(self):
        self.assertEqual(parse_state_cell("Uttar pradesh")["states"], ["Uttar Pradesh"])
        self.assertEqual(parse_state_cell("Uttar Predesh")["states"], ["Uttar Pradesh"])
        self.assertEqual(parse_state_cell("Pondicherry")["states"], ["Puducherry"])
        self.assertEqual(parse_state_cell("Ladakh (UT)")["states"], ["Ladakh"])

    def test_multi_state_comma_ampersand(self):
        result = parse_state_cell("India\n(Punjab, Haryana & Rajasthan)")
        self.assertEqual(result["scope"], "multi-state")
        self.assertEqual(result["states"], ["Punjab", "Haryana", "Rajasthan"])

    def test_multi_state_and_joiner(self):
        result = parse_state_cell("India (Sikkim and West Bengal)")
        self.assertEqual(result["states"], ["Sikkim", "West Bengal"])

    def test_multi_state_missing_close_paren(self):
        result = parse_state_cell("India (Telangana & Andhra Pradesh")
        self.assertEqual(result["states"], ["Telangana", "Andhra Pradesh"])

    def test_multi_state_slashes_with_typo_and_jk(self):
        raw = ("India (Punjab / Haryana / Himachal Pradesh / Delhi / "
               "Uttarkhand / Uttar Pradesh / Jammu & Kashmir)")
        result = parse_state_cell(raw)
        self.assertEqual(
            result["states"],
            ["Punjab", "Haryana", "Himachal Pradesh", "Delhi",
             "Uttarakhand", "Uttar Pradesh", "Jammu and Kashmir"],
        )
        self.assertEqual(result["unknownTokens"], [])

    def test_multi_state_merged_ut(self):
        raw = "India (Maharashtra, Gujarat, Dadara & Nagar Haveli, Daman Diu"
        result = parse_state_cell(raw)
        self.assertIn("Dadra and Nagar Haveli and Daman and Diu", result["states"])
        # Both pre-2020 UTs map to the single merged UT — deduplicated.
        self.assertEqual(
            result["states"].count("Dadra and Nagar Haveli and Daman and Diu"), 1)

    def test_tamilnadu_spelling(self):
        result = parse_state_cell("India (Kerala & Tamilnadu)")
        self.assertEqual(result["states"], ["Kerala", "Tamil Nadu"])

    def test_unknown_token_flagged(self):
        result = parse_state_cell("Atlantis")
        self.assertEqual(result["states"], [])
        self.assertEqual(result["unknownTokens"], ["Atlantis"])


class TestLogo(unittest.TestCase):
    def test_paren_logo(self):
        self.assertTrue(is_logo_registration("Kota Doria (Logo)"))

    def test_bare_logo(self):
        self.assertTrue(is_logo_registration("Nilgiri (Orthodox) Logo"))

    def test_word_and_logo(self):
        self.assertTrue(is_logo_registration("Darjeeling Tea (word & Logo)"))

    def test_not_logo(self):
        self.assertFalse(is_logo_registration("Kota Doria"))
        # 'logo' must match as a word, not inside another word
        self.assertFalse(is_logo_registration("Trilogy Weave"))

    def test_base_name(self):
        self.assertEqual(logo_base_name("Kota Doria (Logo)"), "Kota Doria")
        self.assertEqual(logo_base_name("Nilgiri (Orthodox) Logo"), "Nilgiri (Orthodox)")


class TestSlugify(unittest.TestCase):
    def test_basic(self):
        self.assertEqual(slugify("Chanderi Sarees"), "chanderi-sarees")

    def test_punctuation_and_case(self):
        self.assertEqual(slugify("Applique (Khatwa) Work of Bihar"),
                         "applique-khatwa-work-of-bihar")

    def test_unicode_dashes_and_quotes(self):
        self.assertEqual(
            slugify("Nguat–Kuk’–‘Khawtha’ Coconut of Andaman & Nicobar"),
            "nguat-kuk-khawtha-coconut-of-andaman-nicobar")


if __name__ == "__main__":
    unittest.main()
