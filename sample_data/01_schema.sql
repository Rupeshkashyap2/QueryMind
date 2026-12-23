-- Run inside shop_demo. WARNING: drops and rebuilds the demo tables.
DROP VIEW IF EXISTS sales;
DROP TABLE IF EXISTS payments, order_items, orders, products, customers;

CREATE TABLE customers (
    customer_id  INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    full_name    TEXT NOT NULL,
    email        TEXT NOT NULL UNIQUE,
    region       TEXT NOT NULL CHECK (region IN ('North', 'South', 'East', 'West')),
    signup_date  DATE NOT NULL
);

CREATE TABLE products (
    product_id    INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    product_name  TEXT NOT NULL UNIQUE,
    category      TEXT NOT NULL,
    price         NUMERIC(10, 2) NOT NULL CHECK (price > 0)
);

CREATE TABLE orders (
    order_id     INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    customer_id  INTEGER NOT NULL REFERENCES customers,
    order_date   DATE NOT NULL,
    status       TEXT NOT NULL CHECK (status IN ('completed', 'pending', 'cancelled'))
);

CREATE TABLE order_items (
    order_item_id  INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    order_id       INTEGER NOT NULL REFERENCES orders,
    product_id     INTEGER NOT NULL REFERENCES products,
    quantity       INTEGER NOT NULL CHECK (quantity > 0),
    unit_price     NUMERIC(10, 2) NOT NULL CHECK (unit_price > 0)
);

CREATE TABLE payments (
    payment_id    INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    order_id      INTEGER NOT NULL UNIQUE REFERENCES orders,
    payment_date  DATE NOT NULL,
    method        TEXT NOT NULL CHECK (method IN ('UPI', 'Card', 'Net Banking', 'Cash on Delivery')),
    amount        NUMERIC(12, 2) NOT NULL CHECK (amount > 0),
    status        TEXT NOT NULL CHECK (status IN ('paid', 'pending'))
);

-- One row per product sold in a completed order.
CREATE VIEW sales AS
SELECT o.order_id,
       o.order_date,
       c.region,
       p.product_name,
       p.category,
       i.quantity,
       i.quantity * i.unit_price AS sales
FROM order_items i
JOIN orders o    ON o.order_id = i.order_id
JOIN customers c ON c.customer_id = o.customer_id
JOIN products p  ON p.product_id = i.product_id
WHERE o.status = 'completed';
