# Changelog

## [1.3.1] — 2026-12-24

### Fixed — customer flow
- Open the dine-in floorplan modal before awaiting any network response; the map renders local tables immediately.
- Added bounded API request timeouts and offline fallback for table availability and reservations.
- Fixed takeaway checkout so table IDs/seats are not required for takeaway orders.
- Added optional pickup/delivery address and carried it through the order payload, D1 record, receipt and Telegram notification.
- Prevented local fallback orders from being sent to the remote demo-payment endpoint with a local-only ID.
- Added order request idempotency keys and one safe API retry for ambiguous network timeouts to reduce duplicate order/Telegram notifications.
- Made demo-payment success/failure retries idempotent.
- Preserved input validation and conflict errors instead of silently bypassing them.
- Normalized Persian and Arabic numerals in phone inputs and Worker validation.

### Patch updates (v1.3.1)
- Added reservation idempotency (`client_request_id`) and unique D1 index so booking retries cannot create duplicate reservations.
- Added best-effort per-IP rate limits for public order, reservation and demo-payment writes.
- Added local production Tickets for offline orders, including separate bar and kitchen queues.
- Added explicit homepage shortcuts to the full menu, reservations and order tracking.
- Debounced reservation map refresh while the TimeWheel is being scrolled and ignored stale map responses.
- Added mobile frame-rate/background optimizations and direct staff-page navigation.

### Added — operations & access
- Added a visible home-page Operations Hub linking to admin, cashier, bar, kitchen, waiter and host pages.
- Enabled password-free navigation and public staff APIs for the academic demo via `DEMO_MODE=true`.
- Added local workspace fallback for offline operation and retry behavior for scheduled API refresh.
- Enriched staff order cards with selected options, item notes, phone, address and order notes.

### Added — Telegram
- Rich HTML order/reservation messages with escaped customer input, `<code>` copyable values, `<blockquote>` notes, `<pre>` fee breakdown and inline workspace buttons.
- Notifications include product options, quantity, phone, fulfillment, address/table, seats, fee breakdown and ETA.
- Notification failures are logged and do not roll back the order/reservation.

### Added — visual system & performance
- Added lightweight HoloMosaic-inspired canvas lighting, click ripples and pointer interaction.
- Added native ActivityRibbon-style chart scrubbing and TimeWheel-style reservation picker.
- Added glass/spotlight card interactions inspired by the supplied React Bits examples without forcing a React build on GitHub Pages.
- Improved mobile motion profile: lower DPR/fps, reduced pointer tilt, reduced backdrop blur and `prefers-reduced-motion` handling.
- Replaced repeated generic menu imagery with a larger local set of product-specific WebP images and updated café interior background.

### Added — management dashboard
- Reworked the admin view using the supplied Dashdark-style layout reference: KPI grid, revenue activity chart, category donut, top products, recent orders, station summaries, occupancy ring and quick workspace links.
- Fixed active-order summary count rendering.

### Database/API
- Added `0003_delivery_contact.sql` with `orders.delivery_address` and legacy catalogue alignment.
- Added `0004_order_idempotency.sql` with `orders.client_request_id` and a partial unique index.
- Added `0005_reservation_idempotency.sql` with `reservations.client_request_id` and a partial unique index; the booking form keeps the same request key across retries.
- Added per-IP best-effort rate limits for public order, reservation and demo-payment writes.
- Set Worker `DEMO_MODE=true` for the requested no-password showcase.
- Bumped Worker/project version to 1.3.1.

### Quality
- Quality checks now validate every public page, all local menu image references, 52 unique products, 16 categories, 20 tables and the full migration chain.

### Important
- Demo mode is public and not suitable for real customer information or real payments.
- No Cloudflare deployment or GitHub commit is performed by generating this archive; deploy the Worker and upload the project files to the repository.

## [1.2.0] — 2026-12-24
- Added the initial multi-workspace, 20-table floorplan, reservations, ETA calculations and role-oriented operational pages.

## [1.1.0]
- Added GitHub Actions quality/API checks and dynamic repository/status badges.
