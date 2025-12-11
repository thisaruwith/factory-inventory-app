import React from "react";
import { StyleSheet } from "react-native";
import { Surface } from "react-native-paper";

export const AppSurfaceCard = ({ children, style, elevation = 2, onPress }) => {
  return (
    <Surface style={[styles.card, style]} elevation={elevation} onTouchEnd={onPress}>
      {children}
    </Surface>
  );
};

const styles = StyleSheet.create({
  card: {
    borderRadius: 16,
    padding: 20,
    marginBottom: 16
  }
});
