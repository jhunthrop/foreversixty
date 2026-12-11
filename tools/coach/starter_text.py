"""Numbers as words, the way a starter persona says them (it carries no digits outside its drills)."""

from __future__ import annotations

THOUSAND = 1000
HUNDRED = 100
TWENTY = 20
TEN = 10

SMALL = (
    "zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen "
    "fifteen sixteen seventeen eighteen nineteen"
).split()
TENS = "_ _ twenty thirty forty fifty sixty seventy eighty ninety".split()


def number_words(n: int) -> str:
    if n >= THOUSAND:
        rest = f" {number_words(n % THOUSAND)}" if n % THOUSAND else ""
        return f"{number_words(n // THOUSAND)} thousand{rest}"
    if n < TWENTY:
        return SMALL[n]
    if n < HUNDRED:
        return TENS[n // TEN] + (f"-{SMALL[n % TEN]}" if n % TEN else "")
    rest = f" {number_words(n % HUNDRED)}" if n % HUNDRED else ""
    return f"{SMALL[n // HUNDRED]} hundred{rest}"
