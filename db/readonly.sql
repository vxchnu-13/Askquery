-- Run in Neon SQL Editor. Replace the password THERE only; never commit the real one.
CREATE ROLE askquery_ro WITH LOGIN PASSWORD 'CHANGE_ME';

GRANT USAGE ON SCHEMA public TO askquery_ro;
GRANT SELECT ON customers, products, orders, order_items TO askquery_ro;

ALTER ROLE askquery_ro SET statement_timeout = '5s';
ALTER ROLE askquery_ro SET default_transaction_read_only = on;
