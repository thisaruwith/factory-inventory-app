import React, { useMemo, useState } from "react";
import { ScrollView, StyleSheet } from "react-native";
import { ActivityIndicator, Button, Divider, List, Text, Dialog, Portal, TextInput, HelperText } from "react-native-paper";
import { ScreenContainer } from "../components/ScreenContainer";
import { AppSurfaceCard } from "../components/AppSurfaceCard";
import { useLocalItems } from "../hooks/useLocalItems";
import { ItemsRepository } from "../storage/repositories/itemsRepository";
import { InventoryService } from "../services/inventoryService";
import { useWarehouses } from "../hooks/useWarehouses";
import { useRooms } from "../hooks/useRooms";
import { useShelves } from "../hooks/useShelves";

const parseLocalDate = (value) => {
  if (!value && value !== 0) return null;
  if (typeof value === "number") {
    const date = new Date(value);
    return Number.isNaN(date.getTime()) ? null : date;
  }
  if (typeof value === "string" && value.includes("T")) {
    const [datePart, timePart = "00:00"] = value.split("T");
    const [year, month, day] = datePart.split("-").map((part) => Number(part));
    const [hour, minute] = timePart.split(":").map((part) => Number(part));
    if ([year, month, day, hour, minute].some((num) => Number.isNaN(num))) {
      return null;
    }
    return new Date(year, month - 1, day, hour, minute, 0, 0);
  }
  const fallback = new Date(value);
  return Number.isNaN(fallback.getTime()) ? null : fallback;
};

const formatDateDisplay = (value) => {
  const date = parseLocalDate(value);
  if (!date) {
    return value || "Not set";
  }
  return date.toLocaleString();
};

const ItemDetailScreen = ({ route, navigation }) => {
  const { itemId } = route.params ?? {};
  const { items, loading, refresh } = useLocalItems();
    const [localItems, setLocalItems] = useState([]);

    // Keep localItems in sync with items from the hook
    React.useEffect(() => {
      setLocalItems(items);
    }, [items]);
  const { warehouses } = useWarehouses();
  const { rooms } = useRooms();
  const { shelves } = useShelves();

  const item = useMemo(() => items.find((entry) => entry.id === itemId), [items, itemId]);

  // Edit dialog state
  const [editOpen, setEditOpen] = useState(false);
  const [editForm, setEditForm] = useState(null);
  const [editError, setEditError] = useState(null);
  const [saving, setSaving] = useState(false);

  const openEdit = () => {
    if (item) {
          // Always convert expiry_date to YYYY-MM-DD string for the modal
          let expiryStr = "";
          if (item.expiry_date) {
            if (typeof item.expiry_date === "number") {
              // Convert JS timestamp to YYYY-MM-DD
              const d = new Date(item.expiry_date);
              if (!Number.isNaN(d.getTime())) {
                const yyyy = d.getFullYear();
                const mm = String(d.getMonth() + 1).padStart(2, "0");
                const dd = String(d.getDate()).padStart(2, "0");
                expiryStr = `${yyyy}-${mm}-${dd}`;
              }
            } else if (typeof item.expiry_date === "string" && item.expiry_date.length === 10) {
              // Already YYYY-MM-DD
              expiryStr = item.expiry_date;
            } else {
              const d = parseLocalDate(item.expiry_date);
              if (d instanceof Date && !Number.isNaN(d.getTime())) {
                const yyyy = d.getFullYear();
                const mm = String(d.getMonth() + 1).padStart(2, "0");
                const dd = String(d.getDate()).padStart(2, "0");
                expiryStr = `${yyyy}-${mm}-${dd}`;
              }
            }
          }
          setEditForm({ ...item, expiry_date: expiryStr });
    } else {
      setEditForm(null);
    }
    setEditError(null);
    setEditOpen(true);
  };
  const closeEdit = () => {
    setEditOpen(false);
    setEditForm(null);
    setEditError(null);
  };
  const handleEditChange = (key, value) => {
    setEditForm((prev) => ({ ...prev, [key]: value }));
    if (editError) setEditError(null);
  };
  const handleEditSave = async () => {
    if (!editForm) return;
    if (!editForm.name?.trim()) {
      setEditError("Name required");
      return;
    }
    setSaving(true);
    try {
          // Always save only the date part (YYYY-MM-DD) to Supabase, never a number
          let expiryDate = editForm.expiry_date;
          if (typeof expiryDate === "number") {
            // Convert JS timestamp to YYYY-MM-DD
            const d = new Date(expiryDate);
            if (!Number.isNaN(d.getTime())) {
              const yyyy = d.getFullYear();
              const mm = String(d.getMonth() + 1).padStart(2, "0");
              const dd = String(d.getDate()).padStart(2, "0");
              expiryDate = `${yyyy}-${mm}-${dd}`;
            } else {
              expiryDate = "";
            }
          } else if (expiryDate && typeof expiryDate === "string") {
            if (expiryDate.includes("T")) {
              expiryDate = expiryDate.split("T")[0];
            }
            if (expiryDate.length > 10) {
              expiryDate = expiryDate.slice(0, 10);
            }
          }
          const payload = { ...editForm, name: editForm.name.trim(), expiry_date: expiryDate };
      const nowIso = new Date().toISOString();
      await InventoryService.upsertItem({ ...payload, updated_at: nowIso });
      await ItemsRepository.save({ ...payload, updated_at: nowIso, synced: false });
      // Update localItems state immediately
      setLocalItems((prev) => {
        const idx = prev.findIndex((i) => i.id === payload.id);
        if (idx !== -1) {
          const updated = [...prev];
          updated[idx] = { ...updated[idx], ...payload, updated_at: nowIso };
          return updated;
        }
        return prev;
      });
      setEditOpen(false);
      // Trigger a sync from Supabase after editing
      await refresh();
      // Use localItems for immediate UI update after edit
      const item = useMemo(() => localItems.find((entry) => entry.id === itemId), [localItems, itemId]);
    } catch (err) {
      setEditError(err.message || "Update failed");
    } finally {
      setSaving(false);
    }
  };

  const warehouseLabel = useMemo(() => {
    if (!item?.warehouse_id) return null;
    return warehouses.find((wh) => wh.id === item.warehouse_id)?.name ?? `Warehouse ${item.warehouse_id.slice(0, 4)}`;
  }, [item, warehouses]);

  const roomLabel = useMemo(() => {
    if (!item?.room_id) return null;
    return rooms.find((room) => room.id === item.room_id)?.name ?? `Room ${item.room_id.slice(0, 4)}`;
  }, [item, rooms]);

  const shelfLabel = useMemo(() => {
    if (!item?.shelf_id) return null;
    return shelves.find((shelf) => shelf.id === item.shelf_id)?.label ?? `Shelf ${item.shelf_id.slice(0, 4)}`;
  }, [item, shelves]);

  if (loading) {
    return (
      <ScreenContainer>
        <ActivityIndicator style={{ marginTop: 48 }} />
      </ScreenContainer>
    );
  }

  if (!item) {
    return (
      <ScreenContainer>
        <Text variant="titleMedium">Item not found</Text>
        <Text variant="bodyMedium" style={{ marginTop: 8 }}>
          The local cache does not contain this inventory record yet.
        </Text>
        <Button mode="contained" style={{ marginTop: 16 }} onPress={() => navigation.goBack()}>
          Go back
        </Button>
      </ScreenContainer>
    );
  }

  return (
    <ScreenContainer>
      <ScrollView contentContainerStyle={{ paddingBottom: 32 }}>
        <Text variant="headlineMedium" style={styles.title}>
          {item.name || "Unnamed item"}
        </Text>
        <Text variant="bodyMedium" style={styles.code}>
          Barcode {item.barcode || "N/A"}
        </Text>
        <Divider style={styles.divider} />
        <AppSurfaceCard style={styles.card}>
          <List.Section>
            <List.Subheader>Attributes</List.Subheader>
            <List.Item
              title="SKU"
              description={item.sku || "Not set"}
              left={(props) => <List.Icon {...props} icon="tag" />}
            />
            <List.Item
              title="Status"
              description={(item.status ?? "unknown").toUpperCase()}
              left={(props) => <List.Icon {...props} icon="information" />}
            />
            <List.Item
              title="Quantity"
              description={`${item.quantity ?? 0} ${item.unit ?? "ea"}`}
              left={(props) => <List.Icon {...props} icon="counter" />}
            />
            <List.Item
              title="Description"
              description={item.description || "No description"}
              left={(props) => <List.Icon {...props} icon="text-long" />}
            />
          </List.Section>
        </AppSurfaceCard>

        <AppSurfaceCard style={styles.card}>
          <List.Section>
            <List.Subheader>Location</List.Subheader>
            <List.Item
              title="Warehouse"
              description={warehouseLabel || "Not assigned"}
              left={(props) => <List.Icon {...props} icon="warehouse" />}
            />
            <List.Item
              title="Room"
              description={roomLabel || "Not assigned"}
              left={(props) => <List.Icon {...props} icon="door" />}
            />
            <List.Item
              title="Shelf"
              description={shelfLabel || "Not assigned"}
              left={(props) => <List.Icon {...props} icon="archive" />}
            />
          </List.Section>
        </AppSurfaceCard>

        <AppSurfaceCard style={styles.card}>
          <List.Section>
            <List.Subheader>Expiry & reminders</List.Subheader>
            <List.Item
              title="Expiry date"
              description={formatDateDisplay(item.expiry_date)}
              left={(props) => <List.Icon {...props} icon="calendar" />}
            />
            <List.Item
              title="Last updated"
              description={item.updated_at ? new Date(item.updated_at).toLocaleString() : "Unknown"}
              left={(props) => <List.Icon {...props} icon="clock-outline" />}
            />
          </List.Section>
        </AppSurfaceCard>

        <Button mode="contained" icon="pencil" style={styles.action} onPress={openEdit}>
          Edit item
        </Button>

        <Portal>
          <Dialog visible={editOpen} onDismiss={closeEdit}>
            <Dialog.Title>Edit item</Dialog.Title>
            <Dialog.Content>
              <TextInput
                label="Name"
                value={editForm?.name || ""}
                onChangeText={(v) => handleEditChange("name", v)}
                style={{ marginBottom: 8 }}
              />
              <TextInput
                label="SKU"
                value={editForm?.sku || ""}
                onChangeText={(v) => handleEditChange("sku", v)}
                style={{ marginBottom: 8 }}
              />
              <TextInput
                label="Barcode"
                value={editForm?.barcode || ""}
                onChangeText={(v) => handleEditChange("barcode", v)}
                style={{ marginBottom: 8 }}
              />
              <TextInput
                label="Quantity"
                value={String(editForm?.quantity ?? "")}
                onChangeText={(v) => handleEditChange("quantity", v.replace(/[^0-9]/g, ""))}
                keyboardType="numeric"
                style={{ marginBottom: 8 }}
              />
              <TextInput
                label="Unit"
                value={editForm?.unit || ""}
                onChangeText={(v) => handleEditChange("unit", v)}
                style={{ marginBottom: 8 }}
              />
              <TextInput
                label="Status"
                value={editForm?.status || ""}
                onChangeText={(v) => handleEditChange("status", v)}
                style={{ marginBottom: 8 }}
              />
              <TextInput
                label="Description"
                value={editForm?.description || ""}
                onChangeText={(v) => handleEditChange("description", v)}
                multiline
                style={{ marginBottom: 8 }}
              />
              <TextInput
                label="Expiry date (YYYY-MM-DD)"
                value={editForm?.expiry_date || ""}
                onChangeText={(v) => handleEditChange("expiry_date", v)}
                style={{ marginBottom: 8 }}
              />
              {editError ? <HelperText type="error">{editError}</HelperText> : null}
            </Dialog.Content>
            <Dialog.Actions>
              <Button onPress={closeEdit} disabled={saving}>Cancel</Button>
              <Button mode="contained" onPress={handleEditSave} loading={saving}>
                Save
              </Button>
            </Dialog.Actions>
          </Dialog>
        </Portal>
      </ScrollView>
    </ScreenContainer>
  );
};

const styles = StyleSheet.create({
  title: { marginBottom: 4 },
  code: { color: "#64748B", marginBottom: 16 },
  divider: { marginBottom: 16 },
  card: { marginBottom: 16 },
  action: { marginTop: 8 }
});

export default ItemDetailScreen;
