from evaluation.compare import same_answer


def test_ignores_column_order_row_order_and_extra_columns():
    expected = [["North", 10], ["South", 20]]
    assert same_answer(expected, [[20.0, "South", "x"], [10.001, "North", "y"]])


def test_different_values_fail():
    assert not same_answer([["North", 10]], [["North", 11]])
    assert not same_answer([[1], [2]], [[1]])
    # The right values attached to the wrong rows are still wrong.
    assert not same_answer([["a", 1], ["b", 2]], [["a", 2], ["b", 1]])


def test_order_matters_when_asked():
    assert not same_answer([[1], [2]], [[2], [1]], ordered=True)
    assert same_answer([["2026-01-01", 5]], [["2026-01-01T00:00:00", 5]], ordered=True)
