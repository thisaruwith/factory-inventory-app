import React from "react";
import { StyleSheet, View } from "react-native";
import { Text, Button, useTheme } from "react-native-paper";

export const EmptyState = ({
  title = "No data yet",
  description = "Start by adding new inventory records.",
  actionLabel,
  onAction
}) => {
  const theme = useTheme();
  return (
    <View style={styles.wrapper}>
      <View style={[styles.circle, { backgroundColor: theme.colors.surfaceVariant }]} />
      <Text variant="headlineSmall" style={styles.title}>
        {title}
      </Text>
      <Text variant="bodyMedium" style={styles.description}>
        {description}
      </Text>
      {actionLabel ? (
        <Button mode="contained" onPress={onAction}>
          {actionLabel}
        </Button>
      ) : null}
    </View>
  );
};

const styles = StyleSheet.create({
  wrapper: {
    alignItems: "center",
    paddingVertical: 32,
    gap: 12
  },
  circle: {
    width: 100,
    height: 100,
    borderRadius: 50,
    opacity: 0.4
  },
  title: {
    textAlign: "center"
  },
  description: {
    textAlign: "center",
    color: "#64748B"
  }
});
