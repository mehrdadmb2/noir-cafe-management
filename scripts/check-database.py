from pathlib import Path
import sqlite3
import sys

root = Path(__file__).resolve().parents[1]
sql = (root / 'worker/migrations/0001_init.sql').read_text(encoding='utf-8')
connection = sqlite3.connect(':memory:')
try:
    connection.executescript(sql)
    tables = {row[0] for row in connection.execute("SELECT name FROM sqlite_master WHERE type='table'")}
    expected = {'menu_items', 'orders', 'order_items', 'tickets', 'payments', 'order_events'}
    missing = sorted(expected - tables)
    if missing:
        raise SystemExit(f"Missing tables: {', '.join(missing)}")
    count = connection.execute('SELECT COUNT(*) FROM menu_items').fetchone()[0]
    if count != 15:
        raise SystemExit(f'Expected 15 seeded menu products, found {count}')
    print(f'✔ D1 migration executes in SQLite; {len(expected)} core tables and {count} seed products found.')
finally:
    connection.close()
