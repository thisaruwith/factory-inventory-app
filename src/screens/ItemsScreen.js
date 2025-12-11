import React, { useEffect, useMemo, useState } from "react";
import { Platform, ScrollView, StyleSheet, View } from "react-native";
import DateTimePicker, { DateTimePickerAndroid } from "@react-native-community/datetimepicker";
import { useRoute } from "@react-navigation/native";
import {
  ActivityIndicator,
  Button,
  Chip,
  Dialog,
  HelperText,
  IconButton,
  Portal,
  RadioButton,
  Searchbar,
  Snackbar,
  Text,
  TextInput
} from "react-native-paper";
import { ScreenContainer } from "../components/ScreenContainer";
import { AppSurfaceCard } from "../components/AppSurfaceCard";
import { useLocalItems } from "../hooks/useLocalItems";
import { EmptyState } from "../components/EmptyState";
import { useInventorySearch } from "../hooks/useInventorySearch";
import { useSync } from "../context/SyncProvider";
import { useNotificationsContext } from "../context/NotificationsProvider";
import { useWarehouses } from "../hooks/useWarehouses";
import { useRooms } from "../hooks/useRooms";
import { useShelves } from "../hooks/useShelves";
import { InventoryService } from "../services/inventoryService";
import { ItemsRepository } from "../storage/repositories/itemsRepository";
import { AppHeader } from "../components/AppHeader";

const BASE_STATUS_OPTIONS = ["active", "reserved", "maintenance"];

const getDefaultExpiryDate = () => new Date(Date.now() + 24 * 60 * 60 * 1000);
const formatLocalDateTime = (date) => {
  const pad = (value) => String(value).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(
    date.getHours()
  )}:${pad(date.getMinutes())}`;
};
const parseLocalDateTime = (value) => {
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

const createBlankItemForm = (barcode = "") => ({
  name: "",
  sku: "",
  barcode,
  quantity: "1",
  unit: "ea",
  expiry_date: "",
  description: "",
  status: "active"
});

const ItemsScreen = ({ navigation }) => {
  const isIOS = Platform.OS === "ios";
  const { items, loading, refresh } = useLocalItems();
  const { syncNow, isSyncing, lastSync } = useSync();
  const { scheduleReminder } = useNotificationsContext();
  const {
    query,
    setQuery,
    results,
    statuses,
    locations,
    statusFilter,
    setStatusFilter,
    locationFilter,
    setLocationFilter,
    expiringOnly,
    toggleExpiringOnly,
    appliedFilters,
    clearFilters
  } = useInventorySearch(items);
  const { warehouses } = useWarehouses();
  const { rooms } = useRooms();
  const { shelves } = useShelves();
  const route = useRoute();
  const [photoSnackbarVisible, setPhotoSnackbarVisible] = useState(false);
  const [barcodeMessage, setBarcodeMessage] = useState(null);
  const [barcodeResult, setBarcodeResult] = useState(null);
  const [newItemForm, setNewItemForm] = useState(() => createBlankItemForm());
  const [selectedWarehouseId, setSelectedWarehouseId] = useState(null);
  const [selectedRoomId, setSelectedRoomId] = useState(null);
  const [selectedShelfId, setSelectedShelfId] = useState(null);
  const [creationError, setCreationError] = useState(null);
  const [creating, setCreating] = useState(false);
  const [expiryPickerVisible, setExpiryPickerVisible] = useState(false);
  const [pendingExpiryDate, setPendingExpiryDate] = useState(() => getDefaultExpiryDate());
  const [selectedExpiryDate, setSelectedExpiryDate] = useState(null);
  const [expiryPickerMode, setExpiryPickerMode] = useState("date");

  useEffect(() => {
    if (route.params?.capturedPhotoUri) {
      setPhotoSnackbarVisible(true);
      navigation.setParams({ capturedPhotoUri: undefined });
    }
  }, [route.params?.capturedPhotoUri, navigation]);

  useEffect(() => {
    const checkSupabaseForBarcode = async (barcode) => {
      try {
        const { data, error } = await InventoryService.fetchItems();
        if (error) throw error;
        const found = (data ?? []).find((item) => String(item.barcode).trim() === barcode);
        if (found) {
          setBarcodeResult({ type: "found", barcode, item: found });
          setBarcodeMessage(`Located ${found.name} (cloud)`);
        } else {
          setBarcodeResult({ type: "missing", barcode });
          setBarcodeMessage(`Barcode ${barcode} not found`);
        }
      } catch (err) {
        setBarcodeResult(null);
        setBarcodeMessage("Error checking barcode in Supabase");
      }
    };

    if (route.params?.scannedBarcode) {
      const scannedValue = String(route.params.scannedBarcode).trim();
      if (!scannedValue) {
        navigation.setParams({ scannedBarcode: undefined });
        return;
      }
      setSelectedWarehouseId(null);
      setSelectedRoomId(null);
      setSelectedShelfId(null);
      checkSupabaseForBarcode(scannedValue);
      navigation.setParams({ scannedBarcode: undefined });
    }
  }, [route.params?.scannedBarcode, navigation]);

  useEffect(() => {
    if (barcodeResult?.type === "missing") {
      setNewItemForm(createBlankItemForm(barcodeResult.barcode ?? ""));
      setSelectedExpiryDate(null);
      setPendingExpiryDate(getDefaultExpiryDate());
    }
  }, [barcodeResult]);

  const handleBarcodeDialogDismiss = () => {
    setBarcodeResult(null);
    setCreationError(null);
    setCreating(false);
    setSelectedWarehouseId(null);
    setSelectedRoomId(null);
    setSelectedShelfId(null);
    setNewItemForm(createBlankItemForm());
    setSelectedExpiryDate(null);
    setPendingExpiryDate(getDefaultExpiryDate());
  };

  const handleViewItem = () => {
    if (!barcodeResult?.item) return;
    const target = barcodeResult.item;
    handleBarcodeDialogDismiss();
    navigation.navigate("ItemDetail", { itemId: target.id });
  };

  const handleNewItemFieldChange = (key, value) => {
    setNewItemForm((prev) => ({ ...prev, [key]: value }));
    if (key === "expiry_date") {
      if (!value) {
        setSelectedExpiryDate(null);
      } else {
        const nextDate = new Date(value);
        if (!Number.isNaN(nextDate.getTime())) {
          setSelectedExpiryDate(nextDate);
          setPendingExpiryDate(nextDate);
        }
      }
    }
    if (creationError) {
      setCreationError(null);
    }
  };

  const handleOpenExpiryPicker = () => {
    const base = selectedExpiryDate ?? getDefaultExpiryDate();
    if (!isIOS) {
      const openTimePicker = (dateValue) => {
        DateTimePickerAndroid.open({
          value: dateValue,
          mode: "time",
          is24Hour: true,
          onChange: (event, timeDate) => {
            if (event.type !== "set" || !timeDate) {
              return;
            }
            const finalDate = new Date(dateValue);
            finalDate.setHours(timeDate.getHours(), timeDate.getMinutes(), 0, 0);
              handleNewItemFieldChange("expiry_date", formatLocalDateTime(finalDate));
          }
        });
      };

      DateTimePickerAndroid.open({
        value: base,
        mode: "date",
        minimumDate: new Date(),
        onChange: (event, dateValue) => {
          if (event.type !== "set" || !dateValue) {
            return;
          }
          const mergedDate = new Date(base);
          mergedDate.setFullYear(dateValue.getFullYear(), dateValue.getMonth(), dateValue.getDate());
          openTimePicker(mergedDate);
        }
      });
      return;
    }

    setPendingExpiryDate(base);
    setExpiryPickerMode("date");
    setExpiryPickerVisible(true);
  };

  const handleConfirmExpiryPicker = () => {
    const finalDate = pendingExpiryDate ?? getDefaultExpiryDate();
      handleNewItemFieldChange("expiry_date", formatLocalDateTime(finalDate));
    setExpiryPickerVisible(false);
  };

  const handleClearExpiryPicker = () => {
    handleNewItemFieldChange("expiry_date", "");
    setExpiryPickerVisible(false);
  };

  const handleDateTimePickerChange = (_, date) => {
    if (!date) return;
    setPendingExpiryDate((prev) => {
      const base = prev ?? getDefaultExpiryDate();
      const next = new Date(base);
      if (expiryPickerMode === "date") {
        next.setFullYear(date.getFullYear(), date.getMonth(), date.getDate());
      } else {
        next.setHours(date.getHours(), date.getMinutes(), 0, 0);
      }
      return next;
    });
  };

  const roomsForWarehouse = useMemo(
    () => rooms.filter((room) => room.warehouse_id === selectedWarehouseId),
    [rooms, selectedWarehouseId]
  );

  const shelvesForRoom = useMemo(
    () => shelves.filter((shelf) => shelf.room_id === selectedRoomId),
    [shelves, selectedRoomId]
  );

  const disableCreateButton =
    creating ||
    !warehouses.length ||
    !newItemForm.name.trim() ||
    !(newItemForm.barcode ?? "").trim();

  const handleCreateItem = async () => {
    if (!selectedWarehouseId) {
      setCreationError("Select a warehouse");
      return;
    }
    if (roomsForWarehouse.length > 0 && !selectedRoomId) {
      setCreationError("Select a room");
      return;
    }
    if (shelvesForRoom.length > 0 && !selectedShelfId) {
      setCreationError("Select a shelf");
      return;
    }
    if (!barcodeResult?.barcode) {
      return;
    }

    const trimmedName = newItemForm.name.trim();
    if (!trimmedName) {
      setCreationError("Item name is required");
      return;
    }
    const trimmedBarcode = (newItemForm.barcode ?? "").trim();
    if (!trimmedBarcode) {
      setCreationError("Barcode is required");
      return;
    }
    const parsedQuantity = Number.parseInt(newItemForm.quantity ?? "0", 10);
    if (Number.isNaN(parsedQuantity) || parsedQuantity < 0) {
      setCreationError("Quantity must be a non-negative number");
      return;
    }

    // Check for duplicate barcode in local cache
    const duplicate = items.find(
      (item) => (item.barcode ?? "").trim() === trimmedBarcode
    );
    if (duplicate) {
      setCreationError("An item with this barcode already exists.");
      return;
    }

    try {
      setCreating(true);
      const expirySelection = newItemForm.expiry_date.trim() || null;
      const payload = {
        warehouse_id: selectedWarehouseId,
        room_id: selectedRoomId || null,
        shelf_id: selectedShelfId || null,
        name: trimmedName,
        sku: newItemForm.sku.trim() || null,
        barcode: trimmedBarcode,
        quantity: parsedQuantity,
        unit: newItemForm.unit.trim() || null,
        expiry_date: expirySelection,
        description: newItemForm.description.trim() || null,
        status: newItemForm.status?.trim() || "active"
      };
      const created = await InventoryService.upsertItem(payload);
      const storedExpiry = expirySelection ?? created.expiry_date;
      await ItemsRepository.save({
        id: created.id,
        warehouse_id: created.warehouse_id,
        room_id: created.room_id,
        shelf_id: created.shelf_id,
        name: created.name,
        sku: created.sku,
        barcode: created.barcode,
        quantity: created.quantity,
        unit: created.unit,
        expiry_date: storedExpiry,
        description: created.description,
        status: created.status,
        updated_at: Date.now(),
        synced: true
      });
      await refresh();
      let reminderNote = "";
      const reminderDate = selectedExpiryDate ?? parseLocalDateTime(storedExpiry);
      const reminderTimestamp = reminderDate?.getTime();
      if (Number.isFinite(reminderTimestamp)) {
        try {
          const warehouseName = warehouses.find((wh) => wh.id === created.warehouse_id)?.name;
          await scheduleReminder({
            itemName: created.name,
            warehouseName,
            expiryDate: reminderTimestamp,
            minutesBefore: 0
          });
          reminderNote = " • Reminder scheduled";
        } catch (reminderErr) {
          console.warn("Failed to schedule reminder", reminderErr);
          reminderNote = " • Reminder unavailable";
        }
      }
      setBarcodeMessage(`Item ${created.name} created${reminderNote}`);
      handleBarcodeDialogDismiss();
    } catch (err) {
      setCreating(false);
      if (err?.message && err.message.includes("duplicate")) {
        setCreationError("A record with this barcode already exists in the database.");
      } else {
        setCreationError(err.message ?? "Unable to create item");
      }
    }
  };

  useEffect(() => {
    if (barcodeResult?.type !== "missing") {
      return;
    }
    if (!selectedWarehouseId && warehouses.length) {
      setSelectedWarehouseId(warehouses[0].id);
    }
  }, [barcodeResult, selectedWarehouseId, warehouses]);

  useEffect(() => {
    if (barcodeResult?.type !== "missing") {
      return;
    }
    if (!selectedWarehouseId) {
      setSelectedRoomId(null);
      return;
    }
    if (roomsForWarehouse.length === 0) {
      setSelectedRoomId(null);
      return;
    }
    if (!selectedRoomId || !roomsForWarehouse.some((room) => room.id === selectedRoomId)) {
      setSelectedRoomId(roomsForWarehouse[0].id);
    }
  }, [barcodeResult, selectedWarehouseId, selectedRoomId, roomsForWarehouse]);

  useEffect(() => {
    if (barcodeResult?.type !== "missing") {
      return;
    }
    if (!selectedRoomId) {
      setSelectedShelfId(null);
      return;
    }
    if (shelvesForRoom.length === 0) {
      setSelectedShelfId(null);
      return;
    }
    if (!selectedShelfId || !shelvesForRoom.some((shelf) => shelf.id === selectedShelfId)) {
      setSelectedShelfId(shelvesForRoom[0].id);
    }
  }, [barcodeResult, selectedRoomId, selectedShelfId, shelvesForRoom]);

  useEffect(() => {
    if (lastSync) {
      refresh();
    }
  }, [lastSync]);

  const handleItemPress = (item) => {
    navigation.navigate("ItemDetail", { itemId: item.id });
  };

  const listToRender = loading ? [] : results;
  const emptyCopy = useMemo(() => {
    if (query || appliedFilters) {
      return {
        title: "No matches",
        description: "Try a different search or clear filters."
      };
    }
    return {
      title: "No cached items",
      description: "Sync from the cloud or add your first record."
    };
  }, [query, appliedFilters]);

  const statusChoices = useMemo(() => {
    const merged = new Set(BASE_STATUS_OPTIONS);
    statuses.forEach((status) => {
      if (status) {
        merged.add(status);
      }
    });
    return Array.from(merged);
  }, [statuses]);

  return (
    <ScreenContainer header={<AppHeader />}>
      <Searchbar
        placeholder="Search by name, SKU, barcode"
        value={query}
        onChangeText={setQuery}
        style={styles.search}
        autoCorrect={false}
        onIconPress={() => setQuery("")}
      />
      <AppSurfaceCard style={styles.filterCard}>
        <View style={styles.filterHeader}>
          <Text variant="labelLarge">Filters</Text>
          {appliedFilters ? (
            <Button mode="text" onPress={clearFilters} compact>
              Clear ({appliedFilters})
            </Button>
          ) : null}
        </View>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chipScroll}>
          <View style={styles.chipGroup}>
            <Text variant="bodySmall" style={styles.chipLabel}>
              Status
            </Text>
            <View style={styles.chipRow}>
              <Chip selected={statusFilter === "all"} onPress={() => setStatusFilter("all")}>
                All
              </Chip>
              {statuses.map((status) => (
                <Chip
                  key={status}
                  selected={statusFilter === status}
                  onPress={() => setStatusFilter(status)}
                >
                  {status}
                </Chip>
              ))}
            </View>
          </View>
          <View style={styles.chipGroup}>
            <Text variant="bodySmall" style={styles.chipLabel}>
              Location
            </Text>
            <View style={styles.chipRow}>
              <Chip selected={locationFilter === "all"} onPress={() => setLocationFilter("all")}>
                All
              </Chip>
              {locations.map((location) => (
                <Chip
                  key={location}
                  selected={locationFilter === location}
                  onPress={() => setLocationFilter(location)}
                >
                  {location}
                </Chip>
              ))}
            </View>
          </View>
          <View style={styles.chipGroup}>
            <Text variant="bodySmall" style={styles.chipLabel}>
              Expiry
            </Text>
            <View style={styles.chipRow}>
              <Chip selected={expiringOnly} onPress={toggleExpiringOnly} icon="clock-fast">
                Expiring 14d
              </Chip>
            </View>
          </View>
        </ScrollView>
        <Text variant="bodySmall" style={styles.resultsMeta}>
          Showing {listToRender.length} of {items.length} cached items
        </Text>
      </AppSurfaceCard>
      <View style={styles.buttonRow}>
        {/**
        <Button
          mode="contained"
          icon="camera"
          style={styles.flexButton}
          onPress={() => navigation.navigate("CameraCapture")}
        >
          Add item
        </Button>
        */}
        <Button
          mode="outlined"
          icon="barcode-scan"
          style={styles.flexButton}
          onPress={() => navigation.navigate("BarcodeScanner")}
        >
          Scan barcode
        </Button>
      </View>
      <View style={styles.buttonRow}>
        <Button
          mode="outlined"
          icon="refresh"
          onPress={syncNow}
          loading={isSyncing}
          style={styles.flexButton}
        >
          Sync from Supabase
        </Button>
        <View style={styles.lastSyncWrapper}>
          <Text variant="bodySmall" style={styles.muted}>
            {lastSync ? `Last sync ${lastSync.toLocaleTimeString()}` : "Not synced yet"}
          </Text>
        </View>
      </View>
      {loading ? (
        <ActivityIndicator style={{ marginTop: 32 }} />
      ) : listToRender.length === 0 ? (
        <EmptyState
          title={emptyCopy.title}
          description={emptyCopy.description}
          actionLabel={query || appliedFilters ? "Clear filters" : "Sync now"}
          onAction={query || appliedFilters ? clearFilters : syncNow}
        />
      ) : (
        listToRender.map((item) => (
          <AppSurfaceCard key={item.id} onPress={() => handleItemPress(item)}>
            <View style={styles.itemRow}>
              <View style={{ flex: 1 }}>
                <Text variant="titleMedium">{item.name}</Text>
                <Text variant="bodyMedium" style={styles.code}>
                  {item.sku || "No SKU"}
                </Text>
                <Text variant="bodySmall">{getLocationLabel(item)}</Text>
              </View>
              <IconButton icon="chevron-right" size={24} />
            </View>
          </AppSurfaceCard>
        ))
      )}
      <Snackbar
        visible={photoSnackbarVisible}
        onDismiss={() => setPhotoSnackbarVisible(false)}
        duration={3000}
      >
        Photo saved to device & cache ready.
      </Snackbar>
      <Snackbar
        visible={Boolean(barcodeMessage)}
        onDismiss={() => setBarcodeMessage(null)}
        duration={3000}
      >
        {barcodeMessage}
      </Snackbar>
      <Portal>
        <Dialog visible={Boolean(barcodeResult)} onDismiss={handleBarcodeDialogDismiss}>
          {barcodeResult ? (
            <Dialog.Title>
              {barcodeResult.type === "found" ? "Item found" : "Create inventory item"}
            </Dialog.Title>
          ) : null}
          {barcodeResult?.type === "found" && (
            <Dialog.Content>
              <Text variant="titleMedium">{barcodeResult.item?.name ?? "Unknown item"}</Text>
              <Text variant="bodyMedium" style={styles.dialogMeta}>
                Barcode {barcodeResult.barcode}
              </Text>
              <Text variant="bodySmall" style={styles.dialogMeta}>
                Stored in {getLocationLabel(barcodeResult.item)}
              </Text>
            </Dialog.Content>
          )}
          {barcodeResult?.type === "found" && (
            <Dialog.Actions>
              <Button onPress={handleBarcodeDialogDismiss}>Close</Button>
              <Button mode="contained" onPress={handleViewItem}>
                View item
              </Button>
            </Dialog.Actions>
          )}
          {barcodeResult?.type === "missing" && (
            <Dialog.ScrollArea style={styles.dialogScrollArea}>
              <ScrollView contentContainerStyle={styles.dialogScrollContent}>
                <Text variant="bodyMedium" style={styles.dialogMeta}>
                  Barcode {barcodeResult.barcode} is new. Enter item info and its storage location.
                </Text>
                <TextInput
                  label="Barcode"
                  mode="outlined"
                  value={newItemForm.barcode}
                  onChangeText={(text) => handleNewItemFieldChange("barcode", text)}
                  style={styles.dialogInput}
                  autoCapitalize="none"
                  autoCorrect={false}
                />
                <TextInput
                  label="Item name"
                  mode="outlined"
                  value={newItemForm.name}
                  onChangeText={(text) => handleNewItemFieldChange("name", text)}
                  style={styles.dialogInput}
                />
                <TextInput
                  label="SKU"
                  mode="outlined"
                  value={newItemForm.sku}
                  onChangeText={(text) => handleNewItemFieldChange("sku", text)}
                  style={styles.dialogInput}
                  autoCapitalize="characters"
                />
                <View style={styles.dialogRow}>
                  <TextInput
                    label="Quantity"
                    mode="outlined"
                    value={newItemForm.quantity}
                    onChangeText={(text) => handleNewItemFieldChange("quantity", text)}
                    style={[styles.dialogInput, styles.dialogHalf]}
                    keyboardType="numeric"
                  />
                  <TextInput
                    label="Unit"
                    mode="outlined"
                    value={newItemForm.unit}
                    onChangeText={(text) => handleNewItemFieldChange("unit", text)}
                    style={[styles.dialogInput, styles.dialogHalf]}
                    autoCapitalize="none"
                  />
                </View>
                <TextInput
                  label="Expiry date"
                  mode="outlined"
                  value={selectedExpiryDate ? selectedExpiryDate.toLocaleString() : ""}
                  placeholder="Select expiry date"
                  style={styles.dialogInput}
                  editable={false}
                  right={
                    <TextInput.Icon
                      icon={selectedExpiryDate ? "close" : "calendar"}
                      onPress={selectedExpiryDate ? handleClearExpiryPicker : handleOpenExpiryPicker}
                    />
                  }
                  onPressIn={handleOpenExpiryPicker}
                />
                <TextInput
                  label="Description"
                  mode="outlined"
                  value={newItemForm.description}
                  onChangeText={(text) => handleNewItemFieldChange("description", text)}
                  style={styles.dialogInput}
                  multiline
                  numberOfLines={3}
                />
                <View style={styles.dialogSection}>
                  <Text variant="labelSmall" style={styles.dialogLabel}>
                    Status
                  </Text>
                  <View style={styles.statusChipRow}>
                    {statusChoices.map((status) => (
                      <Chip
                        key={status}
                        selected={(newItemForm.status ?? "").toLowerCase() === status.toLowerCase()}
                        onPress={() => handleNewItemFieldChange("status", status)}
                        style={styles.statusChip}
                      >
                        {status}
                      </Chip>
                    ))}
                  </View>
                </View>
                <View style={styles.dialogSection}>
                  <Text variant="labelSmall" style={styles.dialogLabel}>
                    Warehouse
                  </Text>
                  {warehouses.length === 0 ? (
                    <Text variant="bodySmall" style={styles.dialogNotice}>
                      No warehouses available. Create one first.
                    </Text>
                  ) : (
                    <RadioButton.Group
                      onValueChange={(next) => {
                        setSelectedWarehouseId(next);
                        setCreationError(null);
                      }}
                      value={selectedWarehouseId}
                    >
                      {warehouses.map((warehouse) => (
                        <View key={warehouse.id} style={styles.radioRow}>
                          <RadioButton value={warehouse.id} />
                          <View style={{ flex: 1 }}>
                            <Text variant="bodyMedium">{warehouse.name}</Text>
                            <Text variant="bodySmall" style={styles.muted}>
                              {warehouse.address ?? "Address unavailable"}
                            </Text>
                          </View>
                        </View>
                      ))}
                    </RadioButton.Group>
                  )}
                </View>
                {selectedWarehouseId ? (
                  <View style={styles.dialogSection}>
                    <Text variant="labelSmall" style={styles.dialogLabel}>
                      Room
                    </Text>
                    {roomsForWarehouse.length === 0 ? (
                      <Text variant="bodySmall" style={styles.dialogNotice}>
                        No rooms for this warehouse yet.
                      </Text>
                    ) : (
                      <RadioButton.Group
                        onValueChange={(next) => {
                          setSelectedRoomId(next);
                          setCreationError(null);
                        }}
                        value={selectedRoomId}
                      >
                        {roomsForWarehouse.map((room) => (
                          <View key={room.id} style={styles.radioRow}>
                            <RadioButton value={room.id} />
                            <View style={{ flex: 1 }}>
                              <Text variant="bodyMedium">{room.name}</Text>
                              <Text variant="bodySmall" style={styles.muted}>
                                {room.level ?? room.notes ?? "No details"}
                              </Text>
                            </View>
                          </View>
                        ))}
                      </RadioButton.Group>
                    )}
                  </View>
                ) : null}
                {selectedRoomId ? (
                  <View style={styles.dialogSection}>
                    <Text variant="labelSmall" style={styles.dialogLabel}>
                      Shelf
                    </Text>
                    {shelvesForRoom.length === 0 ? (
                      <Text variant="bodySmall" style={styles.dialogNotice}>
                        No shelves for this room yet.
                      </Text>
                    ) : (
                      <RadioButton.Group
                        onValueChange={(next) => {
                          setSelectedShelfId(next);
                          setCreationError(null);
                        }}
                        value={selectedShelfId}
                      >
                        {shelvesForRoom.map((shelf) => (
                          <View key={shelf.id} style={styles.radioRow}>
                            <RadioButton value={shelf.id} />
                            <View style={{ flex: 1 }}>
                              <Text variant="bodyMedium">{shelf.label}</Text>
                              <Text variant="bodySmall" style={styles.muted}>
                                Capacity {shelf.capacity ?? "--"}
                              </Text>
                            </View>
                          </View>
                        ))}
                      </RadioButton.Group>
                    )}
                  </View>
                ) : null}
                {creationError ? <HelperText type="error">{creationError}</HelperText> : null}
              </ScrollView>
            </Dialog.ScrollArea>
          )}
          {barcodeResult?.type === "missing" && (
            <Dialog.Actions>
              <Button onPress={handleBarcodeDialogDismiss} disabled={creating}>
                Cancel
              </Button>
              <Button
                mode="contained"
                onPress={handleCreateItem}
                disabled={disableCreateButton}
                loading={creating}
              >
                Create item
              </Button>
            </Dialog.Actions>
          )}
        </Dialog>
        {isIOS ? (
        <Dialog visible={expiryPickerVisible} onDismiss={() => setExpiryPickerVisible(false)}>
          <Dialog.Title>Select expiry date & time</Dialog.Title>
          <Dialog.Content>
            <Text variant="labelSmall" style={styles.dialogLabel}>
              Picker mode
            </Text>
            <View style={styles.pickerModeRow}>
              <Button
                mode={expiryPickerMode === "date" ? "contained" : "outlined"}
                style={styles.pickerModeButton}
                onPress={() => setExpiryPickerMode("date")}
              >
                Date
              </Button>
              <Button
                mode={expiryPickerMode === "time" ? "contained" : "outlined"}
                style={styles.pickerModeButton}
                onPress={() => setExpiryPickerMode("time")}
              >
                Time
              </Button>
            </View>
            <DateTimePicker
              value={pendingExpiryDate ?? getDefaultExpiryDate()}
              mode={expiryPickerMode}
              display="spinner"
              minimumDate={expiryPickerMode === "date" ? new Date() : undefined}
              onChange={handleDateTimePickerChange}
              style={styles.picker}
            />
            <Text variant="bodySmall" style={styles.pickerSummary}>
              Selected: {(pendingExpiryDate ?? getDefaultExpiryDate()).toLocaleString()}
            </Text>
          </Dialog.Content>
          <Dialog.Actions>
            <Button onPress={handleClearExpiryPicker}>Clear</Button>
            <Button onPress={() => setExpiryPickerVisible(false)}>Cancel</Button>
            <Button mode="contained" onPress={handleConfirmExpiryPicker}>
              Use selection
            </Button>
          </Dialog.Actions>
        </Dialog>
        ) : null}
      </Portal>
    </ScreenContainer>
  );
};

const styles = StyleSheet.create({
  search: { marginBottom: 12 },
  filterCard: { marginBottom: 16 },
  filterHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 8 },
  chipScroll: { paddingRight: 12 },
  chipGroup: { marginRight: 16 },
  chipLabel: { color: "#475569", marginBottom: 4 },
  chipRow: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  resultsMeta: { color: "#94A3B8", marginTop: 12 },
  buttonRow: {
    flexDirection: "row",
    gap: 12,
    marginBottom: 16
  },
  flexButton: {
    flex: 1
  },
  lastSyncWrapper: {
    flex: 1,
    justifyContent: "center"
  },
  itemRow: { flexDirection: "row", alignItems: "center" },
  code: { color: "#64748B" },
  muted: { color: "#94A3B8" },
  dialogMeta: { marginTop: 4 },
  dialogScrollArea: { maxHeight: 520 },
  dialogScrollContent: { paddingBottom: 16 },
  dialogInput: { marginTop: 12, backgroundColor: "transparent" },
  dialogRow: { flexDirection: "row", gap: 12 },
  dialogHalf: { flex: 1 },
  dialogSection: { marginTop: 12 },
  dialogLabel: { color: "#475569", marginBottom: 4, textTransform: "uppercase", letterSpacing: 0.5 },
  dialogNotice: { color: "#94A3B8", marginBottom: 4 },
  radioRow: { flexDirection: "row", alignItems: "flex-start", columnGap: 8, marginTop: 8 },
  statusChipRow: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  statusChip: { marginTop: 4 },
  picker: { alignSelf: "stretch" },
  pickerModeRow: { flexDirection: "row", gap: 12, marginTop: 12 },
  pickerModeButton: { flex: 1 },
  pickerSummary: { marginTop: 12, color: "#475569" }
});

const getLocationLabel = (item) => {
  const parts = [];
  if (item.warehouse_name) parts.push(item.warehouse_name);
  if (item.room_name) parts.push(item.room_name);
  if (parts.length === 0 && item.warehouse_id) {
    parts.push(`Warehouse ${item.warehouse_id.slice(0, 4)}`);
  }
  return parts.join(" / ") || "Unknown location";
};

export default ItemsScreen;
