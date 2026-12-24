# NOIR Café — Operations Handbook

## Workspaces

| Page | Role | Primary responsibility |
|---|---|---|
| `admin.html` | Manager | Revenue, order mix, live order list, reservations and operational overview |
| `cashier.html` | Cashier | Pending counter payments, payment confirmation and receipt hand-off |
| `bar.html` | Barista | Espresso, brewed coffee, hot drinks, iced drinks, tea, matcha, smoothies and mocktails |
| `kitchen.html` | Kitchen / pastry | Breakfast, sandwiches, cakes, cheesecake, bakery and plated desserts |
| `waiter.html` | Waiter | Ready-to-serve orders and dine-in table delivery |
| `host.html` | Host / reception | Guest arrival, seating, reservation lifecycle and room utilization |

Every workspace shares the same order and ticket IDs. The UI is role-focused, while the deployed API currently protects all operational endpoints with the manager's `ADMIN_KEY`; do not expose this key in source control or embed it in the customer site.

## Customer journey

1. Browse the product catalogue and customize size, temperature, milk and additions where applicable.
2. Select dine-in or takeaway. For dine-in, choose a table and seat on the interactive floorplan.
3. Submit the order. The Worker reloads product and table data from D1 and recalculates the amount server-side.
4. The system creates customer/cashier copies plus bar and/or kitchen tickets depending on the ordered products.
5. A preparation estimate is calculated from the station workload and each product's prep minutes.
6. Staff move tickets from `queued` to `in_progress` and then `done`. Once all production tickets are done, the order can move to ready and then served.
7. The receipt can be printed; the customer can follow the order with order number and phone.

## Reservation journey

1. Choose date, arrival time, party size and visit duration.
2. Pick a zone: Main Room, Window, Aquarium, Terrace, VIP Lounge or Bar Counter.
3. Select an available table and assign the required seat numbers.
4. The API verifies capacity and time overlap before creating the reservation.
5. The host marks the reservation as arrived, seated, completed, cancelled or no-show.

## Floorplan

The plan contains 20 tables with IDs `A01–A06`, `W01–W03`, `AQ01–AQ03`, `T01–T03`, `V01–V02` and `B01–B03`. Coordinates are relative percentages so the map can resize. VIP/aquarium/terrace service fees are stored on the server in `cafe_tables.reservation_fee` and returned as metadata; the Worker applies the fee to dine-in orders from D1 rather than trusting the browser.

## Timing rules

- Every menu product has a `prep_minutes` estimate.
- The Worker sums workload by station, including additional quantity effort, and uses the longer station estimate plus a hand-off buffer as the order ETA.
- Ticket estimates are stored separately for bar and kitchen.
- Timers in staff workspaces are observational; staff must explicitly mark a ticket done. The interface never silently claims that an item is ready merely because its estimate elapsed.

## Local demo mode

Set `API_BASE_URL` to an empty string in `assets/js/config.js` to use localStorage mode. The manager/staff demo PIN is `2468`. Local demo data belongs to the current browser only and is not shared between devices.

## Production notes

This is an academic, demo-first application. Before use in a real café, add staff-specific authentication and permissions, payment-provider integration, reservation cancellation policies, inventory synchronization, audit-log retention, rate limiting, backups and privacy/legal review.
