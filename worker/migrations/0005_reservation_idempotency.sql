-- Prevent duplicate reservations when a client retries after an ambiguous timeout.
ALTER TABLE reservations ADD COLUMN client_request_id TEXT NOT NULL DEFAULT '';
CREATE UNIQUE INDEX IF NOT EXISTS idx_reservations_client_request_id
  ON reservations(client_request_id)
  WHERE client_request_id <> '';
