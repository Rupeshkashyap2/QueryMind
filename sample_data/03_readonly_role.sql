-- Run inside shop_demo. Creates the user QueryMind uses to run AI-written SQL.
DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'querymind_reader') THEN
        CREATE ROLE querymind_reader LOGIN;
    END IF;
END
$$;

REVOKE CONNECT ON DATABASE querymind_app FROM PUBLIC;
REVOKE TEMPORARY ON DATABASE shop_demo FROM PUBLIC;
REVOKE CREATE ON SCHEMA public FROM PUBLIC;

GRANT CONNECT ON DATABASE shop_demo TO querymind_reader;
GRANT USAGE ON SCHEMA public TO querymind_reader;
GRANT SELECT ON customers, products, orders, order_items, payments, sales TO querymind_reader;

ALTER ROLE querymind_reader SET default_transaction_read_only = on;
ALTER ROLE querymind_reader SET statement_timeout = '5s';
