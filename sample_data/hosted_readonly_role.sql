-- For a hosted database such as Neon. Run inside shop_demo with psql,
-- after 01_schema.sql and 02_seed.sql. It asks for the reader's password.
\prompt 'Password for querymind_reader: ' reader_password

SELECT 'CREATE ROLE querymind_reader LOGIN PASSWORD ' || quote_literal(:'reader_password')
WHERE NOT EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'querymind_reader') \gexec
ALTER ROLE querymind_reader PASSWORD :'reader_password';

-- The reader must not reach the history database.
SELECT 'REVOKE CONNECT ON DATABASE querymind_app FROM PUBLIC'
WHERE EXISTS (SELECT 1 FROM pg_database WHERE datname = 'querymind_app') \gexec

REVOKE TEMPORARY ON DATABASE :"DBNAME" FROM PUBLIC;
REVOKE CREATE ON SCHEMA public FROM PUBLIC;

GRANT CONNECT ON DATABASE :"DBNAME" TO querymind_reader;
GRANT USAGE ON SCHEMA public TO querymind_reader;
GRANT SELECT ON customers, products, orders, order_items, payments, sales TO querymind_reader;

ALTER ROLE querymind_reader SET default_transaction_read_only = on;
ALTER ROLE querymind_reader SET statement_timeout = '5s';
