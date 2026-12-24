# NOIR Café API Reference

Base URL: `https://noir-cafe-api.game-developer-mb.workers.dev`

All successful responses use `{ "success": true, "data": ... }`. Errors use `{ "success": false, "error": "..." }`. The public browser may call only customer-safe routes; management routes require `X-Admin-Key`.

| Method | Route | Access | Purpose |
|---|---|---|---|
| GET | `/api/health` | Public | Worker and D1 health probe |
| GET | `/api/menu` | Public | Active products, category metadata and prep minutes |
| GET | `/api/floorplan?date=YYYY-MM-DD&time=18:00&party=2&duration=90` | Public | Table capacity and reservation availability for a time window |
| POST | `/api/reservations` | Public | Create a seat/table reservation; server validates capacity and conflicts |
| POST | `/api/orders` | Public | Create an order and its customer/cashier/bar/kitchen tickets |
| POST | `/api/payments/demo` | Public | Simulate success or failure for an online demo payment |
| GET | `/api/orders/{number}?phone=...` | Customer verification | Retrieve a single order with tickets and ETA |
| GET | `/api/admin/orders` | Admin key | Read operational orders and tickets |
| PATCH | `/api/admin/orders/{id}` | Admin key | Change order status or record counter payment |
| PATCH | `/api/admin/tickets/{id}` | Admin key | Move an individual station ticket through queued/in-progress/done |
| GET | `/api/admin/reservations` | Admin key | Read reservations and their assigned tables |
| PATCH | `/api/admin/reservations/{id}` | Admin key | Change reservation status |
| GET | `/api/admin/analytics` | Admin key | Aggregated sales, daily revenue, station and category metrics |

## Reservation payload

```json
{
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

## Order payload notes

Product prices, available status, station assignment, add-on pricing and VIP table fees are recalculated from D1. Browser-submitted totals are not trusted. Dine-in orders may provide `tableId`, `tableNo`, `seatNo` and `partySize`; `tableFee` sent by the browser is informational only.

## Status vocabulary

- Orders: `received`, `preparing`, `ready`, `served`, `cancelled`.
- Station tickets: `queued`, `in_progress`, `done`.
- Reservations: `pending`, `confirmed`, `arrived`, `seated`, `completed`, `cancelled`, `no_show`.

The online payment endpoint is intentionally a simulation for academic demonstration only.
