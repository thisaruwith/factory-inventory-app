import React, { useCallback, useEffect, useMemo, useState } from "react";
import { ActivityIndicator, StyleSheet, View } from "react-native";
import { Button, HelperText, Text, TextInput } from "react-native-paper";
import { ScreenContainer } from "../components/ScreenContainer";
import { useSupabase } from "../context/SupabaseProvider";

const initialFormState = {
  name: "",
  address: "",
  latitude: "",
  longitude: "",
  contact_name: "",
  contact_phone: ""
};

const toNullableNumber = (value) => {
  if (value === null || value === undefined) return null;
  const trimmed = value.toString().trim();
  if (!trimmed) return null;
  const parsed = Number(trimmed);
  return Number.isFinite(parsed) ? parsed : NaN;
};

const WarehouseFormScreen = ({ route, navigation }) => {
  const { warehouseId } = route.params ?? {};
  const isEditing = Boolean(warehouseId);
  const { client } = useSupabase();
  const [form, setForm] = useState(initialFormState);
  const [loading, setLoading] = useState(isEditing);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);

  const loadWarehouse = useCallback(async () => {
    if (!warehouseId) {
      setLoading(false);
      return;
    }
    setLoading(true);
    setError(null);
    const { data, error: queryError } = await client
      .from("Warehouses")
      .select("id,name,address,latitude,longitude,contact_name,contact_phone")
      .eq("id", warehouseId)
      .single();
    if (queryError) {
      setError(queryError.message);
    } else if (data) {
      setForm({
        name: data.name ?? "",
        address: data.address ?? "",
        latitude: data.latitude !== null && data.latitude !== undefined ? String(data.latitude) : "",
        longitude: data.longitude !== null && data.longitude !== undefined ? String(data.longitude) : "",
        contact_name: data.contact_name ?? "",
        contact_phone: data.contact_phone ?? ""
      });
    }
    setLoading(false);
  }, [client, warehouseId]);

  useEffect(() => {
    loadWarehouse();
  }, [loadWarehouse]);

  const handleChange = (key, value) => {
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  const validateCoordinates = () => {
    const parsedLat = toNullableNumber(form.latitude);
    const parsedLng = toNullableNumber(form.longitude);
    if (Number.isNaN(parsedLat)) {
      return "Latitude must be a number";
    }
    if (Number.isNaN(parsedLng)) {
      return "Longitude must be a number";
    }
    if (parsedLat !== null && (parsedLat < -90 || parsedLat > 90)) {
      return "Latitude must be between -90 and 90";
    }
    if (parsedLng !== null && (parsedLng < -180 || parsedLng > 180)) {
      return "Longitude must be between -180 and 180";
    }
    return null;
  };

  const handleSubmit = async () => {
    if (!form.name.trim()) {
      setError("Name is required");
      return;
    }
    const coordError = validateCoordinates();
    if (coordError) {
      setError(coordError);
      return;
    }

    setSaving(true);
    setError(null);
    const payload = {
      name: form.name.trim(),
      address: form.address.trim() || null,
      contact_name: form.contact_name.trim() || null,
      contact_phone: form.contact_phone.trim() || null,
      latitude: toNullableNumber(form.latitude),
      longitude: toNullableNumber(form.longitude)
    };
    if (warehouseId) {
      payload.id = warehouseId;
    }

    const { error: mutationError } = await client.from("Warehouses").upsert(payload).select().single();
    setSaving(false);
    if (mutationError) {
      setError(mutationError.message);
      return;
    }

    navigation.goBack();
  };

  const disableSave = saving || !form.name.trim();
  const title = useMemo(() => (isEditing ? "Edit warehouse" : "Add warehouse"), [isEditing]);

  return (
    <ScreenContainer>
      <Text variant="headlineSmall" style={styles.title}>{title}</Text>
      <Text variant="bodyMedium" style={styles.subtitle}>
        Define the location, contact, and coordinates for this facility.
      </Text>
      {loading ? (
        <ActivityIndicator style={{ marginTop: 32 }} />
      ) : (
        <View style={styles.form}>
          <TextInput
            label="Name"
            mode="outlined"
            value={form.name}
            onChangeText={(text) => handleChange("name", text)}
            style={styles.input}
          />
          <TextInput
            label="Address"
            mode="outlined"
            value={form.address}
            onChangeText={(text) => handleChange("address", text)}
            style={styles.input}
            multiline
          />
          <View style={styles.row}>
            <TextInput
              label="Latitude"
              mode="outlined"
              value={form.latitude}
              onChangeText={(text) => handleChange("latitude", text)}
              style={[styles.input, styles.half]}
              keyboardType="decimal-pad"
            />
            <TextInput
              label="Longitude"
              mode="outlined"
              value={form.longitude}
              onChangeText={(text) => handleChange("longitude", text)}
              style={[styles.input, styles.half]}
              keyboardType="decimal-pad"
            />
          </View>
          <TextInput
            label="Contact name"
            mode="outlined"
            value={form.contact_name}
            onChangeText={(text) => handleChange("contact_name", text)}
            style={styles.input}
          />
          <TextInput
            label="Contact phone"
            mode="outlined"
            value={form.contact_phone}
            onChangeText={(text) => handleChange("contact_phone", text)}
            style={styles.input}
            keyboardType="phone-pad"
          />
          {error ? <HelperText type="error">{error}</HelperText> : null}
          <View style={styles.actions}>
            <Button mode="text" onPress={() => navigation.goBack()} disabled={saving}>
              Cancel
            </Button>
            <Button mode="contained" onPress={handleSubmit} loading={saving} disabled={disableSave}>
              {isEditing ? "Save changes" : "Create warehouse"}
            </Button>
          </View>
        </View>
      )}
    </ScreenContainer>
  );
};

const styles = StyleSheet.create({
  title: { marginBottom: 8 },
  subtitle: { color: "#475569", marginBottom: 24 },
  form: { gap: 16 },
  input: { backgroundColor: "transparent" },
  row: { flexDirection: "row", gap: 12 },
  half: { flex: 1 },
  actions: { flexDirection: "row", justifyContent: "flex-end", gap: 12 }
});

export default WarehouseFormScreen;
