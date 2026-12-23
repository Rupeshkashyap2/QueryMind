import pytest

from app.security.sql_validator import SQLValidationError, validate_sql

TABLES = ["customers", "products", "orders", "order_items", "payments", "sales"]

SAFE = [
    "SELECT product_name, SUM(sales) AS total FROM sales GROUP BY product_name ORDER BY total DESC LIMIT 5",
    "SELECT * FROM public.orders WHERE status = 'completed';",
    "SELECT DATE_TRUNC('month', order_date) AS month, SUM(sales) FROM sales GROUP BY 1 ORDER BY 1",
    "SELECT TO_CHAR(order_date, 'YYYY-MM') AS m, COUNT(*) FROM orders GROUP BY m",
    "SELECT EXTRACT(YEAR FROM order_date), ROUND(AVG(sales), 2) FROM sales GROUP BY 1",
    "WITH t AS (SELECT region, SUM(sales) AS s FROM sales GROUP BY region) "
    "SELECT region, s, RANK() OVER (ORDER BY s DESC) FROM t",
    "SELECT COALESCE(NULLIF(full_name, ''), 'x') FROM customers WHERE email ILIKE '%@example.com' AND region = 'East'",
    "SELECT CASE WHEN price > 1000 THEN 'high' ELSE 'low' END FROM products",
    "SELECT * FROM sales WHERE order_date >= CURRENT_DATE - INTERVAL '30 days'",
    "SELECT SUM(sales)::numeric / NULLIF(COUNT(DISTINCT order_id), 0) FROM sales",
    "SELECT method FROM payments UNION SELECT status FROM orders",
]

UNSAFE = [
    "DELETE FROM orders",
    "UPDATE products SET price = 1",
    "INSERT INTO products VALUES (1)",
    "DROP TABLE orders",
    "ALTER TABLE orders ADD x int",
    "TRUNCATE orders",
    "GRANT SELECT ON orders TO public",
    "SELECT 1; DROP TABLE orders",
    "SELECT * INTO copy_of_orders FROM orders",
    "SELECT * FROM orders FOR UPDATE",
    "WITH d AS (DELETE FROM orders RETURNING *) SELECT * FROM d",
    "SELECT pg_sleep(10)",
    "SELECT pg_read_file('/etc/passwd')",
    "SELECT pg_catalog.pg_sleep(1)",
    "SELECT set_config('statement_timeout', '0', false)",
    "SELECT version()",
    "SELECT current_user",
    "SELECT repeat('a', 1000000000)",
    "SELECT * FROM generate_series(1, 1000000000)",
    "SELECT * FROM pg_user",
    "SELECT * FROM information_schema.tables",
    "SELECT * FROM secrets",
    'SELECT * FROM "Orders"',
    "SELECT (SELECT passwd FROM pg_shadow LIMIT 1) FROM orders",
    "WITH pg_user AS (SELECT * FROM pg_user) SELECT * FROM pg_user",
    "SELECT * FROM (WITH secrets AS (SELECT 1) SELECT * FROM secrets) a, secrets",
    "WITH RECURSIVE r AS (SELECT 1 UNION ALL SELECT 1 FROM r) SELECT * FROM r",
    "SELECT 'pg_authid'::regclass",
    "SELECT CAST(1 AS regrole)",
    "EXPLAIN ANALYZE DELETE FROM orders",
    "COPY orders TO '/tmp/x'",
    "SET default_transaction_read_only = off",
    "this is not sql",
    "",
]


@pytest.mark.parametrize("sql", SAFE)
def test_safe_queries_pass(sql):
    assert validate_sql(sql, TABLES)


@pytest.mark.parametrize("sql", UNSAFE)
def test_unsafe_queries_are_rejected(sql):
    with pytest.raises(SQLValidationError):
        validate_sql(sql, TABLES)
