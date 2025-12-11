import { MD3LightTheme as DefaultTheme } from "react-native-paper";
import { colors } from "./colors";
import { typography } from "./typography";

export const theme = {
  ...DefaultTheme,
  colors: {
    ...DefaultTheme.colors,
    primary: colors.primary,
    secondary: colors.secondary,
    background: colors.background,
    surface: colors.surface,
    surfaceVariant: "#EEF2FF",
    text: colors.text,
    onSurfaceVariant: "#64748B",
    error: colors.danger
  },
  fonts: typography,
  // Subtle rounding for a modern, professional look
  roundness: 6
};