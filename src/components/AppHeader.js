import React from "react";
import { Appbar } from "react-native-paper";
import { useNavigation, useRoute } from "@react-navigation/native";

export const AppHeader = () => {
  const navigation = useNavigation();
  const route = useRoute();
  // Optionally, you can customize the title based on the route name
  const titles = {
    Dashboard: "Factory Inventory",
    Items: "Items",
    Warehouses: "Warehouses",
    Alerts: "Alerts",
    Settings: "Settings"
  };
  const title = titles[route.name] || "Factory Inventory";
  const subtitle = route.name === "Dashboard" ? "Overview" : undefined;

  return (
    <Appbar.Header mode="small" style={{ justifyContent: 'flex-start' }}>
      <Appbar.Content
        title={title}
        subtitle={subtitle}
        titleStyle={{ fontSize: 18, textAlign: 'left', fontWeight: 'bold' }}
        subtitleStyle={{ fontSize: 12, textAlign: 'left' }}
        style={{ alignItems: 'flex-start' }}
      />
      <Appbar.Action icon="bell-outline" onPress={() => navigation.navigate("Alerts")} />
      <Appbar.Action icon="account-circle" onPress={() => navigation.navigate("Settings")} />
    </Appbar.Header>
  );
};
