import "react-native-gesture-handler";
import React, { useCallback, useEffect } from "react";
import { Platform } from "react-native";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { Provider as PaperProvider } from "react-native-paper";
import { StatusBar } from "expo-status-bar";
import * as SplashScreen from "expo-splash-screen";
import {
  useFonts,
  Poppins_400Regular,
  Poppins_500Medium,
  Poppins_600SemiBold
} from "@expo-google-fonts/poppins";
import { theme } from "./src/theme";
import AppNavigator from "./src/navigation/AppNavigator";
import { SupabaseProvider } from "./src/context/SupabaseProvider";
import { SyncProvider } from "./src/context/SyncProvider";
import { NotificationsProvider } from "./src/context/NotificationsProvider";

SplashScreen.preventAutoHideAsync();

export default function App() {
  const [fontsLoaded, fontError] = useFonts({
    Poppins_400Regular,
    Poppins_500Medium,
    Poppins_600SemiBold
  });

  useEffect(() => {
    if (fontsLoaded || fontError) {
      SplashScreen.hideAsync();
    }
  }, [fontsLoaded, fontError]);

  const onLayoutRootView = useCallback(() => {
    if (fontsLoaded) {
      SplashScreen.hideAsync();
    }
  }, [fontsLoaded]);

  if (!fontsLoaded && !fontError) {
    return null;
  }

  return (
    <SafeAreaProvider onLayout={onLayoutRootView}>
      <PaperProvider theme={theme}>
        <SupabaseProvider>
          <NotificationsProvider>
            <SyncProvider>
              <AppNavigator />
            </SyncProvider>
          </NotificationsProvider>
        </SupabaseProvider>
        <StatusBar style="light" backgroundColor="transparent" translucent />
      </PaperProvider>
    </SafeAreaProvider>
  );
}