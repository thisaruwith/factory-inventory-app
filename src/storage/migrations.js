export const migrations = [
  `CREATE TABLE IF NOT EXISTS warehouses (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      address TEXT,
      latitude REAL,
      longitude REAL,
      contact_name TEXT,
      contact_phone TEXT,
      updated_at INTEGER
    );`,
  `CREATE TABLE IF NOT EXISTS rooms (
      id TEXT PRIMARY KEY,
      warehouse_id TEXT REFERENCES warehouses(id) ON DELETE CASCADE,
      name TEXT NOT NULL,
      level TEXT,
      notes TEXT,
      updated_at INTEGER
    );`,
  `CREATE TABLE IF NOT EXISTS shelves (
      id TEXT PRIMARY KEY,
      room_id TEXT REFERENCES rooms(id) ON DELETE CASCADE,
      label TEXT NOT NULL,
      capacity INTEGER,
      updated_at INTEGER
    );`,
  `CREATE TABLE IF NOT EXISTS items (
      id TEXT PRIMARY KEY,
      warehouse_id TEXT,
      room_id TEXT,
      shelf_id TEXT,
      name TEXT NOT NULL,
      sku TEXT,
      barcode TEXT,
      quantity INTEGER DEFAULT 0,
      unit TEXT,
      expiry_date TEXT,
      description TEXT,
      status TEXT,
      updated_at INTEGER,
      synced INTEGER DEFAULT 0
    );`,
  `CREATE TABLE IF NOT EXISTS pending_sync (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      entity TEXT NOT NULL,
      action TEXT NOT NULL,
      payload TEXT NOT NULL,
      created_at INTEGER DEFAULT (strftime('%s','now')),
      retry_count INTEGER DEFAULT 0
    );`
];
