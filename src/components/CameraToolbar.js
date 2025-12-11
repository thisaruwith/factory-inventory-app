import React from "react";
import { StyleSheet, View } from "react-native";
import { IconButton } from "react-native-paper";

export const CameraToolbar = ({ onClose, onCapture, onFlip, disabled }) => (
  <View style={styles.wrapper}>
    <IconButton icon="close" size={32} onPress={onClose} style={styles.icon} iconColor="#fff" />
    <IconButton
      icon="circle"
      size={64}
      onPress={onCapture}
      style={styles.capture}
      iconColor="#000"
      containerColor="#fff"
      disabled={disabled}
    />
    <IconButton
      icon="camera-switch"
      size={32}
      onPress={onFlip}
      style={styles.icon}
      iconColor="#fff"
    />
  </View>
);

const styles = StyleSheet.create({
  wrapper: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 32,
    paddingVertical: 16
  },
  icon: {
    backgroundColor: "rgba(0,0,0,0.4)",
    borderRadius: 50
  },
  capture: {
    borderRadius: 48
  }
});
