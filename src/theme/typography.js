import { configureFonts } from "react-native-paper";

const fontConfig = {
  displayLarge: {
    fontFamily: "Poppins_600SemiBold",
    lineHeight: 44,
    fontSize: 36
  },
  headlineMedium: {
    fontFamily: "Poppins_600SemiBold",
    lineHeight: 32,
    fontSize: 26
  },
  titleLarge: {
    fontFamily: "Poppins_600SemiBold",
    lineHeight: 28,
    fontSize: 22
  },
  titleMedium: {
    fontFamily: "Poppins_500Medium",
    lineHeight: 24,
    fontSize: 18
  },
  bodyLarge: {
    fontFamily: "Poppins_400Regular",
    lineHeight: 24,
    fontSize: 16
  },
  bodyMedium: {
    fontFamily: "Poppins_400Regular",
    lineHeight: 22,
    fontSize: 14
  },
  labelLarge: {
    fontFamily: "Poppins_500Medium",
    lineHeight: 20,
    fontSize: 14
  }
};

export const typography = configureFonts({ config: fontConfig });
