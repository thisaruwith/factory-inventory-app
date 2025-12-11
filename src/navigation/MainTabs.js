import React from "react";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { useTheme } from "react-native-paper";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import DashboardScreen from "../screens/DashboardScreen";
import ItemsScreen from "../screens/ItemsScreen";
import WarehousesScreen from "../screens/WarehousesScreen";
import AlertsScreen from "../screens/AlertsScreen";
import SettingsScreen from "../screens/SettingsScreen";

const Tab = createBottomTabNavigator();

const tabBarIcon = (name) => ({ color, size }) => (
  <MaterialCommunityIcons name={name} color={color} size={size} />
);

export const MainTabs = () => {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: theme.colors.primary,
        tabBarInactiveTintColor: theme.colors.onSurfaceVariant,
        tabBarStyle: {
          borderTopWidth: 0,
          elevation: 0,
          // Ensure the tab bar sits above the gesture/navigation area
          height: 52 + (insets.bottom || 0),
          paddingBottom: insets.bottom || 0,
          paddingTop: 6
        },
        tabBarLabelStyle: {
          fontFamily: "Poppins_500Medium",
          fontSize: 12
        }
      }}
    >
      <Tab.Screen
        name="Dashboard"
        component={DashboardScreen}
        options={{ tabBarIcon: tabBarIcon("view-dashboard-outline") }}
      />
      <Tab.Screen
        name="Items"
        component={ItemsScreen}
        options={{ tabBarIcon: tabBarIcon("cube-outline") }}
      />
      <Tab.Screen
        name="Warehouses"
        component={WarehousesScreen}
        options={{ tabBarIcon: tabBarIcon("home-modern") }}
      />
      <Tab.Screen
        name="Alerts"
        component={AlertsScreen}
        options={{ tabBarIcon: tabBarIcon("bell-alert-outline") }}
      />
      <Tab.Screen
        name="Settings"
        component={SettingsScreen}
        options={{ tabBarIcon: tabBarIcon("cog-outline") }}
      />
    </Tab.Navigator>
  );
};

export default MainTabs;
