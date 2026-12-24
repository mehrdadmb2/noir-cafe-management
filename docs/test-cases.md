# NOIR Café — Test Cases (v1.2)

| ID | Area | Scenario | Expected result |
|---|---|---|---|
| TC-001 | Menu | Load all categories | 50 active products and 16 categories are visible |
| TC-002 | Menu | Search Persian/English name | Matching products only are shown |
| TC-003 | Product | Customize iced latte | Size, temperature, milk and extras are reflected in cart price |
| TC-004 | Product | Try to add milk to espresso | Milk customization is not offered |
| TC-005 | Cart | Change item quantity | Line totals and order total update |
| TC-006 | Checkout | Dine-in without a table | Checkout blocks submission and asks for a map selection |
| TC-007 | Floorplan | Choose aquarium/VIP/terrace table | Selected table and chair are copied into checkout |
| TC-008 | Floorplan | Party exceeds table capacity | Table appears unavailable or Worker rejects the request |
| TC-009 | Floorplan | Select VIP table | Server-side table fee is included in the final total |
| TC-010 | Reservation | Create reservation for an available time | Confirmation number and seat allocation are returned |
| TC-011 | Reservation | Overlap same table/time | Worker responds with conflict; no duplicate reservation is saved |
| TC-012 | Reservation | Party greater than table capacity | Reservation is rejected |
| TC-013 | Order | Submit a mixed bar + kitchen order | Customer, cashier, bar and kitchen tickets are created as applicable |
| TC-014 | Order | Submit unavailable product | Worker rejects the order |
| TC-015 | Price | Manipulate browser total | Worker ignores client totals and recalculates from D1 |
| TC-016 | Timing | Mixed menu stations | Order ETA follows the slower station plus hand-off buffer |
| TC-017 | Bar | Move bar ticket queued -> in_progress -> done | Ticket state is persisted |
| TC-018 | Kitchen | Complete the kitchen ticket | Ticket state is persisted |
| TC-019 | Waiter | Mark ready order served | Order status becomes served |
| TC-020 | Cashier | Mark counter payment paid | Payment row and order payment status are updated |
| TC-021 | Receipt | Print customer ticket | Printable customer receipt appears |
| TC-022 | Tracking | Correct order number and phone | Order, ETA and station states are shown |
| TC-023 | Tracking | Wrong phone | No order details are disclosed |
| TC-024 | Admin | Load dashboard | Revenue, orders, average ticket, order mix and reservations render |
| TC-025 | Auth | Missing / invalid ADMIN_KEY | Operational API returns 401 |
| TC-026 | CORS | Unapproved Origin | Worker does not expose Access-Control-Allow-Origin |
| TC-027 | Mobile | 390px viewport | Menu, map, reservation form and role pages remain usable |
| TC-028 | Static hosting | Open repository root | Root `index.html` loads without a build step |

## Local validation commands

```powershell
node --check .\assets\js\app.js
node --check .\assets\js\floorplan.js
node --check .\assets\js\workspace.js
node --check .\worker\src\index.js
```

D1 migration smoke test is also run by GitHub Actions using SQLite. Real Worker/D1 tests require the remote migration to be applied and the account's database ID to remain configured.
