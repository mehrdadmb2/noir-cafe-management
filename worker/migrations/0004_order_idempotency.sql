-- v1.3.0 reliability: deduplicate client retries after slow/ambiguous network responses.
ALTER TABLE orders ADD COLUMN client_request_id TEXT NOT NULL DEFAULT '';
CREATE UNIQUE INDEX IF NOT EXISTS idx_orders_client_request_id
  ON orders(client_request_id)
  WHERE client_request_id <> '';
