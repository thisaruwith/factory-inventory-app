import React, { useState } from "react";
import { StyleSheet, View } from "react-native";
import { CameraView, useCameraPermissions } from "expo-camera";
import { Button, Text, ActivityIndicator } from "react-native-paper";
import { InventoryService } from "../services/inventoryService";
import { useFocusEffect, useNavigation } from "@react-navigation/native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { ScannerOverlay } from "../components/ScannerOverlay";

const BarcodeScannerScreen = () => {
  const navigation = useNavigation();
  const insets = useSafeAreaInsets();
  const [permission, requestPermission] = useCameraPermissions();
  const [scanned, setScanned] = useState(false);
  const [barcode, setBarcode] = useState(null);
  const [checking, setChecking] = useState(false);
  const [cloudItem, setCloudItem] = useState(null);
  const [cloudError, setCloudError] = useState(null);

  useFocusEffect(
    React.useCallback(() => {
      requestPermission();
      setScanned(false);
      setBarcode(null);
    }, [requestPermission])
  );

  const handleBarCodeScanned = async ({ data }) => {
    if (scanned) return;
    setScanned(true);
    setBarcode(data);
    setChecking(true);
    setCloudItem(null);
    setCloudError(null);
    try {
      const { data: items, error } = await InventoryService.fetchItems();
      if (error) throw error;
      const found = (items ?? []).find((item) => String(item.barcode).trim() === String(data).trim());
      if (found) {
        setCloudItem(found);
      } else {
        setCloudItem(null);
      }
    } catch (err) {
      setCloudError("Error checking Supabase");
    } finally {
      setChecking(false);
    }
  };

  const handleConfirm = () => {
    navigation.navigate("Root", {
      screen: "Items",
      params: { scannedBarcode: barcode }
    });
  };

  if (!permission) {
    return null;
  }

  if (!permission.granted) {
    return (
      <View style={styles.permissionWrapper}>
        <Text variant="headlineSmall" style={styles.permissionText}>
          Barcode access needed
        </Text>
        <Text variant="bodyMedium" style={styles.permissionText}>
          Enable camera permissions to scan barcodes.
        </Text>
        <Button mode="contained" onPress={requestPermission}>
          Grant permission
        </Button>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <CameraView
        style={StyleSheet.absoluteFill}
        barcodeScannerSettings={{
          barcodeTypes: [
            "qr",
            "code128",
            "code39",
            "code93",
            "ean13",
            "ean8"
          ]
        }}
        onBarcodeScanned={handleBarCodeScanned}
      />
      <ScannerOverlay />
      {barcode && (
        <View style={[styles.bottomSheet, { paddingBottom: insets.bottom + 12 }] }>
          <Text variant="titleMedium" style={styles.barcodeText}>
            {barcode}
          </Text>
          {checking ? (
            <ActivityIndicator color="#fff" style={{ marginVertical: 8 }} />
          ) : cloudItem ? (
            <>
              <Text variant="bodyMedium" style={{ color: '#ffb4b4', textAlign: 'center' }}>
                Already exists: {cloudItem.name}
              </Text>
              <Button
                mode="contained"
                onPress={() => {
                  setBarcode(null);
                  setScanned(false);
                  setCloudItem(null);
                }}
                style={{ marginTop: 8 }}
              >
                Scan another
              </Button>
            </>
          ) : cloudError ? (
            <Text variant="bodyMedium" style={{ color: '#ffb4b4', textAlign: 'center' }}>{cloudError}</Text>
          ) : (
            <>
              <Button mode="contained" onPress={handleConfirm}>
                Use barcode
              </Button>
              <Button
                mode="text"
                onPress={() => {
                  setBarcode(null);
                  setScanned(false);
                  setCloudItem(null);
                }}
                textColor="#fff"
              >
                Scan again
              </Button>
            </>
          )}
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#000"
  },
  permissionWrapper: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 24,
    backgroundColor: "#000"
  },
  permissionText: {
    color: "#fff",
    textAlign: "center",
    marginBottom: 16
  },
  bottomSheet: {
    position: "absolute",
    bottom: 0,
    width: "100%",
    padding: 20,
    backgroundColor: "rgba(0,0,0,0.7)",
    gap: 12
  },
  barcodeText: {
    color: "#fff",
    textAlign: "center"
  }
});

export default BarcodeScannerScreen;
