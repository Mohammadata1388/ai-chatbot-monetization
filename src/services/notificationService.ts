import { User, NotificationType, NotificationPriority } from '../types';

export interface NotificationData {
  id: string;
  title: string;
  body: string;
  icon?: string;
  badge?: string;
  image?: string;
  tag?: string;
  data?: any;
  requireInteraction?: boolean;
  silent?: boolean;
  actions?: NotificationAction[];
  timestamp: Date;
  read: boolean;
  priority: NotificationPriority;
  type: NotificationType;
}

export interface NotificationAction {
  action: string;
  title: string;
  icon?: string;
}

export class NotificationService {
  private user: User;
  private isSupported: boolean;
  private permission: NotificationPermission = 'default';
  private registration: ServiceWorkerRegistration | null = null;

  constructor(user: User) {
    this.user = user;
    this.isSupported = 'Notification' in window && 'serviceWorker' in navigator;
    this.init();
  }

  private async init(): Promise<void> {
    if (!this.isSupported) {
      console.warn('Notifications not supported in this browser');
      return;
    }

    try {
      this.registration = await navigator.serviceWorker.register('/sw.js');
      this.permission = await this.requestPermission();
      
      if (this.permission === 'granted') {
        this.setupNotificationListeners();
      }
    } catch (error) {
      console.error('Failed to initialize notification service:', error);
    }
  }

  async requestPermission(): Promise<NotificationPermission> {
    if (!this.isSupported) return 'denied';

    try {
      const permission = await Notification.requestPermission();
      this.permission = permission;
      return permission;
    } catch (error) {
      console.error('Error requesting notification permission:', error);
      return 'denied';
    }
  }

  private setupNotificationListeners(): void {
    if (!this.registration) return;

    // Listen for notification clicks
    navigator.serviceWorker.addEventListener('message', (event) => {
      if (event.data && event.data.type === 'NOTIFICATION_CLICK') {
        this.handleNotificationClick(event.data.notificationId);
      }
    });
  }

  async sendNotification(data: Omit<NotificationData, 'id' | 'timestamp' | 'read'>): Promise<string> {
    if (!this.isSupported || this.permission !== 'granted') {
      console.warn('Cannot send notification - not supported or permission denied');
      return '';
    }

    const notificationId = this.generateId();
    const notificationData: NotificationData = {
      ...data,
      id: notificationId,
      timestamp: new Date(),
      read: false
    };

    // Store notification in local storage
    this.storeNotification(notificationData);

    // Send push notification if user is not active
    if (!this.isUserActive()) {
      await this.sendPushNotification(notificationData);
    }

    // Send in-app notification
    this.sendInAppNotification(notificationData);

    return notificationId;
  }

  private async sendPushNotification(data: NotificationData): Promise<void> {
    if (!this.registration) return;

    try {
      await this.registration.showNotification(data.title, {
        body: data.body,
        icon: data.icon || '/logo192.png',
        badge: data.badge || '/logo192.png',
        image: data.image,
        tag: data.tag,
        data: data.data,
        requireInteraction: data.requireInteraction,
        silent: data.silent,
        actions: data.actions,
        vibrate: [100, 50, 100],
        timestamp: data.timestamp.getTime()
      });
    } catch (error) {
      console.error('Failed to send push notification:', error);
    }
  }

  private sendInAppNotification(data: NotificationData): void {
    // Dispatch custom event for in-app notifications
    const event = new CustomEvent('inAppNotification', {
      detail: data
    });
    window.dispatchEvent(event);
  }

  private isUserActive(): boolean {
    return !document.hidden && document.hasFocus();
  }

  async sendWelcomeNotification(): Promise<void> {
    await this.sendNotification({
      title: 'Welcome to AI Business Partner!',
      body: 'Your intelligent AI assistant is ready to help you grow your business.',
      type: 'welcome',
      priority: 'normal',
      icon: '/logo192.png',
      tag: 'welcome'
    });
  }

  async sendPremiumSuggestionNotification(feature: string): Promise<void> {
    await this.sendNotification({
      title: 'Unlock Premium Features',
      body: `Upgrade to access advanced ${feature} capabilities and boost your productivity.`,
      type: 'premium_suggestion',
      priority: 'high',
      icon: '/logo192.png',
      tag: 'premium',
      actions: [
        {
          action: 'upgrade',
          title: 'Upgrade Now',
          icon: '/logo192.png'
        },
        {
          action: 'dismiss',
          title: 'Maybe Later'
        }
      ]
    });
  }

  async sendMessageNotification(senderName: string, messagePreview: string): Promise<void> {
    await this.sendNotification({
      title: `New message from ${senderName}`,
      body: messagePreview,
      type: 'message',
      priority: 'normal',
      icon: '/logo192.png',
      tag: 'message'
    });
  }

  async sendAnalyticsNotification(metric: string, value: string): Promise<void> {
    await this.sendNotification({
      title: 'Analytics Update',
      body: `${metric}: ${value}`,
      type: 'analytics',
      priority: 'low',
      icon: '/logo192.png',
      tag: 'analytics'
    });
  }

  async sendPaymentNotification(amount: string, status: string): Promise<void> {
    await this.sendNotification({
      title: 'Payment Update',
      body: `Payment of ${amount} ${status}`,
      type: 'payment',
      priority: 'high',
      icon: '/logo192.png',
      tag: 'payment',
      requireInteraction: true
    });
  }

  async sendErrorNotification(error: string): Promise<void> {
    await this.sendNotification({
      title: 'Something went wrong',
      body: error,
      type: 'error',
      priority: 'high',
      icon: '/logo192.png',
      tag: 'error',
      requireInteraction: true
    });
  }

  async sendReminderNotification(reminder: string): Promise<void> {
    await this.sendNotification({
      title: 'Reminder',
      body: reminder,
      type: 'reminder',
      priority: 'normal',
      icon: '/logo192.png',
      tag: 'reminder'
    });
  }

  getNotifications(): NotificationData[] {
    try {
      const stored = localStorage.getItem('ai-chatbot-notifications');
      return stored ? JSON.parse(stored) : [];
    } catch (error) {
      console.error('Error retrieving notifications:', error);
      return [];
    }
  }

  markAsRead(notificationId: string): void {
    const notifications = this.getNotifications();
    const updated = notifications.map(notification =>
      notification.id === notificationId
        ? { ...notification, read: true }
        : notification
    );
    this.storeNotifications(updated);
  }

  markAllAsRead(): void {
    const notifications = this.getNotifications();
    const updated = notifications.map(notification => ({
      ...notification,
      read: true
    }));
    this.storeNotifications(updated);
  }

  deleteNotification(notificationId: string): void {
    const notifications = this.getNotifications();
    const updated = notifications.filter(notification => notification.id !== notificationId);
    this.storeNotifications(updated);
  }

  clearAllNotifications(): void {
    this.storeNotifications([]);
  }

  getUnreadCount(): number {
    const notifications = this.getNotifications();
    return notifications.filter(notification => !notification.read).length;
  }

  private storeNotification(notification: NotificationData): void {
    const notifications = this.getNotifications();
    notifications.unshift(notification);
    
    // Keep only last 100 notifications
    if (notifications.length > 100) {
      notifications.splice(100);
    }
    
    this.storeNotifications(notifications);
  }

  private storeNotifications(notifications: NotificationData[]): void {
    try {
      localStorage.setItem('ai-chatbot-notifications', JSON.stringify(notifications));
    } catch (error) {
      console.error('Error storing notifications:', error);
    }
  }

  private handleNotificationClick(notificationId: string): void {
    // Handle notification click based on type
    const notifications = this.getNotifications();
    const notification = notifications.find(n => n.id === notificationId);
    
    if (notification) {
      this.markAsRead(notificationId);
      
      switch (notification.type) {
        case 'premium_suggestion':
          window.location.href = '/premium';
          break;
        case 'message':
          window.location.href = '/chat';
          break;
        case 'analytics':
          window.location.href = '/analytics';
          break;
        case 'payment':
          window.location.href = '/payments';
          break;
        default:
          // Default behavior
          break;
      }
    }
  }

  private generateId(): string {
    return Math.random().toString(36).substr(2, 9);
  }

  // Subscribe to push notifications
  async subscribeToPushNotifications(): Promise<PushSubscription | null> {
    if (!this.registration) return null;

    try {
      const subscription = await this.registration.pushManager.subscribe({
        userVisibleOnly: true,
        applicationServerKey: this.urlBase64ToUint8Array(process.env.REACT_APP_VAPID_PUBLIC_KEY || '')
      });

      // Send subscription to server
      await this.sendSubscriptionToServer(subscription);
      
      return subscription;
    } catch (error) {
      console.error('Failed to subscribe to push notifications:', error);
      return null;
    }
  }

  private async sendSubscriptionToServer(subscription: PushSubscription): Promise<void> {
    try {
      await fetch('/api/push/subscribe', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          subscription: subscription.toJSON(),
          userId: this.user.id
        })
      });
    } catch (error) {
      console.error('Failed to send subscription to server:', error);
    }
  }

  private urlBase64ToUint8Array(base64String: string): Uint8Array {
    const padding = '='.repeat((4 - base64String.length % 4) % 4);
    const base64 = (base64String + padding)
      .replace(/-/g, '+')
      .replace(/_/g, '/');

    const rawData = window.atob(base64);
    const outputArray = new Uint8Array(rawData.length);

    for (let i = 0; i < rawData.length; ++i) {
      outputArray[i] = rawData.charCodeAt(i);
    }
    return outputArray;
  }
} 