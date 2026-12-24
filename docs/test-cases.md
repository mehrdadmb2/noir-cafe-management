# NOIR Café — Test Cases (v1.5.1)

| ID | Area | Scenario | Expected result |
|---|---|---|---|
| TC-001 | Menu | Load the catalogue | 52 unique products and 16 categories render |
| TC-002 | Menu | Search Persian/English name | Matching products only are shown |
| TC-003 | Product | Customize iced latte | Size, temperature, milk and extras appear in cart and price |
| TC-004 | Product | Add milk to a non-milk product | Unsupported customization is not offered / rejected server-side |
| TC-005 | Cart | Change quantity or delete line | Line and grand totals update |
| TC-006 | Checkout | Submit dine-in with no table | Submission is blocked with a clear map-selection prompt |
| TC-007 | Checkout | Submit takeaway without table | Table validation is skipped; order can continue |
| TC-008 | Checkout | Submit takeaway with address and notes | Address and notes are stored and included in Telegram message |
| TC-009 | Checkout | API/Worker timeout on order create | Local demo order is created; payment does not call the API with a local ID |
| TC-010 | Checkout | Server validation 4xx | User sees the validation message; invalid order is not silently accepted |
| TC-010A | Checkout | Retry same `clientRequestId` after an ambiguous timeout | Worker returns the existing order; no duplicate order or Telegram notification is created |
| TC-011 | Floorplan | Open map while API is slow/offline | Local map renders before network refresh; no infinite loading state |
| TC-012 | Floorplan | Select aquarium/VIP/terrace table | Table, zone, fee and seats are copied into checkout |
| TC-013 | Floorplan | Party exceeds table capacity | Table shows unavailable and cannot be selected |
| TC-014 | Floorplan | Table already reserved/occupied | Correct status appears; table cannot be selected |
| TC-015 | Floorplan | Choose group seating | Exactly one valid seat per guest is allocated at the chosen table |
| TC-016 | Reservation | Open reserve page offline | Local floorplan appears immediately and time wheel is interactive |
| TC-017 | Reservation | Same table/time overlap | Worker returns conflict; no duplicate reservation is saved |
| TC-017A | Reservation | Retry same clientRequestId after timeout | Worker returns the existing reservation without a second insert or notification |
| TC-018 | Reservation | Persian/Arabic phone digits | Digits are normalized before validation/storage |
| TC-019 | Order | Mixed bar + kitchen order | Separate Bar and Kitchen Tickets are created |
| TC-020 | Price | Manipulate browser total/table fee | Worker ignores submitted totals and recalculates from D1 |
| TC-021 | Timing | Order contains multiple stations | ETA follows the slower station plus hand-off buffer |
| TC-022 | Bar | queued → in_progress → done | Ticket state is persisted and visible to admin |
| TC-023 | Kitchen | Complete food Ticket | Ticket state is persisted and visible to admin |
| TC-024 | Waiter | Mark ready order served | Order status becomes served |
| TC-025 | Cashier | Confirm counter payment | Payment and order payment status update |
| TC-025A | Payment | Repeat the same successful demo payment request | Existing paid result is returned; no duplicate payment row is added |
| TC-026 | Admin | Open dashboard without password in demo mode | Dashboard loads without PIN or admin key |
| TC-027 | Navigation | Open any workspace from home | All 6 staff pages are reachable via visible cards/links |
| TC-028 | Dashboard | Load analytics | KPI cards, revenue chart, donut, popular products, station queues and reservations render |
| TC-029 | Telegram | Send order notification | HTML formatting, monospace order/phone, blockquote notes, pre totals and inline buttons appear |
| TC-030 | Telegram | Customer text contains HTML characters | Input is escaped; message is not rejected by Telegram due to malformed markup |
| TC-031 | CORS | Unapproved Origin | Worker does not expose Access-Control-Allow-Origin |
| TC-032 | Mobile | 390px viewport | Menu, map, time wheel, checkout and staff pages fit without horizontal overflow |
| TC-033 | Motion | Reduced-motion preference | Decorative motion is reduced/disabled |
| TC-034 | Performance | Scroll long menu/workspace on mobile | No continuous global mouse animation; offscreen elements and canvas are throttled |
| TC-035 | Static hosting | Open repository root | Root `index.html` loads without a build step |
| TC-036 | API protection | Burst order/reservation writes from one IP | Worker returns HTTP 429 after the demo rate threshold |

## Local validation commands

```powershell
node scripts/check-project.mjs
python scripts/check-database.py
cd .\worker
npm run check
```

The database test applies every SQL migration to an isolated SQLite database. Live Worker/D1 verification requires the Cloudflare deployment and its existing database binding.

| TC-031 | Telegram | Configure multiple `TELEGRAM_CHAT_IDS` | Same order/reservation notification is delivered independently to each valid recipient |
| TC-032 | Telegram | One recipient rejects delivery | Remaining recipients still receive the notification; failure is logged without rolling back the order |
| TC-033 | Telegram | Duplicate IDs and legacy `TELEGRAM_CHAT_ID` | Recipients are de-duplicated and the legacy setting remains compatible |
| TC-034 | Background | Customer page with WebGL2 | HoloMosaic renders as the only animated background layer |
| TC-035 | Background | Mobile/coarse pointer | Customer HoloMosaic is capped to 10 FPS with reduced DPR; pointer/click waves are disabled |
| TC-036 | Background | Hidden tab / reduced motion | Animation pauses when hidden and becomes static when reduced motion is requested |
| TC-037 | Background | Staff workspace | HoloMosaic is active at 6 FPS and DPR up to 0.26, without pointer/click handlers |
