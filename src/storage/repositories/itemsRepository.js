import { insertAsync, queryAsync, runAsync } from "../database";

export const ItemsRepository = {
  async list() {
    return queryAsync("SELECT * FROM items ORDER BY updated_at DESC");
  },
  async save(item) {
    const upsertSQL = `INSERT INTO items (
        id, warehouse_id, room_id, shelf_id, name, sku, barcode, quantity, unit,
        expiry_date, description, status, updated_at, synced
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      ON CONFLICT(id) DO UPDATE SET
        warehouse_id=excluded.warehouse_id,
        room_id=excluded.room_id,
        shelf_id=excluded.shelf_id,
        name=excluded.name,
        sku=excluded.sku,
        barcode=excluded.barcode,
        quantity=excluded.quantity,
        unit=excluded.unit,
        expiry_date=excluded.expiry_date,
        description=excluded.description,
        status=excluded.status,
        updated_at=excluded.updated_at,
        synced=excluded.synced`;

    const params = [
      item.id,
      item.warehouse_id,
      item.room_id,
      item.shelf_id,
      item.name,
      item.sku,
      item.barcode,
      item.quantity,
      item.unit,
      item.expiry_date,
      item.description,
      item.status,
      item.updated_at,
      item.synced
    ];

    return insertAsync(upsertSQL, params);
  },
  async markSynced(id) {
    return runAsync("UPDATE items SET synced = 1 WHERE id = ?", [id]);
  },
  async delete(id) {
    return runAsync("DELETE FROM items WHERE id = ?", [id]);
  }
};
