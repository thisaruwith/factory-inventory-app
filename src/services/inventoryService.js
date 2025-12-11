import { supabaseClient } from "../config/supabaseClient";

export const InventoryService = {
  async fetchItems() {
    const { data, error } = await supabaseClient
      .from("Items")
      .select("*, Warehouses(name), Rooms(name)")
      .order("created_at", { ascending: false });
    if (error) throw error;
    return data;
  },
  async upsertItem(payload) {
    const { data, error } = await supabaseClient.from("Items").upsert(payload).select().single();
    if (error) throw error;
    return data;
  },
  async deleteItem(id) {
    const { error } = await supabaseClient.from("Items").delete().eq("id", id);
    if (error) throw error;
    return true;
  }
};
