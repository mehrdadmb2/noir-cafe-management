# NOIR Café Worker · v1.4.0

Cloudflare Worker API and D1 schema for NOIR Café.

## Deploy / upgrade

1. Keep the `database_id` of the existing D1 database in `wrangler.toml`. Never create a replacement database for an existing installation.
2. Run `npm install` and `npx wrangler login`.
3. Check pending migrations: `npx wrangler d1 migrations list noir-cafe-db --remote`.
4. Apply migrations: `npx wrangler d1 migrations apply noir-cafe-db --remote`.
5. Deploy: `npx wrangler deploy`.

### v1.4.0 migration

`migrations/0006_order_service_window.sql` adds the local dine-in service window (`service_date`, `service_time`, `occupancy_minutes`) and an availability lookup index. The floorplan only blocks a table when an active reservation or active dine-in order overlaps the selected date/time interval. Unpaid online dine-in checkouts hold a table for ten minutes; after that the hold expires, and a late payment is revalidated against current availability. Takeaway orders do not need a table and keep `tableRecord` null by design.

## Access and secrets

`DEMO_MODE=true` keeps staff workspaces password-free for the public academic demo. This is not production authentication. Optional Telegram credentials are `TELEGRAM_BOT_TOKEN` and `TELEGRAM_CHAT_ID`, configured with `npx wrangler secret put ...`.

## Endpoints

See [API reference](../docs/api-reference.md). Health: `/api/health`; menu: `/api/menu`; availability: `/api/floorplan`; reservations: `/api/reservations`; orders: `/api/orders`; payment simulation: `/api/payments/demo`; analytics: `/api/admin/analytics`.

All payment flows are simulations only.
