# NOIR Café — Operations Handbook v1.5.1

## Staff workspaces

| Page | Role | Primary responsibility |
|---|---|---|
| `admin.html` | Manager | KPI, revenue, order mix, staff queues, reservation and occupancy overview |
| `cashier.html` | Cashier | Pending payments, counter settlement, payment status and customer receipts |
| `bar.html` | Barista | Espresso, brewed coffee, hot/cold drinks, tea, matcha, smoothies and mocktails |
| `kitchen.html` | Kitchen / pastry | Breakfast, sandwiches, cakes, cheesecake, bakery and plated desserts |
| `waiter.html` | Waiter | Ready orders, table/seat assignment and handoff confirmation |
| `host.html` | Host / reception | Reservations, guest arrivals, seating, table availability and room utilization |

All roles use the same order/Ticket IDs. Actions update the shared Worker/D1 record when the API is available; if the service cannot be reached, demo actions are stored locally in that browser and the UI indicates `LOCAL DEMO`.

## Password-free academic demo

`DEMO_MODE=true` is intentional for the public university showcase. The customer website and all staff workspaces open without a PIN or admin key. The Worker bypasses admin authorization while this flag is enabled.

**This is not production security. Do not enter real customer names, phone numbers, private addresses or real payment information.** For production, set `DEMO_MODE=false`, set `ADMIN_KEY` as a Cloudflare Secret and implement separate role permissions/session authentication.

## Customer order journey

1. Search/filter the 52-product menu and customize size, temperature, milk, extras and item note.
2. Select dine-in or takeaway. Dine-in requires a table/seat map selection; takeaway does not require a table and accepts optional pickup/delivery details.
3. Submit the order. The Worker validates the contact details and reloads prices, availability, prep times and table fee from D1.
4. A demo payment may be accepted/declined. If the API is offline, the demo flow continues locally without sending a local order ID to the Worker payment endpoint.
5. Create Customer and Cashier copies plus Bar and/or Kitchen production Tickets based on ordered products.
6. Staff move each production Ticket from `queued` to `in_progress` and then `done`.
7. Once all production Tickets finish, the order becomes `ready`; the waiter or counter marks it `served` after handoff.
8. Customer receipt, station receipts and tracking view show order details, selected options, amounts and status.

## Table selection and reservations

1. Pick date, arrival time, party size and visit duration.
2. Choose one of six zones: Main Room, Window, Aquarium, Terrace, VIP Lounge or Bar Counter.
3. Select an available table and the starting seat. The UI allocates the required seat numbers at that table.
4. The map renders local sample tables immediately, then refreshes against `/api/floorplan` with a bounded request timeout.
5. The Worker verifies table status, capacity and overlapping reservations before saving. Order and reservation request keys are reused for network retries, avoiding duplicate records and repeat notifications.

## Time and workload estimates

- Each product has `prep_minutes` and a production station (`bar` or `kitchen`).
- Product quantity adds extra effort to station workload.
- The order ETA uses the slower of the two station workloads plus a hand-off buffer.
- Ticket target times are estimates; a timer alone never changes a Ticket to `done`.

## Telegram notifications

Set `TELEGRAM_BOT_TOKEN` and `TELEGRAM_CHAT_IDS` in Worker Secrets. Separate destinations with commas, semicolons, spaces or newlines (up to 25 unique recipients); the legacy single `TELEGRAM_CHAT_ID` is used only when the new list is not configured. Order and reservation messages include customer contact, order/booking code, chosen fulfillment/table, each product and its options, item/customer notes, address where provided, payment method, fee breakdown and ETA. `<code>` values are copyable; customer notes use blockquotes; totals use a preformatted block. Inline buttons open the admin, cashier, bar and kitchen pages.

## Local demo behavior

Set `API_BASE_URL` to an empty string in `assets/js/config.js` to force browser-local mode. Local orders and reservations use `localStorage` and are visible only in that browser/device. When API requests time out, return network/CORS errors or server-side 5xx, the front-end can fall back to local demo behavior. Validation/conflict errors (4xx) are shown rather than silently bypassed.

## Production checklist

Before real café operation, add staff-specific authentication and authorization, audit logs, concurrency-safe reservations, real inventory control, payment-provider integration, notification retries, rate limiting, retention/backup rules and privacy/legal review.
