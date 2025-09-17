import * as Notifications from 'expo-notifications';
import * as Device from 'expo-device';
import { Platform } from 'react-native';

// Configure notification handling
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});

export class NotificationService {
  static async registerForPushNotifications(): Promise<string | null> {
    let token = null;

    if (Device.isDevice) {
      const { status: existingStatus } = await Notifications.getPermissionsAsync();
      let finalStatus = existingStatus;
      
      if (existingStatus !== 'granted') {
        const { status } = await Notifications.requestPermissionsAsync();
        finalStatus = status;
      }
      
      if (finalStatus !== 'granted') {
        console.warn('Failed to get push token for push notification!');
        return null;
      }
      
      try {
        token = (await Notifications.getExpoPushTokenAsync()).data;
        console.log('Push token:', token);
      } catch (error) {
        console.error('Failed to get push token:', error);
      }
    } else {
      console.warn('Must use physical device for Push Notifications');
    }

    // Configure Android notification channel
    if (Platform.OS === 'android') {
      Notifications.setNotificationChannelAsync('default', {
        name: 'default',
        importance: Notifications.AndroidImportance.MAX,
        vibrationPattern: [0, 250, 250, 250],
        lightColor: '#667eea',
      });
    }

    return token;
  }

  static async scheduleLocalNotification(
    title: string,
    body: string,
    data?: any
  ): Promise<string> {
    return await Notifications.scheduleNotificationAsync({
      content: {
        title,
        body,
        data,
        sound: 'default',
      },
      trigger: { seconds: 1 },
    });
  }

  static async cancelNotification(notificationId: string): Promise<void> {
    await Notifications.cancelScheduledNotificationAsync(notificationId);
  }

  static async cancelAllNotifications(): Promise<void> {
    await Notifications.cancelAllScheduledNotificationsAsync();
  }

  static addNotificationReceivedListener(
    listener: (notification: Notifications.Notification) => void
  ): Notifications.Subscription {
    return Notifications.addNotificationReceivedListener(listener);
  }

  static addNotificationResponseReceivedListener(
    listener: (response: Notifications.NotificationResponse) => void
  ): Notifications.Subscription {
    return Notifications.addNotificationResponseReceivedListener(listener);
  }

  static removeNotificationSubscription(
    subscription: Notifications.Subscription
  ): void {
    Notifications.removeNotificationSubscription(subscription);
  }

  // Status-specific notification methods
  static async notifyReportStatusChange(
    reportId: string,
    status: string,
    title: string
  ): Promise<void> {
    const statusMessages = {
      acknowledged: 'Your report has been acknowledged by the authorities.',
      in_progress: 'Work on your report has begun.',
      resolved: 'Your report has been marked as resolved.',
      rejected: 'Your report has been rejected. Please check the details.',
    };

    const body = statusMessages[status as keyof typeof statusMessages] || 
                 'Your report status has been updated.';

    await this.scheduleLocalNotification(
      title,
      body,
      {
        type: 'report_status',
        reportId,
        status,
      }
    );
  }
}

export default NotificationService;
