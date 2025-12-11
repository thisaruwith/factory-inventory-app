import React, { useState } from "react";
import { StyleSheet, View } from "react-native";
import { Button, List, Switch, Text, Dialog, Portal } from "react-native-paper";
import { runAsync } from "../storage/database";
import { ScreenContainer } from "../components/ScreenContainer";
import { useSupabase } from "../context/SupabaseProvider";
import { AppHeader } from "../components/AppHeader";

const SettingsScreen = () => {
  const { client, session } = useSupabase();
  const [signingOut, setSigningOut] = useState(false);
  const [clearing, setClearing] = useState(false);
  const [clearDialog, setClearDialog] = useState(false);
  const [clearResult, setClearResult] = useState(null);
  const handleClearCache = async () => {
    setClearing(true);
    setClearResult(null);
    try {
      await runAsync("DELETE FROM items");
      setClearResult("Cache cleared.");
    } catch (err) {
      setClearResult("Error clearing cache.");
    } finally {
      setClearing(false);
    }
  };

  const handleLogout = async () => {
    setSigningOut(true);
    await client.auth.signOut();
    setSigningOut(false);
  };

  return (
    <ScreenContainer header={<AppHeader />}>
      <Text variant="titleLarge" style={styles.title}>
        Settings
      </Text>
      {/* <List.Item title="Dark mode" right={() => <Switch value={false} />} /> */}
      {/* <List.Item title="Auto-sync" right={() => <Switch value />} /> */}
      <List.Section title="Account">
        <List.Item
          title={session?.user?.email || "Profile"}
          description={session ? `Role: Supervisor` : "Not signed in"}
          left={props => <List.Icon {...props} icon="account-circle" />}
        />
        {/* <List.Item title="Change PIN" /> */}
        <List.Item
          title="User ID"
          description={session?.user?.id || "-"}
          left={props => <List.Icon {...props} icon="identifier" />}
        />
      </List.Section>
      <List.Section title="App Info">
        <List.Item title="Version" description="1.0.0" left={props => <List.Icon {...props} icon="information" />} />
        <List.Item title="Auto-sync" right={() => <Switch value />} left={props => <List.Icon {...props} icon="sync" />} />
      </List.Section>
      <Button
        mode="outlined"
        style={styles.button}
        onPress={() => setClearDialog(true)}
        loading={clearing}
        disabled={clearing}
      >
        Clear local cache
      </Button>
      <Button mode="contained" style={styles.button} loading={signingOut} disabled={!session}
        onPress={handleLogout}
      >
        Logout
      </Button>
      <Portal>
        <Dialog visible={clearDialog} onDismiss={() => setClearDialog(false)}>
          <Dialog.Title>Clear local cache?</Dialog.Title>
          <Dialog.Content>
            <Text>This will delete all locally cached items. Cloud data is unaffected.</Text>
            {clearResult && <Text style={{ marginTop: 8 }}>{clearResult}</Text>}
          </Dialog.Content>
          <Dialog.Actions>
            <Button onPress={() => setClearDialog(false)} disabled={clearing}>Cancel</Button>
            <Button onPress={handleClearCache} loading={clearing} disabled={clearing}>
              Confirm
            </Button>
          </Dialog.Actions>
        </Dialog>
      </Portal>
    </ScreenContainer>
  );
};

const styles = StyleSheet.create({
  title: { marginBottom: 12 },
  button: { marginTop: 24 }
});

export default SettingsScreen;
