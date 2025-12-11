import { insertAsync } from "../database";

export const PendingAssignmentsRepository = {
  async recordBarcodePlacement({ barcode, warehouse_id, room_id = null, shelf_id = null, note }) {
    const payload = JSON.stringify({
      barcode,
      warehouse_id,
      room_id: room_id ?? null,
      shelf_id: shelf_id ?? null,
      note: note ?? null,
      recorded_at: Date.now()
    });
    return insertAsync(
      "INSERT INTO pending_sync (entity, action, payload) VALUES (?, ?, ?)",
      ["item_assignment", "assign_location", payload]
    );
  }
};
