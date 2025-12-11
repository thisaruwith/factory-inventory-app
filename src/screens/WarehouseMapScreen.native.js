import React, { useEffect, useMemo, useState } from "react";
import { StyleSheet, View, Alert } from "react-native";
import MapView, { Marker } from "react-native-maps";
import { ActivityIndicator, Button, IconButton, Text, useTheme } from "react-native-paper";
import * as Location from "expo-location";
import { SafeAreaView, useSafeAreaInsets } from "react-native-safe-area-context";
import { AppSurfaceCard } from "../components/AppSurfaceCard";
import { useWarehouses } from "../hooks/useWarehouses";

const fallbackRegion = {
  latitude: 37.7749,
  longitude: -122.4194,
  latitudeDelta: 0.5,
  longitudeDelta: 0.5
};

const hasCoordinates = (warehouse) =>
  Number.isFinite(Number(warehouse?.latitude)) && Number.isFinite(Number(warehouse?.longitude));

const WarehouseMapScreen = ({ navigation }) => {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const { warehouses, loading, error } = useWarehouses();
  const mappedWarehouses = useMemo(() => warehouses.filter(hasCoordinates), [warehouses]);
  const [region, setRegion] = useState(fallbackRegion);
  const [userRegion, setUserRegion] = useState(null);
  const [permissionStatus, setPermissionStatus] = useState("checking");
  const [loadingLocation, setLoadingLocation] = useState(true);
  const [selectedWarehouse, setSelectedWarehouse] = useState(null);
  const [nearestDialogShown, setNearestDialogShown] = useState(false);
  // Helper: calculate distance in meters between two lat/lng
  function getDistance(lat1, lon1, lat2, lon2) {
    function toRad(x) { return x * Math.PI / 180; }
    const R = 6371e3; // meters
    const φ1 = toRad(lat1), φ2 = toRad(lat2);
    const Δφ = toRad(lat2 - lat1);
    const Δλ = toRad(lon2 - lon1);
    const a = Math.sin(Δφ/2) * Math.sin(Δφ/2) + Math.cos(φ1) * Math.cos(φ2) * Math.sin(Δλ/2) * Math.sin(Δλ/2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
    return R * c;
  }
  // Show nearest warehouse popup after user location is loaded
  useEffect(() => {
    if (
      !nearestDialogShown &&
      userRegion &&
      mappedWarehouses.length > 0
    ) {
      // Find nearest warehouse
      let nearest = null;
      let minDist = Infinity;
      mappedWarehouses.forEach(w => {
        const d = getDistance(
          userRegion.latitude,
          userRegion.longitude,
          Number(w.latitude),
          Number(w.longitude)
        );
        if (d < minDist) {
          minDist = d;
          nearest = w;
        }
      });
      if (nearest) {
        const distKm = (minDist / 1000).toFixed(2);
        Alert.alert(
          "Nearest Warehouse Found",
          `The nearest warehouse to you is "${nearest.name}" (${distKm} km away).\n\nDo you want to view its details?`,
          [
            {
              text: "Cancel",
              style: "cancel"
            },
            {
              text: "Show on Map",
              onPress: () => {
                setSelectedWarehouse(nearest);
                setRegion({
                  latitude: Number(nearest.latitude),
                  longitude: Number(nearest.longitude),
                  latitudeDelta: 0.08,
                  longitudeDelta: 0.08
                });
              }
            },
            {
              text: "View Detail",
              onPress: () => {
                navigation.navigate("WarehouseDetail", { warehouseId: nearest.id });
              }
            }
          ]
        );
        setNearestDialogShown(true);
      }
    }
  }, [userRegion, mappedWarehouses, nearestDialogShown, navigation]);

  useEffect(() => {
    let cancelled = false;
    const requestLocation = async () => {
      try {
        const { status } = await Location.requestForegroundPermissionsAsync();
        setPermissionStatus(status);
        if (status !== "granted") {
          return;
        }
        const current = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced });
        if (cancelled) {
          return;
        }
        const nextRegion = {
          latitude: current.coords.latitude,
          longitude: current.coords.longitude,
          latitudeDelta: 0.08,
          longitudeDelta: 0.08
        };
        setUserRegion(nextRegion);
        // Do not setRegion here; let the nearest warehouse popup logic handle it
      } finally {
        if (!cancelled) {
          setLoadingLocation(false);
        }
      }
    };

    requestLocation();
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (mappedWarehouses.length === 0) {
      setSelectedWarehouse(null);
      return;
    }
    setSelectedWarehouse((current) => {
      if (current && mappedWarehouses.find((warehouse) => warehouse.id === current.id)) {
        return current;
      }
      return mappedWarehouses[0];
    });
  }, [mappedWarehouses]);

  useEffect(() => {
    if (selectedWarehouse && hasCoordinates(selectedWarehouse)) {
      setRegion({
        latitude: Number(selectedWarehouse.latitude),
        longitude: Number(selectedWarehouse.longitude),
        latitudeDelta: 0.08,
        longitudeDelta: 0.08
      });
    }
  }, [selectedWarehouse]);

  const summary = useMemo(
    () => ({
      total: warehouses.length,
      mapped: mappedWarehouses.length
    }),
    [warehouses.length, mappedWarehouses.length]
  );

  return (
    <SafeAreaView style={styles.container} edges={["top", "left", "right", "bottom"]}>
      <MapView
        style={StyleSheet.absoluteFill}
        initialRegion={fallbackRegion}
        region={region}
        onRegionChangeComplete={setRegion}
        showsUserLocation={permissionStatus === "granted"}
      >
        {mappedWarehouses.map((warehouse) => (
          <Marker
            key={warehouse.id}
            identifier={warehouse.id}
            coordinate={{ latitude: Number(warehouse.latitude), longitude: Number(warehouse.longitude) }}
            pinColor={warehouse.id === selectedWarehouse?.id ? "#2563EB" : "#0EA5E9"}
            onPress={() => setSelectedWarehouse(warehouse)}
          />
        ))}
      </MapView>
      <View
        style={[
          styles.headerCard,
          { top: 64 + insets.top, left: 16 + insets.left, right: 16 + insets.right }
        ]}
      >
        <AppSurfaceCard>
          <View style={styles.headerRow}>
            <View>
              <Text variant="titleMedium">Warehouses</Text>
              <Text variant="bodySmall" style={{ color: theme.colors.onSurfaceVariant }}>
                {summary.total} total b7 {summary.mapped} with map pins
              </Text>
            </View>
            <IconButton
              mode="contained"
              icon="crosshairs-gps"
              disabled={permissionStatus !== "granted"}
              onPress={() => userRegion && setRegion(userRegion)}
            />
          </View>
          {error ? (
            <Text variant="bodySmall" style={styles.error}>
              {error}
            </Text>
          ) : null}
          {permissionStatus === "denied" ? (
            <Text variant="bodySmall" style={styles.error}>
              Location permission denied. Enable GPS to center on your device.
            </Text>
          ) : null}
          {!loading && mappedWarehouses.length === 0 ? (
            <Text variant="bodySmall" style={styles.error}>
              No warehouses with GPS coordinates yet. Run the Supabase seed or edit a warehouse to
              include latitude and longitude.
            </Text>
          ) : null}
          {loadingLocation && permissionStatus === "granted" ? (
            <View style={styles.loadingRow}>
              <ActivityIndicator size="small" style={styles.loader} />
              <Text variant="bodySmall">Fetching GPS lock 30 30</Text>
            </View>
          ) : null}
        </AppSurfaceCard>
      </View>
      <View
        style={[
          styles.bottomSheet,
          { left: 16 + insets.left, right: 16 + insets.right, bottom: 32 + insets.bottom }
        ]}
      >
        <AppSurfaceCard>
          <Text variant="labelLarge" style={styles.sheetLabel}>
            {selectedWarehouse?.name ?? (loading ? "Loading warehouses 85 85" : "Select a warehouse pin")}
          </Text>
          <Text variant="bodySmall" style={{ color: theme.colors.onSurfaceVariant }}>
            {selectedWarehouse?.address ?? "Add an address to this warehouse"}
          </Text>
          <View style={styles.sheetRow}>
            <View style={styles.sheetColumn}>
              <Text variant="bodySmall" style={styles.muted}>
                Latitude
              </Text>
              <Text variant="titleLarge">
                {selectedWarehouse ? Number(selectedWarehouse.latitude).toFixed(3) : "--"}
              </Text>
            </View>
            <View style={styles.sheetColumn}>
              <Text variant="bodySmall" style={styles.muted}>
                Longitude
              </Text>
              <Text variant="titleLarge">
                {selectedWarehouse ? Number(selectedWarehouse.longitude).toFixed(3) : "--"}
              </Text>
            </View>
            <View style={styles.sheetColumn}>
              <Text variant="bodySmall" style={styles.muted}>
                Contact
              </Text>
              <Text variant="titleLarge">
                {selectedWarehouse?.contact_name
                  ? selectedWarehouse.contact_name.split(" ")[0]
                  : "--"}
              </Text>
            </View>
          </View>
          <Button
            mode="contained"
            icon="home-account"
            disabled={!selectedWarehouse}
            onPress={() =>
              selectedWarehouse &&
              navigation.navigate("WarehouseDetail", { warehouseId: selectedWarehouse.id })
            }
          >
            View detail
          </Button>
        </AppSurfaceCard>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#0F172A" },
  headerCard: { position: "absolute" },
  headerRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  muted: { color: "#94A3B8" },
  error: { color: "#F43F5E", marginTop: 8 },
  loadingRow: { flexDirection: "row", alignItems: "center", marginTop: 8 },
  loader: { marginRight: 8 },
  bottomSheet: { position: "absolute" },
  sheetLabel: { marginBottom: 4 },
  sheetRow: { flexDirection: "row", justifyContent: "space-between", marginVertical: 16 },
  sheetColumn: { flex: 1 }
});

export default WarehouseMapScreen;
