-- Run inside shop_demo, right after 01_schema.sql. Same data on every run.
BEGIN;

INSERT INTO customers (full_name, email, region, signup_date)
SELECT 'Customer ' || n,
       'customer' || n || '@example.com',
       (ARRAY['North', 'South', 'East', 'West'])[1 + (n * 7) % 4],
       DATE '2024-01-01' + (n * 37) % 365
FROM generate_series(1, 100) AS n;

INSERT INTO products (product_name, category, price) VALUES
    ('Wireless Mouse', 'Electronics', 799), ('Mechanical Keyboard', 'Electronics', 3499),
    ('USB-C Hub', 'Electronics', 1899), ('Bluetooth Speaker', 'Electronics', 2499),
    ('Noise Cancelling Headphones', 'Electronics', 7999), ('Cotton T-Shirt', 'Clothing', 499),
    ('Denim Jeans', 'Clothing', 1599), ('Hoodie', 'Clothing', 1299),
    ('Running Shoes', 'Footwear', 2999), ('Sandals', 'Footwear', 899),
    ('Office Chair', 'Furniture', 6999), ('Study Desk', 'Furniture', 5499),
    ('Bookshelf', 'Furniture', 3299), ('Water Bottle', 'Home', 349),
    ('Coffee Maker', 'Home', 4299), ('Desk Lamp', 'Home', 999),
    ('Yoga Mat', 'Sports', 699), ('Dumbbell Set', 'Sports', 2199),
    ('Backpack', 'Accessories', 1499), ('Wrist Watch', 'Accessories', 3999);

-- 600 orders spread from January 2025 to November 2026
INSERT INTO orders (customer_id, order_date, status)
SELECT 1 + (n * 17 + n / 7) % 100,
       DATE '2025-01-01' + ((n - 1) * 699) / 600,
       CASE WHEN n % 17 = 0 THEN 'cancelled'
            WHEN n % 23 = 0 THEN 'pending'
            ELSE 'completed' END
FROM generate_series(1, 600) AS n;

-- 1 to 3 items per order
INSERT INTO order_items (order_id, product_id, quantity, unit_price)
SELECT o.order_id, p.product_id, 1 + (o.order_id + k) % 3, p.price
FROM orders o
CROSS JOIN LATERAL generate_series(1, 1 + o.order_id % 3) AS k
JOIN products p
  ON p.product_id = 1 + (o.order_id * 7 + k * 5 + o.order_id / 11) % 20
ORDER BY o.order_id, k;

INSERT INTO payments (order_id, payment_date, method, amount, status)
SELECT o.order_id,
       o.order_date,
       (ARRAY['UPI', 'Card', 'Net Banking', 'Cash on Delivery'])[1 + (o.order_id * 3) % 4],
       SUM(i.quantity * i.unit_price),
       CASE WHEN o.status = 'completed' THEN 'paid' ELSE 'pending' END
FROM orders o
JOIN order_items i ON i.order_id = o.order_id
WHERE o.status <> 'cancelled'
GROUP BY o.order_id
ORDER BY o.order_id;

COMMIT;
