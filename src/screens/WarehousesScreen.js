import React, { useCallback } from "react";
import { ActivityIndicator, Button, IconButton, Text, useTheme } from "react-native-paper";
import { StyleSheet, View } from "react-native";
import { useFocusEffect } from "@react-navigation/native";
import { ScreenContainer } from "../components/ScreenContainer";
import { AppSurfaceCard } from "../components/AppSurfaceCard";
import { EmptyState } from "../components/EmptyState";
import { useWarehouses } from "../hooks/useWarehouses";
import { AppHeader } from "../components/AppHeader";

const WarehousesScreen = ({ navigation }) => {
  const theme = useTheme();
  const { warehouses, loading, error, refresh } = useWarehouses();

  useFocusEffect(
    useCallback(() => {
      refresh();
    }, [refresh])
  );
  return (
    <ScreenContainer header={<AppHeader />}>
      <View style={styles.buttonRow}>
        <Button
          mode="contained"
          icon="warehouse"
          style={styles.button}
          onPress={() => navigation.navigate("WarehouseForm")}
        >
          Add warehouse
        </Button>
        <Button
          mode="outlined"
          icon="map"
          style={styles.button}
          onPress={() => navigation.navigate("WarehouseMap")}
        >
          View map
        </Button>
      </View>
      {loading ? (
        <ActivityIndicator style={{ marginTop: 32 }} />
      ) : error ? (
        <EmptyState
          title="Unable to load warehouses"
          description={error}
          actionLabel="Retry"
          onAction={refresh}
        />
      ) : warehouses.length === 0 ? (
        <EmptyState
          title="No warehouses yet"
          description="Create your first warehouse to start tracking rooms and stock."
          actionLabel="Add warehouse"
          onAction={() => navigation.navigate("WarehouseForm")}
        />
      ) : (
        warehouses.map((warehouse) => (
          <AppSurfaceCard key={warehouse.id} onPress={() => navigation.navigate("WarehouseDetail", { warehouseId: warehouse.id })}>
            <View style={styles.itemRow}>
              <View style={{ flex: 1 }}>
                <Text variant="titleMedium">{warehouse.name}</Text>
                <Text variant="bodyMedium" style={{ color: theme.colors.onSurfaceVariant }}>
                  {warehouse.address ?? "Address unavailable"}
                </Text>
                <Text variant="bodySmall">ID: {warehouse.id.slice(0, 8)}</Text>
              </View>
              <IconButton icon="chevron-right" size={24} />
            </View>
          </AppSurfaceCard>
        ))
      )}
    </ScreenContainer>
  );
};

const styles = StyleSheet.create({
  buttonRow: { flexDirection: "row", gap: 12, marginBottom: 16 },
  button: { flex: 1 },
  itemRow: { flexDirection: "row", alignItems: "center" },
  muted: { color: "#64748B" }
});

export default WarehousesScreen;
