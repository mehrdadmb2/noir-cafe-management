# NOIR Café Worker

This directory contains the Cloudflare Worker API and D1 migrations for NOIR Café.

## Configure

1. Preserve the existing `database_id` in `wrangler.toml`; the tracked value `REPLACE_WITH_D1_DATABASE_ID` is a placeholder for a new checkout.
2. Install dependencies with `npm install`.
3. Authenticate with `npx wrangler login`.
4. Inspect migration status with `npx wrangler d1 migrations list noir-cafe-db --remote`.
5. Apply pending migrations with `npx wrangler d1 migrations apply noir-cafe-db --remote`.
6. Set `ADMIN_KEY` as a Cloudflare secret, then deploy with `npx wrangler deploy`.

## New v1.2.0 migration

`migrations/0002_experience_upgrade.sql` adds 50 active menu items, the 20-table floorplan, reservations, VIP table fees, order ETAs and station ticket estimates. It retains the original `0001_init.sql` schema and upgrades it in place. Do not create a replacement D1 database if an existing database already holds orders.

## Endpoints

See [API reference](../docs/api-reference.md). Health: `/api/health`; menu: `/api/menu`; floorplan: `/api/floorplan`; reservations: `/api/reservations`; analytics: `/api/admin/analytics`.

Online payments are intentionally simulated for academic demonstration.
