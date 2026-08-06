"""Shared constants and parsing helpers for the GI Atlas data pipeline.

Standard library only — imported by normalize_data.py, validate_data.py,
generate_stats.py and the test suite. Every rule here is documented in
docs/methodology (site) and docs/data-dictionary.md.
"""

from __future__ import annotations

import re
import unicodedata

SNAPSHOT_DATE = "2025-12-31"
SOURCE_TITLE = "Details of GI Applications Registered as on December 31, 2025"

# ── Approved lists ─────────────────────────────────────────────────────

APPROVED_STATES = [
    "Andaman and Nicobar Islands",
    "Andhra Pradesh",
    "Arunachal Pradesh",
    "Assam",
    "Bihar",
    "Chhattisgarh",
    "Dadra and Nagar Haveli and Daman and Diu",
    "Delhi",
    "Goa",
    "Gujarat",
    "Haryana",
    "Himachal Pradesh",
    "Jammu and Kashmir",
    "Jharkhand",
    "Karnataka",
    "Kerala",
    "Ladakh",
    "Madhya Pradesh",
    "Maharashtra",
    "Manipur",
    "Meghalaya",
    "Mizoram",
    "Nagaland",
    "Odisha",
    "Puducherry",
    "Punjab",
    "Rajasthan",
    "Sikkim",
    "Tamil Nadu",
    "Telangana",
    "Tripura",
    "Uttar Pradesh",
    "Uttarakhand",
    "West Bengal",
]

UNION_TERRITORIES = {
    "Andaman and Nicobar Islands",
    "Dadra and Nagar Haveli and Daman and Diu",
    "Delhi",
    "Jammu and Kashmir",
    "Ladakh",
    "Puducherry",
}

# Alias → canonical state name. Keys are compared lowercased and
# whitespace-collapsed. Raw values are always preserved alongside.
STATE_ALIASES = {
    "tamilnadu": "Tamil Nadu",
    "tamil nadu": "Tamil Nadu",
    "uttar pradesh": "Uttar Pradesh",
    "uttar predesh": "Uttar Pradesh",  # registry typo (rows 592, 593)
    "uttarkhand": "Uttarakhand",  # registry typo (Basmati row)
    "uttaranchal": "Uttarakhand",
    "orissa": "Odisha",
    "pondicherry": "Puducherry",
    "ladakh (ut)": "Ladakh",
    "ladakh": "Ladakh",
    "jammu & kashmir": "Jammu and Kashmir",
    "jammu and kashmir": "Jammu and Kashmir",
    "madhya pradesh": "Madhya Pradesh",
    "delhi": "Delhi",
    "haryana": "Haryana",
    "punjab": "Punjab",
    # Pre-2020 union territories named in one multi-state row; both map to
    # the merged UT created in 2020 (documented in methodology).
    "dadara & nagar haveli": "Dadra and Nagar Haveli and Daman and Diu",
    "dadra & nagar haveli": "Dadra and Nagar Haveli and Daman and Diu",
    "daman diu": "Dadra and Nagar Haveli and Daman and Diu",
    "daman & diu": "Dadra and Nagar Haveli and Daman and Diu",
}

# Raw goods value → normalized category slug.
CATEGORY_MAP = {
    "agricultural": "agricultural",
    "agriculture": "agricultural",
    "handicraft": "handicraft",
    "handicrafts": "handicraft",
    "food stuff": "food-stuff",
    "foodstuff": "food-stuff",
    "manufactured": "manufactured",
    "natural": "natural",
}

APPROVED_CATEGORIES = [
    "agricultural",
    "handicraft",
    "food-stuff",
    "manufactured",
    "natural",
]

CATEGORY_LABELS = {
    "agricultural": "Agricultural",
    "handicraft": "Handicraft",
    "food-stuff": "Food Stuff",
    "manufactured": "Manufactured",
    "natural": "Natural",
}

# ── Helpers ────────────────────────────────────────────────────────────


def collapse_ws(value: str) -> str:
    """Collapse all whitespace (incl. newlines from PDF cells) to spaces."""
    return " ".join(value.split())


def slugify(value: str) -> str:
    """Mirror of src/lib/slug.ts — keep both implementations in sync."""
    value = unicodedata.normalize("NFKD", value)
    value = "".join(c for c in value if not unicodedata.combining(c))
    value = value.lower()
    value = re.sub(r"['’‘]", "", value)
    value = re.sub(r"[^a-z0-9]+", "-", value)
    return value.strip("-")


def normalize_state_token(token: str) -> str | None:
    """Resolve one state token to a canonical name, or None if unknown."""
    key = collapse_ws(token).lower().strip(" .")
    if not key:
        return None
    if key in STATE_ALIASES:
        return STATE_ALIASES[key]
    for state in APPROVED_STATES:
        if key == state.lower():
            return state
    return None


_INDIA_RE = re.compile(r"^india\s*(?:\((?P<inner>.*?)\)?\s*)?$", re.IGNORECASE | re.DOTALL)

# Protect compound names that contain the delimiters we split on.
_PROTECTED = [
    ("jammu & kashmir", "J~K"),
    ("dadara & nagar haveli", "D~NH"),
    ("dadra & nagar haveli", "D~NH"),
    ("daman & diu", "DAMAN~DIU"),
]
_SENTINELS = {
    "J~K": "Jammu and Kashmir",
    "D~NH": "Dadra and Nagar Haveli and Daman and Diu",
    "DAMAN~DIU": "Dadra and Nagar Haveli and Daman and Diu",
}


def parse_state_cell(raw: str) -> dict:
    """Parse the raw State cell.

    Returns {"scope": "single-state" | "multi-state",
             "states": [canonical...], "unknownTokens": [raw...]}.

    Multi-state entries are written by the registry as
    ``India (State A, State B & State C)`` — sometimes with a missing
    closing parenthesis, slash delimiters, or "and" as the joiner.
    """
    flat = collapse_ws(raw)
    match = _INDIA_RE.match(flat)
    if not match:
        state = normalize_state_token(flat)
        if state:
            return {"scope": "single-state", "states": [state], "unknownTokens": []}
        return {"scope": "single-state", "states": [], "unknownTokens": [flat]}

    inner = (match.group("inner") or "").strip()
    if not inner:
        # Bare "India" with no state list — keep as explicitly India-wide.
        return {"scope": "multi-state", "states": [], "unknownTokens": ["India"]}

    lowered = inner
    for phrase, sentinel in _PROTECTED:
        lowered = re.sub(re.escape(phrase), sentinel, lowered, flags=re.IGNORECASE)

    tokens = re.split(r"\s*(?:,|/|&|\band\b)\s*", lowered, flags=re.IGNORECASE)
    states: list[str] = []
    unknown: list[str] = []
    for token in tokens:
        token = token.strip()
        if not token:
            continue
        if token in _SENTINELS:
            resolved: str | None = _SENTINELS[token]
        else:
            resolved = normalize_state_token(token)
        if resolved is None:
            unknown.append(token)
        elif resolved not in states:
            states.append(resolved)
    return {"scope": "multi-state", "states": states, "unknownTokens": unknown}


_DATE_RE = re.compile(r"^(\d{1,2})[.\-/](\d{1,2})[.\-/](\d{4})$")


def parse_date_token(token: str) -> str | None:
    """Parse one date token (dd.mm.yyyy or dd-mm-yyyy) to ISO, else None."""
    m = _DATE_RE.match(token.strip())
    if not m:
        return None
    day, month, year = (int(g) for g in m.groups())
    if not (1 <= day <= 31 and 1 <= month <= 12 and 1990 <= year <= 2026):
        return None
    return f"{year:04d}-{month:02d}-{day:02d}"


def parse_dates(raw: str) -> dict:
    """Parse the Date of Filing cell; multiple dates may be separated by
    newlines and/or ampersands. Returns parsed ISO dates in listed order
    plus any tokens that could not be parsed."""
    tokens = [t for t in re.split(r"[\n&]+", raw) if t.strip()]
    parsed: list[str] = []
    malformed: list[str] = []
    for token in tokens:
        iso = parse_date_token(token)
        if iso:
            parsed.append(iso)
        else:
            malformed.append(token.strip())
    return {"dates": parsed, "malformed": malformed}


def parse_app_numbers(raw: str) -> list[str]:
    """Split the App.No. cell into individual application numbers, kept as
    strings. Handles "1 & 2", "116 &117", "139, 379 & 497"."""
    tokens = re.split(r"\s*[,&]\s*", collapse_ws(raw))
    return [t for t in (t.strip() for t in tokens) if t]


_LOGO_RE = re.compile(r"\blogo\b", re.IGNORECASE)


def is_logo_registration(name: str) -> bool:
    return bool(_LOGO_RE.search(name))


def logo_base_name(name: str) -> str:
    """Name with logo markers removed, for matching a logo registration to
    its possible base (word-mark) entry."""
    cleaned = re.sub(r"\(\s*word\s*&\s*logo\s*\)", "", name, flags=re.IGNORECASE)
    cleaned = re.sub(r"\(\s*logo\s*\)", "", cleaned, flags=re.IGNORECASE)
    cleaned = _LOGO_RE.sub("", cleaned)
    return collapse_ws(cleaned)
