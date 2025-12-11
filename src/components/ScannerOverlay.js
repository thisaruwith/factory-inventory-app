import React from "react";
import { StyleSheet, View } from "react-native";
import { Text } from "react-native-paper";

export const ScannerOverlay = () => (
  <View style={styles.overlay} pointerEvents="none">
    <View style={styles.topSpacer} />
    <View style={styles.centerRow}>
      <View style={styles.sideSpacer} />
      <View style={styles.frame}>
        <View style={styles.cornerTL} />
        <View style={styles.cornerTR} />
        <View style={styles.cornerBL} />
        <View style={styles.cornerBR} />
      </View>
      <View style={styles.sideSpacer} />
    </View>
    <View style={styles.bottomSpacer}>
      <Text variant="titleMedium" style={styles.caption}>
        Align barcode inside the square
      </Text>
      <Text variant="bodySmall" style={styles.caption}>
        Scanning happens automatically once focused.
      </Text>
    </View>
  </View>
);

const styles = StyleSheet.create({
  overlay: {
    ...StyleSheet.absoluteFillObject,
    justifyContent: "space-between",
    padding: 24
  },
  topSpacer: {
    flex: 1
  },
  bottomSpacer: {
    flex: 1,
    alignItems: "center"
  },
  centerRow: {
    height: 260,
    flexDirection: "row",
    alignItems: "center"
  },
  sideSpacer: {
    flex: 1
  },
  frame: {
    width: 240,
    height: 240
  },
  caption: {
    color: "#fff",
    textAlign: "center"
  },
  cornerTL: {
    position: "absolute",
    top: 0,
    left: 0,
    width: 32,
    height: 32,
    borderTopWidth: 4,
    borderLeftWidth: 4,
    borderColor: "#fff"
  },
  cornerTR: {
    position: "absolute",
    top: 0,
    right: 0,
    width: 32,
    height: 32,
    borderTopWidth: 4,
    borderRightWidth: 4,
    borderColor: "#fff"
  },
  cornerBL: {
    position: "absolute",
    bottom: 0,
    left: 0,
    width: 32,
    height: 32,
    borderBottomWidth: 4,
    borderLeftWidth: 4,
    borderColor: "#fff"
  },
  cornerBR: {
    position: "absolute",
    bottom: 0,
    right: 0,
    width: 32,
    height: 32,
    borderBottomWidth: 4,
    borderRightWidth: 4,
    borderColor: "#fff"
  }
});
