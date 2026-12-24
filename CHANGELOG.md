# Changelog

## [1.2.0] — 2026-12-24

### Added
- 50-item NOIR menu with 16 categories, prep-time metadata, richer item descriptions and local WebP photography.
- Interactive visual floorplan with 20 tables across the main room, window seats, aquarium, terrace, VIP lounge and bar counter.
- Reservation flow with party size, time window, duration, seat selection, VIP service fee and conflict checks.
- Dedicated role workspaces for management, cashier, baristas, kitchen, waiters and host/door staff.
- Admin analytics for revenue trend, order mix, average ticket, active orders, reservation load and station queues.
- Order and station ETAs calculated from menu preparation times; per-ticket elapsed/target timers.
- D1 migration `0002_experience_upgrade.sql` for cafe tables, reservations, VIP fees and timing metadata.
- Public API routes for floorplan availability, reservations and admin analytics.
- GitHub Actions quality gate and 30-minute API monitor.

### Improved
- Checkout now uses the visual floorplan for dine-in orders and applies table service fees from the server-side D1 record.
- The customer tracker and receipts show preparation estimates and station progress.
- Responsive visual layer with cinematic café photography, sunset-blinds-inspired lighting, deeper glass panels and improved mobile layouts.
- README and operations documentation updated for the expanded multi-workspace system.

### Compatibility
- GitHub Pages remains a static, root-level deployment with `index.html` in the repository root.
- The existing `0001_init.sql` migration is retained; apply `0002_experience_upgrade.sql` after confirming the existing D1 database binding.
- Demo payments remain simulated. No real bank-card data is requested or processed.
