"""Kannada and English names compared by sound.

Land records (RTC, Pahani) are written in Kannada script; case files are usually typed in English.
`ಲಕ್ಷ್ಮಮ್ಮ`, `Lakshmamma` and `Laxmamma` are one person, and a byte comparison says three. This module
reads Kannada script into Latin letters, reduces both sides to a sound key, and says whether two
names are the same, probably the same but spelled differently, or different. A person decides;
this only explains what it saw. frontend/src/lib/kannada.ts is the same algorithm, and both are
pinned to tests/fixtures/kannada_names.json.
"""

from __future__ import annotations

import re
import unicodedata

VIRAMA = "್"
ANUSVARA = "ಂ"
VISARGA = "ಃ"
NUKTA = "಼"

VOWELS = {
    "ಅ": "a",
    "ಆ": "aa",
    "ಇ": "i",
    "ಈ": "ee",
    "ಉ": "u",
    "ಊ": "oo",
    "ಋ": "ru",
    "ಎ": "e",
    "ಏ": "e",
    "ಐ": "ai",
    "ಒ": "o",
    "ಓ": "o",
    "ಔ": "au",
}
SIGNS = {
    "ಾ": "aa",
    "ಿ": "i",
    "ೀ": "ee",
    "ು": "u",
    "ೂ": "oo",
    "ೃ": "ru",
    "ೆ": "e",
    "ೇ": "e",
    "ೈ": "ai",
    "ೊ": "o",
    "ೋ": "o",
    "ೌ": "au",
}
CONSONANTS = {
    "ಕ": "k",
    "ಖ": "kh",
    "ಗ": "g",
    "ಘ": "gh",
    "ಙ": "n",
    "ಚ": "ch",
    "ಛ": "chh",
    "ಜ": "j",
    "ಝ": "jh",
    "ಞ": "n",
    "ಟ": "t",
    "ಠ": "th",
    "ಡ": "d",
    "ಢ": "dh",
    "ಣ": "n",
    "ತ": "t",
    "ಥ": "th",
    "ದ": "d",
    "ಧ": "dh",
    "ನ": "n",
    "ಪ": "p",
    "ಫ": "ph",
    "ಬ": "b",
    "ಭ": "bh",
    "ಮ": "m",
    "ಯ": "y",
    "ರ": "r",
    "ಱ": "r",
    "ಲ": "l",
    "ವ": "v",
    "ಶ": "sh",
    "ಷ": "sh",
    "ಸ": "s",
    "ಹ": "h",
    "ಳ": "l",
    "ೞ": "l",
}
DIGITS = str.maketrans("೦೧೨೩೪೫೬೭೮೯", "0123456789")
# How initials are written out in Kannada records: ಕೆ. ನಾಗರಾಜು is K. Nagaraju.
INITIALS = {
    "ಎ": "a",
    "ಬಿ": "b",
    "ಸಿ": "c",
    "ಡಿ": "d",
    "ಇ": "e",
    "ಎಫ್": "f",
    "ಜಿ": "g",
    "ಎಚ್": "h",
    "ಹೆಚ್": "h",
    "ಐ": "i",
    "ಜೆ": "j",
    "ಕೆ": "k",
    "ಎಲ್": "l",
    "ಎಂ": "m",
    "ಎನ್": "n",
    "ಒ": "o",
    "ಓ": "o",
    "ಪಿ": "p",
    "ಕ್ಯೂ": "q",
    "ಆರ್": "r",
    "ಎಸ್": "s",
    "ಟಿ": "t",
    "ಯು": "u",
    "ವಿ": "v",
    "ಡಬ್ಲ್ಯೂ": "w",
    "ವೈ": "y",
    "ಜೆಡ್": "z",
}

KANNADA = re.compile("[ಀ-೿]")


def has_kannada(text: str) -> bool:
    return bool(KANNADA.search(text or ""))


def kannada_digits_to_ascii(text: str) -> str:
    return text.translate(DIGITS)


def _romanize_word(word: str) -> str:
    if word in INITIALS:
        return INITIALS[word]
    out: list[str] = []
    i, n = 0, len(word)
    while i < n:
        ch = word[i]
        if ch in CONSONANTS:
            out.append(CONSONANTS[ch])
            nxt = word[i + 1] if i + 1 < n else ""
            if nxt == NUKTA:
                i += 1
                nxt = word[i + 1] if i + 1 < n else ""
            if nxt == VIRAMA:
                i += 2
                continue
            if nxt in SIGNS:
                out.append(SIGNS[nxt])
                i += 2
                continue
            out.append("a")
        elif ch in VOWELS:
            out.append(VOWELS[ch])
        elif ch == ANUSVARA:
            nxt = word[i + 1] if i + 1 < n else ""
            out.append("m" if CONSONANTS.get(nxt, "")[:1] in {"p", "b", "m"} else "n")
        elif ch == VISARGA:
            out.append("h")
        elif ch.isdigit():
            out.append(kannada_digits_to_ascii(ch))
        elif not KANNADA.match(ch):
            out.append(ch)
        i += 1
    return "".join(out)


def romanize(text: str) -> str:
    """Kannada script in the spelling an English record would most likely use; other text unchanged."""
    words = []
    for w in re.split(r"(\s+)", text):
        if not has_kannada(w):
            words.append(w)
            continue
        core = w.rstrip(".")
        r = _romanize_word(core)
        if len(r) > 1 and core not in INITIALS:
            r = r.replace("aa", "a")  # ನಾಗರಾಜು is written Nagaraju far more often than Naagaraaju
        words.append((r[:1].upper() + r[1:]) + w[len(core) :])
    return "".join(words)


_SOUNDS = [
    ("aiah", "aya"),  # Thimmaiah is Timmayya
    ("iah", "ya"),
    ("ksh", "ks"),
    ("x", "ks"),
    ("chh", "c"),
    ("ch", "c"),
    ("sh", "s"),
    ("th", "t"),
    ("dh", "d"),
    ("bh", "b"),
    ("kh", "k"),
    ("gh", "g"),
    ("ph", "p"),
    ("jh", "j"),
    ("ow", "au"),
    ("w", "v"),
    ("z", "j"),
    ("q", "k"),
    ("ee", "i"),
    ("ii", "i"),
    ("oo", "u"),
    ("uu", "u"),
    ("aa", "a"),
    ("ou", "au"),
]


def _token_key(token: str) -> str:
    t = unicodedata.normalize("NFKD", token.lower())
    t = re.sub(r"[^a-z]", "", t)
    for a, b in _SOUNDS:
        t = t.replace(a, b)
    t = re.sub(r"(.)\1+", r"\1", t)
    # Kannada place endings written the English way: ಊರು (-ooru) is -ur (Kuduru, Kudur);
    # ಪಟ್ಟಣ (-pattana, "town") is -patna (Channapattana, Channapatna).
    return re.sub(r"patana$", "patna", re.sub(r"uru$", "ur", t))


def tokens(name: str) -> list[str]:
    """Sound keys of a name's words in written order, parenthetical notes dropped."""
    name = re.sub(r"\([^)]*\)", " ", name or "")
    name = romanize(name)
    return [k for k in (_token_key(w) for w in re.split(r"[\s.,]+", name)) if k]


def _ratio(a: str, b: str) -> float:
    if not a and not b:
        return 1.0
    prev = list(range(len(b) + 1))
    for i, ca in enumerate(a, 1):
        cur = [i]
        for j, cb in enumerate(b, 1):
            cur.append(min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (ca != cb)))
        prev = cur
    return 1 - prev[-1] / max(len(a), len(b))


LIKELY = 0.8


def compare_names(document: str, case: str) -> dict:
    """`match`, `likely_match` or `mismatch`, with the readings and a sentence saying why."""
    a, b = sorted(tokens(document)), sorted(tokens(case))
    words_a, words_b = [t for t in tokens(document) if len(t) > 1], [t for t in tokens(case) if len(t) > 1]
    full_a, full_b = [t for t in a if len(t) > 1], [t for t in b if len(t) > 1]
    init_a, init_b = [t for t in a if len(t) == 1], [t for t in b if len(t) == 1]
    reading = romanize(re.sub(r"\([^)]*\)", "", document)).strip() if has_kannada(document) else None
    result = {"reading": reading, "score": 0.0}

    def initials_fit(inits: list[str], other: list[str]) -> bool:
        return all(any(o.startswith(i) for o in other) for i in inits)

    if not full_a or not full_b:
        return {**result, "status": "mismatch", "reason": "no_name"}
    joined = "".join(words_a) == "".join(words_b)  # Hosa Halli is Hosahalli
    if (full_a == full_b or joined) and init_a == init_b:
        return {**result, "status": "match", "score": 1.0, "reason": "same_sound" if (reading or a != b) else "same"}
    score = round(_ratio(" ".join(full_a), " ".join(full_b)), 3)
    expanded = initials_fit(init_a, b) and initials_fit(init_b, a)
    # An initial on one side may be a whole word on the other (K Nagaraju, Nagaraju Krishnappa).
    fa = [t for t in full_a if not any(len(i) == 1 and t.startswith(i) for i in init_b)] or full_a
    fb = [t for t in full_b if not any(len(i) == 1 and t.startswith(i) for i in init_a)] or full_b
    core = round(_ratio(" ".join(fa), " ".join(fb)), 3)
    best = max(score, core)
    if expanded and best >= LIKELY:
        return {
            **result,
            "status": "likely_match",
            "score": best,
            "reason": "initial" if core == 1.0 and score < 1.0 else "spelling",
        }
    return {**result, "status": "mismatch", "score": best, "reason": "different"}
