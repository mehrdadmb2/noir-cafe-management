# NOIR Café API Reference — v1.5.1

Base URL: `https://noir-cafe-api.game-developer-mb.workers.dev`

Successful responses use `{ "success": true, "data": ... }`. Errors use `{ "success": false, "error": "..." }` and an HTTP status. Requests from GitHub Pages must use the configured CORS origin. Public write routes apply best-effort per-IP rate limits (per Worker isolate).

## Access modes

- `DEMO_MODE=true`: public university/demo access; admin routes do not require a password.
- `DEMO_MODE=false`: operational routes require `X-Admin-Key` matching the Cloudflare Worker Secret `ADMIN_KEY`.
- `TELEGRAM_BOT_TOKEN` and `TELEGRAM_CHAT_IDS` are optional Worker Secrets; the legacy `TELEGRAM_CHAT_ID` remains supported as a fallback when `TELEGRAM_CHAT_IDS` is not configured. `TELEGRAM_CHAT_IDS` accepts a comma/semicolon/whitespace/newline-separated list of up to 25 unique personal, group, supergroup or public channel IDs.

**Do not use the public demo mode with real customer data or real payments.**

## Endpoints

| Method | Route | Access in demo mode | Purpose |
|---|---|---|---|
| GET | `/` | Public | API overview and route list |
| GET | `/api/health` | Public | Worker and D1 health (`SELECT 1`) |
| GET | `/api/menu` | Public | Active products, category metadata and prep minutes |
| GET | `/api/floorplan?date=YYYY-MM-DD&time=18:00&party=2&duration=90` | Public | Table capacity and date/time-overlap conflicts |
| POST | `/api/reservations` | Public | Create a table/seat reservation |
| POST | `/api/orders` | Public | Validate prices and create orders/Tickets |
| POST | `/api/payments/demo` | Public | Simulate success/failure for demo payment |
| GET | `/api/orders/{number}?phone=...` | Customer verification | Read a single order, ETA and Ticket states |
| GET | `/api/admin/orders` | Public in demo; key otherwise | Read operational orders and Ticket details |
| PATCH | `/api/admin/orders/{id}` | Public in demo; key otherwise | Update order/payment status |
| PATCH | `/api/admin/tickets/{id}` | Public in demo; key otherwise | Queue → in progress → done |
| GET | `/api/admin/reservations` | Public in demo; key otherwise | Read reservations and assigned tables |
| PATCH | `/api/admin/reservations/{id}` | Public in demo; key otherwise | Update reservation status |
| GET | `/api/admin/analytics` | Public in demo; key otherwise | Sales, daily revenue, station and category metrics |

## Reservation payload

```json
{
  "clientRequestId": "browser-generated-stable-reservation-id",
  "customerName": "Example Guest",
  "phone": "09120000000",
  "partySize": 2,
  "date": "2026-12-26",
  "time": "18:00",
  "duration": 90,
  "tableId": "AQ01",
  "seats": [1, 2],
  "notes": "Window-side preference"
}
```

The Worker validates dates, opening hours, active table status, seat capacity and time overlap. Keep `clientRequestId` unchanged across retries for the same booking; the Worker uses a unique D1 index to return the existing reservation. The service fee for VIP/aquarium/terrace tables is calculated from `cafe_tables.reservation_fee`.

## Order payload

```json
{
  "clientRequestId": "browser-generated-stable-request-id",
  "customerName": "Example Guest",
  "phone": "09120000000",
  "fulfillment": "takeaway",
  "deliveryAddress": "Optional pickup/delivery details",
  "partySize": 2,
  "serviceDate": "2026-12-31",
  "serviceTime": "19:00",
  "occupancyMinutes": 90,
  "notes": "Please call on arrival",
  "paymentMethod": "online_demo",
  "items": [
    {
      "productId": "iced-latte",
      "quantity": 1,
      "size": "large",
      "milk": "oat",
      "temperature": "iced",
      "extras": ["extra-shot", "vanilla"],
      "note": "No straw"
    }
  ]
}
```

For `fulfillment="dinein"`, `tableId`, `tableNo` and comma-separated `seatNo` are mandatory. `serviceDate` (`YYYY-MM-DD`), `serviceTime` (`HH:mm`) and `occupancyMinutes` define the selected table time window. The floorplan blocks only overlapping active reservations or active dine-in orders; old order creation timestamps are not treated as all-day reservations. A pending online dine-in checkout has a 10-minute temporary table hold. A late demo-payment attempt revalidates the table and returns HTTP 409 if a new overlapping reservation/order has taken the slot. `clientRequestId` should remain unchanged across retries for one checkout; the Worker uses a unique D1 index to return the previously created order rather than duplicating it. For `takeaway`, table fields are ignored and `deliveryAddress` is optional. Browser-submitted totals and table fees are never trusted: the Worker reloads product prices and table fees from D1.

## Telegram message format

Order and reservation notifications use Telegram `parse_mode=HTML` with escaped customer input. The message includes copyable values in `<code>`, item notes and customer notes in `<blockquote>`, amount breakdown in `<pre>`, and inline links to staff workspaces. Notification errors never roll back a valid order/reservation.

## Status values

- Orders: `received`, `preparing`, `ready`, `served`, `cancelled`.
- Station Tickets: `queued`, `in_progress`, `done`.
- Reservations: `pending`, `confirmed`, `arrived`, `seated`, `completed`, `cancelled`, `no_show`.
- Payments: `pending`, `paid`, `failed`.

The payment endpoint is a simulation only.
