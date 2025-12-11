import React, { useMemo } from "react";
import { StyleSheet } from "react-native";
import { Button, Text, useTheme } from "react-native-paper";
import { SafeAreaView } from "react-native-safe-area-context";
import { AppSurfaceCard } from "../components/AppSurfaceCard";
import { useWarehouses } from "../hooks/useWarehouses";

const WarehouseMapScreen = ({ navigation }) => {
  const theme = useTheme();
  const { warehouses } = useWarehouses();

  const mappedWarehouses = useMemo(
    () =>
      warehouses.filter((w) =>
        Number.isFinite(Number(w?.latitude)) && Number.isFinite(Number(w?.longitude))
      ),
    [warehouses]
  );

  return (
    <SafeAreaView style={styles.container} edges={["top", "left", "right", "bottom"]}>
      <AppSurfaceCard>
        <Text variant="titleLarge" style={styles.title}>
          Warehouse map (native only)
        </Text>
        <Text
          variant="bodyMedium"
          style={[styles.text, { color: theme.colors.onSurfaceVariant }]}
        >
          Interactive maps are available on iOS and Android builds.
        </Text>
        <Text
          variant="bodySmall"
          style={[styles.textSmall, { color: theme.colors.onSurfaceVariant }]}
        >
          You currently have {warehouses.length} warehouses, {mappedWarehouses.length} with GPS
          coordinates.
        </Text>
        <Button mode="contained" style={styles.button} onPress={() => navigation.goBack()}>
          Back to dashboard
        </Button>
      </AppSurfaceCard>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16 },
  title: { marginBottom: 8 },
  text: { marginBottom: 4 },
  textSmall: { marginTop: 8 },
  button: { marginTop: 16 }
});

export default WarehouseMapScreen;
