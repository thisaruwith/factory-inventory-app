import React, { useMemo, useState } from "react";
import { StyleSheet, View } from "react-native";
import {
  Button,
  Chip,
  Divider,
  List,
  Snackbar,
  Switch,
  Text,
  TextInput,
  useTheme
} from "react-native-paper";
import { ScreenContainer } from "../components/ScreenContainer";
import { AppSurfaceCard } from "../components/AppSurfaceCard";
import { useNotificationsContext } from "../context/NotificationsProvider";
import { AppHeader } from "../components/AppHeader";

const formatReminderLabel = (triggerDate) => {
  if (!triggerDate) {
    return { relative: "Pending", absolute: null };
  }
  const diffMs = triggerDate.getTime() - Date.now();
  if (diffMs <= 0) {
    return { relative: "Due now", absolute: triggerDate.toLocaleString() };
  }
  const seconds = Math.round(diffMs / 1000);
  if (seconds < 60) {
    return { relative: `In ${seconds}s`, absolute: triggerDate.toLocaleTimeString() };
  }
  const minutes = Math.round(diffMs / 60000);
  if (minutes < 60) {
    return { relative: `In ${minutes}m`, absolute: triggerDate.toLocaleTimeString() };
  }
  const hours = Math.round(diffMs / 3600000);
  return { relative: `In ${hours}h`, absolute: triggerDate.toLocaleString() };
};

const AlertsScreen = () => {
  const theme = useTheme();
  const {
    scheduled,
    scheduleReminder,
    cancelScheduledReminder,
    permissionStatus,
    registering,
    error
  } = useNotificationsContext();
  const [autoNotify, setAutoNotify] = useState(true);
  const [snackbar, setSnackbar] = useState(null);
  const [demoDelay, setDemoDelay] = useState({ days: 0, hours: 0, minutes: 0, seconds: 10 });

  const upcomingReminders = useMemo(() => {
    return scheduled.map((request) => {
      const triggerValue = request.trigger?.value ?? request.trigger?.date ?? request.trigger;
      const triggerDate = triggerValue ? new Date(triggerValue) : null;
      const { relative, absolute } = formatReminderLabel(triggerDate);
      return {
        id: request.identifier,
        title: request.content?.title ?? "Scheduled reminder",
        body: request.content?.body ?? "",
        when: relative,
        absolute,
        identifier: request.identifier
      };
    });
  }, [scheduled]);

  const totalDelayMs = useMemo(() => {
    const { days, hours, minutes, seconds } = demoDelay;
    const safe = (value) => Math.max(0, Number(value) || 0);
    return (
      safe(days) * 24 * 60 * 60 * 1000 +
      safe(hours) * 60 * 60 * 1000 +
      safe(minutes) * 60 * 1000 +
      safe(seconds) * 1000
    );
  }, [demoDelay]);

  const handleDelayChange = (field) => (value) => {
    setDemoDelay((prev) => ({ ...prev, [field]: value.replace(/[^0-9]/g, "") }));
  };

  const handleScheduleDemo = async () => {
    try {
      if (totalDelayMs < 1000) {
        setSnackbar("Pick a delay of at least 1 second");
        return;
      }
      await scheduleReminder({
        itemName: "Demo coolant valve",
        warehouseName: "Warehouse A",
        expiryDate: new Date(Date.now() + totalDelayMs).toISOString(),
        minutesBefore: 0
      });
      setSnackbar("Demo reminder scheduled");
    } catch (err) {
      setSnackbar(err.message);
    }
  };

  return (
    <ScreenContainer header={<AppHeader />}>
      <AppSurfaceCard>
        <Text variant="titleMedium" style={styles.sectionTitle}>
          Upcoming expiry items
        </Text>
        <View style={styles.row}>
          <Text variant="bodyMedium">Auto-notify supervisors</Text>
          <Switch value={autoNotify} onValueChange={setAutoNotify} />
        </View>
        <View style={styles.chipRow}>
          <Chip icon="clock-alert" style={styles.chip}>
            7 days
          </Chip>
          <Chip icon="calendar" style={styles.chip}>
            14 days
          </Chip>
        </View>
        <Divider style={styles.divider} />
        <Text variant="bodyMedium" style={{ color: theme.colors.onSurfaceVariant }}>
          Notification status: {permissionStatus}
        </Text>
        <Text variant="bodySmall" style={{ color: theme.colors.onSurfaceVariant, marginTop: 12 }}>
          Demo reminder delay
        </Text>
        <View style={styles.delayRow}>
          <TextInput
            label="Days"
            mode="outlined"
            dense
            keyboardType="number-pad"
            value={String(demoDelay.days)}
            onChangeText={handleDelayChange("days")}
            style={styles.delayInput}
          />
          <TextInput
            label="Hours"
            mode="outlined"
            dense
            keyboardType="number-pad"
            value={String(demoDelay.hours)}
            onChangeText={handleDelayChange("hours")}
            style={styles.delayInput}
          />
          <TextInput
            label="Minutes"
            mode="outlined"
            dense
            keyboardType="number-pad"
            value={String(demoDelay.minutes)}
            onChangeText={handleDelayChange("minutes")}
            style={styles.delayInput}
          />
          <TextInput
            label="Seconds"
            mode="outlined"
            dense
            keyboardType="number-pad"
            value={String(demoDelay.seconds)}
            onChangeText={handleDelayChange("seconds")}
            style={styles.delayInput}
          />
        </View>
        <Text variant="bodySmall" style={{ color: theme.colors.primary }}>
          Total delay: {Math.round(totalDelayMs / 1000)}s
        </Text>
        {error ? (
          <Text variant="bodySmall" style={styles.error}>
            {error}
          </Text>
        ) : null}
        <Button
          mode="contained"
          icon="bell-ring"
          onPress={handleScheduleDemo}
          loading={registering}
          style={styles.scheduleButton}
        >
          Schedule demo reminder
        </Button>
      </AppSurfaceCard>
      <AppSurfaceCard>
        <Text variant="titleMedium" style={styles.sectionTitle}>
          Scheduled reminders
        </Text>
        {upcomingReminders.length === 0 ? (
          <Text variant="bodyMedium" style={{ color: theme.colors.onSurfaceVariant }}>
            No reminders queued. Schedule one above to preview notifications.
          </Text>
        ) : (
          upcomingReminders.map((reminder) => (
            <List.Item
              key={reminder.id}
              title={reminder.title}
              description={
                reminder.absolute ? `${reminder.when} • ${reminder.absolute}` : reminder.when
              }
              right={() => (
                <Button
                  mode="text"
                  onPress={() => cancelScheduledReminder(reminder.identifier)}
                  textColor="#ef4444"
                >
                  Cancel
                </Button>
              )}
            />
          ))
        )}
      </AppSurfaceCard>
      <Snackbar visible={Boolean(snackbar)} onDismiss={() => setSnackbar(null)} duration={3000}>
        {snackbar}
      </Snackbar>
    </ScreenContainer>
  );
};

const styles = StyleSheet.create({
  sectionTitle: { marginBottom: 12 },
  row: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  chipRow: { flexDirection: "row", gap: 12, marginTop: 12 },
  chip: { borderRadius: 12 },
  divider: { marginVertical: 16 },
  permission: { color: "#475569" },
  error: { color: "#ef4444", marginTop: 4 },
  scheduleButton: { marginTop: 16 },
  muted: { color: "#94A3B8" },
  delayRow: { flexDirection: "row", gap: 8, marginTop: 12 },
  delayInput: { flex: 1 }
});

export default AlertsScreen;
