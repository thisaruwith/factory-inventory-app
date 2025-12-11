import "dotenv/config";

export default ({ config }) => ({
  ...config,
  name: "Factory Inventory",
  slug: "factory-inventory-app",
  scheme: "factoryinventory",
  version: "1.0.0",
  orientation: "portrait",
  icon: "./assets/icon.png",
  userInterfaceStyle: "light",
  splash: {
    image: "./assets/splash-icon.png",
    resizeMode: "contain",
    backgroundColor: "#0F172A"
  },
  ios: {
    supportsTablet: true,
    infoPlist: {
      NSLocationWhenInUseUsageDescription: "We use your location to show nearby warehouses on the operational map."
    }
  },
  android: {
    adaptiveIcon: {
      foregroundImage: "./assets/adaptive-icon.png",
      backgroundColor: "#0F172A"
    },
    package: "com.factory.inventory",
    permissions: ["ACCESS_FINE_LOCATION"],
    edgeToEdge: true
  },
  web: {
    bundler: "metro",
    output: "static",
    favicon: "./assets/favicon.png"
  },
  plugins: [
    "expo-sqlite",
    [
      "expo-notifications",
      {
        icon: "./assets/icon.png",
        color: "#0F62FE"
      }
    ]
  ],
  notification: {
    icon: "./assets/icon.png",
    color: "#0F62FE"
  },
  extra: {
    eas: {
      // Prefer environment-provided EAS Project ID; omit if not set.
      projectId: process.env.EXPO_PUBLIC_EAS_PROJECT_ID
    },
    supabaseUrl: process.env.EXPO_PUBLIC_SUPABASE_URL,
    supabaseAnonKey: process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY
  }
});
