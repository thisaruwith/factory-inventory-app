import React from "react";
import { ScrollView, StyleSheet, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useTheme } from "react-native-paper";

export const ScreenContainer = ({ children, header, footer, withPadding = true, edges = [] }) => {
  const theme = useTheme();
  return (
    <SafeAreaView edges={edges} style={[styles.root, { backgroundColor: theme.colors.background, flex: 1, padding: 0, margin: 0 }]}> 
      {header}
      <View style={{ height: 15 }} />
      <ScrollView
        contentContainerStyle={[
          styles.content,
          withPadding && styles.padding,
          { backgroundColor: theme.colors.background, padding: 0, margin: 0 }
        ]}
        showsVerticalScrollIndicator={false}
      >
        {children}
      </ScrollView>
      {footer}
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  root: {
    flex: 1,
    paddingTop: 0,
    paddingBottom: 0,
    marginTop: 0,
    marginBottom: 0,
    width: '100%',
    minWidth: 0,
    maxWidth: '100%',
    paddingLeft: 12,
    paddingRight: 12
  },
  content: {
    flexGrow: 1,
    paddingTop: 0,
    paddingBottom: 0,
    width: '100%',
    minWidth: 0,
    maxWidth: '100%'
  },
  padding: {
    paddingHorizontal: 0,
    paddingBottom: 0,
    paddingTop: 0,
    width: '100%',
    minWidth: 0,
    maxWidth: '100%'
  }
});
