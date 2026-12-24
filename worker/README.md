# NOIR Café Worker · v1.5.1

Cloudflare Worker API and D1 schema for NOIR Café.

## Deploy / upgrade

1. Keep the `database_id` of the existing D1 database in `wrangler.toml`. Never create a replacement database for an existing installation.
2. Run `npm install` and `npx wrangler login`.
3. Check pending migrations: `npx wrangler d1 migrations list noir-cafe-db --remote`.
4. Apply migrations: `npx wrangler d1 migrations apply noir-cafe-db --remote`.
5. Deploy: `npx wrangler deploy`.

### Existing D1 schema (introduced in v1.4.0)

`migrations/0006_order_service_window.sql` adds the local dine-in service window (`service_date`, `service_time`, `occupancy_minutes`) and an availability lookup index. The floorplan only blocks a table when an active reservation or active dine-in order overlaps the selected date/time interval. Unpaid online dine-in checkouts hold a table for ten minutes; after that the hold expires, and a late payment is revalidated against current availability. Takeaway orders do not need a table and keep `tableRecord` null by design.

## Access and secrets

`DEMO_MODE=true` keeps staff workspaces password-free for the public academic demo. This is not production authentication. Set `TELEGRAM_BOT_TOKEN` and `TELEGRAM_CHAT_IDS` as Worker Secrets. `TELEGRAM_CHAT_IDS` accepts comma-, semicolon-, space- or newline-separated chat IDs, for example `123456789,-1001234567890,987654321`. The previous `TELEGRAM_CHAT_ID` secret remains supported as a fallback when `TELEGRAM_CHAT_IDS` is not configured. Up to 25 unique IDs are accepted; personal IDs, negative group/supergroup IDs and public `@channel` usernames are supported. Each recipient is notified independently, so one delivery failure does not block others.

```powershell
npx wrangler secret put TELEGRAM_BOT_TOKEN
npx wrangler secret put TELEGRAM_CHAT_IDS
# When prompted, enter: 123456789,-1001234567890,987654321
npx wrangler deploy
```

No D1 migration is added in v1.5.1; keep the existing database and deploy the updated Worker.

## Endpoints

See [API reference](../docs/api-reference.md). Health: `/api/health`; menu: `/api/menu`; availability: `/api/floorplan`; reservations: `/api/reservations`; orders: `/api/orders`; payment simulation: `/api/payments/demo`; analytics: `/api/admin/analytics`.

All payment flows are simulations only.
