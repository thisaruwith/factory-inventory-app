import React from "react";
import { NavigationContainer, DefaultTheme } from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { useTheme } from "react-native-paper";
import MainTabs from "./MainTabs";
import ItemDetailScreen from "../screens/ItemDetailScreen";
import WarehouseDetailScreen from "../screens/WarehouseDetailScreen";
import WarehouseMapScreen from "../screens/WarehouseMapScreen";
import WarehouseFormScreen from "../screens/WarehouseFormScreen";
import CameraCaptureScreen from "../screens/CameraCaptureScreen";
import BarcodeScannerScreen from "../screens/BarcodeScannerScreen";
import LoginScreen from "../screens/LoginScreen";
import { useSupabase } from "../context/SupabaseProvider";

const Stack = createNativeStackNavigator();

export const AppNavigator = () => {
  const paperTheme = useTheme();
  const { session, initializing } = useSupabase();
  const navTheme = {
    ...DefaultTheme,
    colors: {
      ...DefaultTheme.colors,
      background: paperTheme.colors.background,
      card: paperTheme.colors.surface,
      text: paperTheme.colors.text,
      primary: paperTheme.colors.primary,
      border: "transparent"
    }
  };

  if (initializing) {
    return null;
  }

  return (
    <NavigationContainer theme={navTheme}>
      <Stack.Navigator screenOptions={{ headerShown: false }}>
        {session ? (
          <>
            <Stack.Screen name="Root" component={MainTabs} />
            <Stack.Screen
              name="ItemDetail"
              component={ItemDetailScreen}
              options={{ headerShown: true, title: "Item detail" }}
            />
            <Stack.Screen
              name="WarehouseDetail"
              component={WarehouseDetailScreen}
              options={{ headerShown: true, title: "Warehouse" }}
            />
            <Stack.Screen
              name="WarehouseMap"
              component={WarehouseMapScreen}
              options={{ headerShown: true, title: "Warehouse map", headerTransparent: true, headerTintColor: "#fff" }}
            />
            <Stack.Screen
              name="WarehouseForm"
              component={WarehouseFormScreen}
              options={({ route }) => ({
                headerShown: true,
                title: route.params?.warehouseId ? "Edit warehouse" : "Add warehouse"
              })}
            />
            <Stack.Screen
              name="CameraCapture"
              component={CameraCaptureScreen}
              options={{ headerShown: false }}
            />
            <Stack.Screen
              name="BarcodeScanner"
              component={BarcodeScannerScreen}
              options={{ headerShown: false }}
            />
          </>
        ) : (
          <Stack.Screen name="Login" component={LoginScreen} />
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
};

export default AppNavigator;
