import { useCallback, useEffect, useState } from "react";
import * as Notifications from "expo-notifications";
import {
  cancelReminder,
  fetchScheduledReminders,
  initializeLocalNotificationsAsync,
  scheduleExpiryReminder
} from "../services/notificationsService";

export const useNotifications = () => {
  const [pushToken, setPushToken] = useState(null);
  const [scheduled, setScheduled] = useState([]);
  const [registering, setRegistering] = useState(false);
  const [permissionStatus, setPermissionStatus] = useState("undetermined");
  const [error, setError] = useState(null);

  const refreshScheduled = useCallback(async () => {
    const reminders = await fetchScheduledReminders();
    setScheduled(reminders);
  }, []);

  const registerAsync = useCallback(async () => {
    setRegistering(true);
    setError(null);
    try {
      const status = await initializeLocalNotificationsAsync();
      setPermissionStatus(status);
      setPushToken(null); // local-only mode
    } catch (err) {
      setError(err.message);
    } finally {
      setRegistering(false);
    }
  }, []);

  const scheduleReminder = useCallback(
    async (payload) => {
      const id = await scheduleExpiryReminder(payload);
      await refreshScheduled();
      return id;
    },
    [refreshScheduled]
  );

  const cancelScheduledReminder = useCallback(
    async (identifier) => {
      await cancelReminder(identifier);
      await refreshScheduled();
    },
    [refreshScheduled]
  );

  useEffect(() => {
    registerAsync();
    refreshScheduled();
    const subscription = Notifications.addNotificationResponseReceivedListener(() => {
      refreshScheduled();
    });
    return () => subscription.remove();
  }, [registerAsync, refreshScheduled]);

  return {
    pushToken,
    scheduled,
    registering,
    permissionStatus,
    error,
    registerAsync,
    scheduleReminder,
    cancelScheduledReminder,
    refreshScheduled
  };
};
