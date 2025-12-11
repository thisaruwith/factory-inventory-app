import React, { useState } from "react";
import { KeyboardAvoidingView, Platform, StyleSheet, View } from "react-native";
import { Button, HelperText, Text, TextInput, useTheme } from "react-native-paper";
import { ScreenContainer } from "../components/ScreenContainer";
import { useSupabase } from "../context/SupabaseProvider";

const LoginScreen = () => {
  const theme = useTheme();
  const { client } = useSupabase();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const handleLogin = async () => {
    setLoading(true);
    setError(null);
    try {
      const { error: authError } = await client.auth.signInWithPassword({ email, password });
      if (authError) {
        setError(authError.message);
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const disabled = !email || !password || loading;

  return (
    <ScreenContainer withPadding={false}>
      <KeyboardAvoidingView
        behavior={Platform.select({ ios: "padding", android: undefined })}
        style={styles.flex}
        contentContainerStyle={styles.flex}
      >
        <View style={styles.hero}>
          <Text variant="headlineMedium" style={styles.title}>
            Factory Inventory
          </Text>
          <Text
            variant="bodyLarge"
            style={[styles.subtitle, { color: theme.colors.onSurfaceVariant }]}
          >
            Sign in to access warehouse dashboards, scanners, and live sync.
          </Text>
        </View>
        <View style={styles.formCard}>
          <TextInput
            label="Work email"
            mode="outlined"
            value={email}
            onChangeText={setEmail}
            keyboardType="email-address"
            autoCapitalize="none"
            style={styles.input}
          />
          <TextInput
            label="Password"
            mode="outlined"
            secureTextEntry
            value={password}
            onChangeText={setPassword}
            style={styles.input}
          />
          {error ? <HelperText type="error">{error}</HelperText> : null}
          <Button mode="contained" onPress={handleLogin} loading={loading} disabled={disabled}>
            Sign in
          </Button>
        </View>
      </KeyboardAvoidingView>
    </ScreenContainer>
  );
};

const styles = StyleSheet.create({
  flex: { flex: 1, justifyContent: "center", padding: 24 },
  hero: { marginBottom: 32 },
  title: { marginBottom: 8 },
  subtitle: {},
  formCard: { gap: 16 },
  input: { backgroundColor: "transparent" }
});

export default LoginScreen;
