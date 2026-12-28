"""Decides whether two query results give the same answer."""

from itertools import permutations


def normalise(value):
    if isinstance(value, bool) or value is None:
        return repr(value)
    if isinstance(value, (int, float)):
        return f"{float(value):.2f}"
    # A month start may arrive with or without a time of day.
    return str(value).split("T00:00:00")[0]


def same_answer(expected: list[list], actual: list[list], ordered: bool = False) -> bool:
    """Column names are ignored, and extra columns in the answer are allowed.

    Every expected column must match one column of the answer, row by row.
    Row order matters only when "ordered" is true.
    """
    if len(expected) != len(actual):
        return False
    if not expected:
        return True
    want = [tuple(map(normalise, row)) for row in expected]
    got = [tuple(map(normalise, row)) for row in actual]
    if not ordered:
        want.sort()

    for columns in permutations(range(len(got[0])), len(want[0])):
        picked = [tuple(row[i] for i in columns) for row in got]
        if (picked if ordered else sorted(picked)) == want:
            return True
    return False
