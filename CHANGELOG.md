## [1.7.3] — 2026-12-25

### Fixed
- Fixed `Cannot read properties of null (reading 'appendChild')` during checkout: the homepage was missing the `#toastRegion` DOM mount used by checkout notifications.
- Added a defensive lazy-created toast region in the customer app and reservation page so notification UI issues cannot abort order or payment flows.
- Updated the checkout script cache key and aligned package versions.

### Deployment
- Replace the repository files and publish GitHub Pages from `main / root`.
- The checkout/payment fix is frontend-only, so a Worker redeploy is not required for functionality. The Worker API version string was aligned to v1.7.3; redeploy only if you also want `/api/health` to report the new version. No D1 migration or Secret change is required.

## [1.7.2] — 2026-12-25

### Fixed — product customization modal clipping
- Split the product customizer into a scrollable options region and a separate action footer. The price and “افزودن به سبد” button remain visible and tappable while size, temperature, milk, extras and notes scroll independently.
- Constrained the modal to the available dynamic viewport height on desktop and mobile, including short landscape screens and safe-area insets.
- Added touch-friendly scrolling, visible scrollbar affordance, keyboard focus support and responsive image/content proportions.
- Kept the cart action outside the scrolling options container so long option lists cannot push it below the modal or clip it behind `overflow: hidden`.
- No D1 migration is required.

### Deployment
- Replace the repository files and publish GitHub Pages from `main / root`. The Worker API version is bumped for release alignment; deploy the Worker only if you want its health endpoint to report v1.7.2. No database migration or Secret change is required.

## [1.7.1] — 2026-12-25

### Fixed — card geometry and responsive layout
- Added a final layout stylesheet loaded after the existing visual layers to normalize radii, borders, internal padding, gaps and text alignment.
- Removed accidental square glass surfaces from plain section headings and nested footer columns.
- Refined home-page service tiles, quick navigation cards, menu toolbar, product cards, story panel, workflow steps, tracking panels and footer.
- Reworked product cards to use stable image ratios, aligned title/description heights, consistent price/actions and larger mobile touch targets.
- Reflowed the homepage on tablet and phone widths, including single-column layouts on very narrow screens.
- Prevented Persian words from breaking mid-word while keeping long identifiers safely wrappable.
- No D1 schema migration is required.

## [1.7.0] — 2026-12-25

### Final presentation and interaction polish
- Added a Persian Jalali calendar and Asia/Tehran live clock to customer, reservation, tracking and staff headers.
- Moved the discreet employee launcher into the top navigation on all public-facing pages and retained role switching in staff workspaces.
- Added lightweight scroll-triggered reveals, pointer-follow glow on desktop cards, accessible JellyRadio/RubberSegment-style selection states, FoldSend-style checkout/reservation feedback, ThoughtLine status hints and numeric KPI counters.
- Repaired the TimeWheel integration: scrollable hour/minute columns now write to the hidden form field and dispatch the change event used by the reservation availability map.
- Tightened responsive rules for small screens, menu cards, dashboards, workspaces, reservation forms and map surfaces; reduced text wrapping/clipping and card overflow.
- Kept the HoloMosaic as the only animated background layer; new interactions use opacity/transform only, no second canvas or additional animation loop.
- Added a versioned social preview image and refreshed Open Graph/Twitter metadata for share-card cache busting.
- Added `.nojekyll` and extended project checks for the new interaction files and metadata.
- No new D1 migration is required for v1.7.0; preserve the existing D1 database ID and deploy the Worker code only if desired.

## [1.6.1] — 2026-12-24

### Fixed
- Strengthened text contrast with static, opaque glass surfaces around hero copy, headings, cards, forms, workflow steps, receipts and staff panels; removed repeated card-level backdrop blur to reduce compositing cost over HoloMosaic.
- Order checkout now falls back to the local public-demo flow when the Worker reports an incomplete or outdated D1 schema, while preserving real table-conflict errors.
- Worker health checks now validate the essential order, reservation, table and ticket columns, not only database connectivity; the scheduled API monitor also requires `schema: ready`.
- Local reservations and local dine-in orders remain visible as occupied/reserved when a stale API response reports the same table as available.
- Reduced API request timeout to 4.8 seconds so failed public-demo requests reach their safe local fallback sooner.
- Social preview uses a versioned image URL and expanded Open Graph/Twitter metadata to help social crawlers refresh cached cards.

### Quality
- Added schema-readiness validation and local fallback coverage; retained `.nojekyll` in the repository root.
- No new D1 migration is required for v1.6.1.

### Deployment
- Upload all repository files, keep the real D1 database ID, apply any unapplied migrations 0001–0006, and deploy the Worker with Wrangler before testing the live API.

# Changelog

## [1.6.0] — 2026-12-24

### Fixed
- Fixed the reservation-page floorplan mount bug: `#reservationFloorplan` is now normalized before `getElementById`, so the 20-table map renders immediately instead of remaining on its loading placeholder.
- Moved order, reservation and payment Telegram fan-out into Cloudflare `ExecutionContext.waitUntil`; database commits return to the customer immediately and slow Telegram recipients no longer hold the checkout request open.
- Added a checkout submission lock and clearer busy state to prevent double-submission and ambiguous in-progress UI.
- Added local timezone-aware reservation expiry: expired reservations are marked `completed` on floorplan reads, and their tables become available for later time windows.
- Added high-contrast glass surfaces around important copy, menu controls, customer forms, and staff panels while retaining HoloMosaic as the only animated background.
- Added cache-busted Open Graph and Twitter title, description, and social preview image metadata.
- Added the missing `.nojekyll` file so the existing quality-check workflow no longer fails on that required file.

### Deployment
- No new D1 migration is required. Preserve the existing D1 `database_id`, upload the full repository contents, and deploy the Worker with Wrangler.

## [1.5.1] — 2026-12-24

### Updated — React Bits HoloMosaic background
- Applied the supplied HoloMosaic WebGL2 shader to every customer page and all six staff workspaces; no React runtime or build step is required.
- HoloMosaic is the only page background: removed competing photo backgrounds, static CSS grids, blinds animation, ambient layers and noise layers.
- Customer pages render at up to 16 FPS desktop / 10 FPS coarse pointer with adaptive DPR; staff workspaces use 6 FPS, DPR up to 0.26, and no pointer/click interaction.
- Removed a duplicate WebGL draw call and replaced refresh-rate RAF polling with frame-rate-aware scheduling; hidden tabs pause and reduced-motion preferences are respected.
- Bumped root project, Worker package and API version to `1.5.1`.
- Preserved a simple ceramic-tile fallback for browsers without WebGL2 or when the GPU context is unavailable.

### Telegram — multi-recipient delivery
- Worker sends each order, reservation and payment notification independently to up to 25 unique personal chats, groups, supergroups or public `@channel` usernames.
- `TELEGRAM_CHAT_IDS` accepts comma, semicolon, whitespace and newline separators and takes precedence over the legacy single `TELEGRAM_CHAT_ID` secret.
- One blocked or unreachable destination does not prevent delivery to the remaining destinations.

### Deployment
- No D1 migration is required for v1.5.1; preserve the existing D1 database ID, set `TELEGRAM_CHAT_IDS`, and deploy the Worker using Wrangler.

## [1.5.0] — 2026-12-24

### Added — React Bits HoloMosaic background
- Integrated the supplied HoloMosaic WebGL2 shader into the existing Vanilla JavaScript / GitHub Pages architecture; no React runtime or build process is required.
- Customer pages use the HoloMosaic ceramic-tile background. Staff workspaces retain their lightweight static background profile in this release.
- Capped rendering, paused hidden tabs, and respected `prefers-reduced-motion`.
- Added a static no-image fallback for browsers without WebGL2.

### Added — Telegram multi-recipient delivery
- Added `TELEGRAM_CHAT_IDS` to send every order, reservation and payment notification to multiple personal chats, groups, supergroups or public `@channel` usernames.
- Supports comma, semicolon, whitespace and newline-separated recipients; de-duplicates IDs and caps the configured list at 25 targets.
- Retains backward compatibility with the existing `TELEGRAM_CHAT_ID` secret; the new list takes precedence; the legacy ID is used only when the new list is not configured.
- Sends independently to each recipient with bounded per-recipient timeouts; one blocked or unreachable chat does not prevent delivery to the others.
- Added automated tests for parsing and multi-recipient delivery including partial failures.

### Quality and documentation
- Updated Worker and project version to `1.5.0`.
- Updated README, Worker instructions, operations handbook, API reference and test cases for HoloMosaic and multi-chat Telegram delivery.

### Deployment
- No D1 schema migration is required for v1.5.0.
- Keep the existing D1 `database_id`, set the new `TELEGRAM_CHAT_IDS` secret, and deploy the Worker with Wrangler.
- Existing `TELEGRAM_CHAT_ID` installations continue to work without changing their secret.

## [1.4.0] — 2026-12-24

### Fixed — order and table availability
- Initialized nullable `tableRecord` before checkout and safely keep it null for takeaway orders; table metadata is read only for dine-in.
- Persisted local service date/time and occupancy duration for dine-in orders.
- Replaced blanket recent-order table locks with interval-overlap checks for active reservations and dine-in orders.
- Added a 10-minute temporary hold for unpaid online dine-in checkouts; expired holds no longer mark a table occupied.
- Revalidate a dine-in table before accepting a late demo-payment success, preventing a stale checkout from charging after another reservation takes the slot.
- Added real Worker route tests for full takeaway and dine-in order creation and table metadata.
- Added tests proving a past reservation/order releases a table after its service window.

### Performance — customer site
- Replaced the layered animated page background with one static CSS ceramic-tile grid.
- Disabled the moving blind overlay, ambient layers, WebGL/Canvas visual loop, pointer crosshair, card tilt and expensive blur/shadow effects.
- Removed the photo background from the closing banner; café photography remains foreground content only.
- Reduced mobile work with static reveal states, lazy card containment and smaller ceramic grid tiles.

### Customer navigation and link preview
- Kept the homepage focused on customer tasks; staff routes are available only inside a collapsed footer disclosure.
- Added a branded 1200×630 Open Graph/Twitter social preview image and complete title/description/image metadata.

### Database/API
- Added `0006_order_service_window.sql` with `service_date`, `service_time` and `occupancy_minutes` for orders.
- Worker API and project package versions aligned to `1.4.0`.

### Quality
- Added behavioral coverage for full takeaway/dine-in order creation, server-side reservation interval checks and local active-order windows.
- Expanded project checks for hidden staff routes, ceramic-only background, social metadata, the 0006 migration and version alignment.

### Deployment note
- Apply the new D1 migration and deploy the Worker with Wrangler before testing live order creation. Preserve the existing D1 `database_id`; do not create a replacement database.
- The demo remains password-free and must not be used for real customer data or real payments.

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
