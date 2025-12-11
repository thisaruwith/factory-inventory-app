import { Platform } from "react-native";
import * as Notifications from "expo-notifications";

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: false
  })
});

// Local-only notification initialization (no remote push token retrieval).
export const initializeLocalNotificationsAsync = async () => {
  const { status: existingStatus } = await Notifications.getPermissionsAsync();
  let finalStatus = existingStatus;
  if (existingStatus !== "granted") {
    const { status } = await Notifications.requestPermissionsAsync();
    finalStatus = status;
  }
  if (finalStatus !== "granted") {
    throw new Error("Notification permissions not granted");
  }
  if (Platform.OS === "android") {
    await Notifications.setNotificationChannelAsync("expiry-alerts", {
      name: "Expiry alerts",
      importance: Notifications.AndroidImportance.HIGH,
      sound: "default",
      vibrationPattern: [0, 250, 250, 250],
      lockscreenVisibility: Notifications.AndroidNotificationVisibility.PUBLIC
    });
  }
  return finalStatus;
};

export const scheduleExpiryReminder = async ({
  itemName,
  warehouseName,
  expiryDate,
  minutesBefore = 60
}) => {
  const expiryTime = typeof expiryDate === "number" ? expiryDate : new Date(expiryDate).getTime();
  if (!Number.isFinite(expiryTime)) {
    throw new Error("Invalid expiry date for reminder");
  }
  const triggerTime = Math.max(expiryTime - minutesBefore * 60 * 1000, Date.now() + 5000);
  const triggerDate = new Date(triggerTime);

  return Notifications.scheduleNotificationAsync({
    content: {
      title: `Expiry alert • ${itemName}`,
      body: `${itemName} at ${warehouseName || "warehouse"} expires soon`,
      sound: "default",
      data: { itemName, expiryDate }
    },
    trigger: triggerDate
  });
};

export const cancelReminder = async (identifier) => {
  await Notifications.cancelScheduledNotificationAsync(identifier);
};

export const fetchScheduledReminders = () => Notifications.getAllScheduledNotificationsAsync();
