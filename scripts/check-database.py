from pathlib import Path
import sqlite3
import re

root = Path(__file__).resolve().parents[1]
migrations = sorted((root / 'worker/migrations').glob('*.sql'))
if not migrations:
    raise SystemExit('No D1 migrations were found.')
connection = sqlite3.connect(':memory:')
try:
    for migration in migrations:
        connection.executescript(migration.read_text(encoding='utf-8'))
        print(f'✔ Applied {migration.name}')
    tables = {row[0] for row in connection.execute("SELECT name FROM sqlite_master WHERE type='table'")}
    expected = {'menu_items', 'orders', 'order_items', 'tickets', 'payments', 'order_events', 'cafe_tables', 'reservations'}
    missing = sorted(expected - tables)
    if missing:
        raise SystemExit(f"Missing tables: {', '.join(missing)}")
    products = connection.execute('SELECT COUNT(*) FROM menu_items WHERE available = 1').fetchone()[0]
    seats = connection.execute('SELECT COUNT(*) FROM cafe_tables WHERE active = 1').fetchone()[0]
    categories = connection.execute('SELECT COUNT(DISTINCT category) FROM menu_items WHERE available = 1').fetchone()[0]
    columns = {row[1] for row in connection.execute('PRAGMA table_info(orders)')}
    if products != 52:
        raise SystemExit(f'Expected 52 active menu products, found {products}')
    if seats != 20:
        raise SystemExit(f'Expected 20 active tables, found {seats}')
    local_menu_ids = set(re.findall(r"\{id:'([^']+)'", (root / 'assets/js/menu.js').read_text(encoding='utf-8')))
    db_menu_ids = {row[0] for row in connection.execute('SELECT id FROM menu_items WHERE available = 1')}
    if local_menu_ids != db_menu_ids:
        raise SystemExit(f'Menu IDs differ between UI and D1. UI-only={sorted(local_menu_ids-db_menu_ids)}, D1-only={sorted(db_menu_ids-local_menu_ids)}')
    menu_source = (root / 'assets/js/menu.js').read_text(encoding='utf-8')
    local_prices = {product_id: int(price) for product_id, price in re.findall(r"\{id:'([^']+)'[^}]*?price:(\d+)", menu_source)}
    db_prices = {row[0]: int(row[1]) for row in connection.execute('SELECT id,price FROM menu_items WHERE available = 1')}
    price_mismatches = {product_id: (local_prices.get(product_id), db_prices.get(product_id)) for product_id in local_menu_ids if local_prices.get(product_id) != db_prices.get(product_id)}
    if price_mismatches:
        raise SystemExit(f'Local/D1 prices differ: {price_mismatches}')
    floorplan_source = (root / 'assets/js/floorplan-data.js').read_text(encoding='utf-8')
    table_match = re.search(r'NOIR_TABLES\s*=\s*\[([\s\S]*?)\];', floorplan_source)
    if not table_match:
        raise SystemExit('NOIR_TABLES data array is missing')
    local_table_ids = set(re.findall(r"id\s*:\s*'([^']+)'", table_match.group(1)))
    db_table_ids = {row[0] for row in connection.execute('SELECT id FROM cafe_tables WHERE active = 1')}
    if local_table_ids != db_table_ids:
        raise SystemExit(f'Table IDs differ between map and D1. Map-only={sorted(local_table_ids-db_table_ids)}, D1-only={sorted(db_table_ids-local_table_ids)}')
    if categories != 16:
        raise SystemExit(f'Expected 16 menu categories, found {categories}')
    if 'delivery_address' not in columns:
        raise SystemExit('orders.delivery_address is missing')
    if 'client_request_id' not in columns:
        raise SystemExit('orders.client_request_id is missing')
    for required_column in ('service_date', 'service_time', 'occupancy_minutes'):
        if required_column not in columns:
            raise SystemExit(f'orders.{required_column} is missing')
    reservation_columns = {row[1] for row in connection.execute('PRAGMA table_info(reservations)')}
    if 'client_request_id' not in reservation_columns:
        raise SystemExit('reservations.client_request_id is missing')
    order_indexes = {row[1]: row[2] for row in connection.execute('PRAGMA index_list(orders)')}
    reservation_indexes = {row[1]: row[2] for row in connection.execute('PRAGMA index_list(reservations)')}
    if order_indexes.get('idx_orders_client_request_id') != 1:
        raise SystemExit('orders idempotency unique index is missing')
    if reservation_indexes.get('idx_reservations_client_request_id') != 1:
        raise SystemExit('reservations idempotency unique index is missing')
    print(f'✔ D1 migration chain valid: {products} products, {categories} categories, {seats} tables, {len(expected)} core tables, matching UI IDs/prices, delivery address, order service windows, order/reservation idempotency and unique indexes enabled.')
finally:
    connection.close()
