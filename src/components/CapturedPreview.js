import React from "react";
import { Image, StyleSheet, View } from "react-native";
import { Button, Text } from "react-native-paper";

export const CapturedPreview = ({ uri, onRetake, onSave }) => (
  <View style={styles.wrapper}>
    <Image source={{ uri }} style={styles.preview} />
    <Text variant="titleMedium" style={styles.title}>
      Use this photo?
    </Text>
    <View style={styles.row}>
      <Button mode="outlined" onPress={onRetake} style={styles.button}>
        Retake
      </Button>
      <Button mode="contained" onPress={onSave} style={styles.button}>
        Save photo
      </Button>
    </View>
  </View>
);

const styles = StyleSheet.create({
  wrapper: {
    flex: 1,
    padding: 16,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#000"
  },
  preview: {
    width: "90%",
    height: "60%",
    borderRadius: 16,
    marginBottom: 24
  },
  row: {
    flexDirection: "row",
    gap: 12
  },
  button: {
    flex: 1
  },
  title: {
    color: "#fff",
    marginBottom: 16
  }
});
