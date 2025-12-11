import React, { useCallback, useEffect, useState } from "react";
import { ActivityIndicator, StyleSheet, View } from "react-native";
import { Button, Divider, Text } from "react-native-paper";
import { ScreenContainer } from "../components/ScreenContainer";
import { useSupabase } from "../context/SupabaseProvider";
import { useFocusEffect } from "@react-navigation/native";

const WarehouseDetailScreen = ({ route, navigation }) => {
  const { warehouseId } = route.params ?? {};
  const { client } = useSupabase();
  const [warehouse, setWarehouse] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const loadWarehouse = useCallback(async () => {
    if (!warehouseId) return;
    setLoading(true);
    setError(null);
    const { data, error: queryError } = await client
      .from("Warehouses")
      .select("id,name,address,contact_name,contact_phone,latitude,longitude")
      .eq("id", warehouseId)
      .single();
    if (queryError) {
      setError(queryError.message);
      setWarehouse(null);
    } else {
      setWarehouse(data);
    }
    setLoading(false);
  }, [client, warehouseId]);

  useEffect(() => {
    loadWarehouse();
  }, [loadWarehouse]);

  useFocusEffect(
    useCallback(() => {
      loadWarehouse();
    }, [loadWarehouse])
  );

  if (loading) {
    return (
      <ScreenContainer>
        <ActivityIndicator style={{ marginTop: 32 }} />
      </ScreenContainer>
    );
  }

  if (error) {
    return (
      <ScreenContainer>
        <Text variant="bodyLarge" style={styles.error}>{error}</Text>
        <Button mode="contained" onPress={loadWarehouse} style={styles.action}>
          Retry
        </Button>
      </ScreenContainer>
    );
  }

  return (
    <ScreenContainer>
      <Text variant="headlineMedium" style={styles.title}>
        {warehouse?.name ?? `Warehouse ${warehouseId}`}
      </Text>
      <Divider style={styles.divider} />
      <Text variant="bodyLarge" style={styles.label}>
        Address
      </Text>
      <Text variant="bodyMedium">{warehouse?.address ?? "Not available"}</Text>
      <Text variant="bodyLarge" style={styles.label}>
        Contact
      </Text>
      <Text variant="bodyMedium">{warehouse?.contact_name ?? "Unassigned"}</Text>
      <Text variant="bodyMedium" style={styles.subtle}>{warehouse?.contact_phone ?? "No phone"}</Text>
      <View style={styles.row}>
        <View style={styles.rowItem}>
          <Text variant="bodyLarge" style={styles.label}>
            Latitude
          </Text>
          <Text variant="bodyMedium">{warehouse?.latitude ?? "--"}</Text>
        </View>
        <View style={styles.rowItem}>
          <Text variant="bodyLarge" style={styles.label}>
            Longitude
          </Text>
          <Text variant="bodyMedium">{warehouse?.longitude ?? "--"}</Text>
        </View>
      </View>
      <Button
        mode="contained"
        icon="pencil"
        style={styles.action}
        onPress={() => navigation.navigate("WarehouseForm", { warehouseId })}
      >
        Edit warehouse
      </Button>
    </ScreenContainer>
  );
};

const styles = StyleSheet.create({
  title: { marginBottom: 16 },
  divider: { marginBottom: 16 },
  label: { marginTop: 12, color: "#475569" },
  subtle: { color: "#94A3B8" },
  row: { flexDirection: "row", columnGap: 16 },
  rowItem: { flex: 1 },
  action: { marginTop: 24 },
  error: { marginTop: 24, color: "#EF4444" }
});

export default WarehouseDetailScreen;
