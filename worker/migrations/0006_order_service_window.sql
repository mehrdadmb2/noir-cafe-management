-- Store the local service window for a dine-in order. Availability is checked against this interval,
-- never against the order creation timestamp, which may differ from the customer's local timezone.
ALTER TABLE orders ADD COLUMN service_date TEXT NOT NULL DEFAULT '';
ALTER TABLE orders ADD COLUMN service_time TEXT NOT NULL DEFAULT '';
ALTER TABLE orders ADD COLUMN occupancy_minutes INTEGER NOT NULL DEFAULT 90;
CREATE INDEX IF NOT EXISTS idx_orders_table_service_window
  ON orders(table_id, service_date, status, service_time);
