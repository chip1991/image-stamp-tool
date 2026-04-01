import { useEffect, useState, useCallback } from 'react';

// 通知类型定义
export interface Notification {
  id: string;
  type: 'notification' | 'message' | 'event';
  title: string;
  description?: string;
  datetime: string;
  read: boolean;
  extra?: string;
  status?: 'todo' | 'urgent' | 'completed';
}

class NotificationService {
  private socket: WebSocket | null = null;
  private listeners: ((notifications: Notification[]) => void)[] = [];
  private notifications: Notification[] = [];
  private unreadCount: number = 0;
  private url: string = 'ws://localhost:8080/ws/notifications';

  connect(userId: string) {
    if (this.socket) {
      this.socket.close();
    }

    this.socket = new WebSocket(`${this.url}?userId=${userId}`);

    this.socket.onopen = () => {
      console.log('WebSocket connected');
    };

    this.socket.onmessage = (event) => {
      try {
        const newNotification: Notification = JSON.parse(event.data);
        this.notifications.unshift(newNotification);
        this.calculateUnreadCount();
        this.notifyListeners();
      } catch (error) {
        console.error('Failed to parse notification:', error);
      }
    };

    this.socket.onerror = (error) => {
      console.error('WebSocket error:', error);
    };

    this.socket.onclose = () => {
      console.log('WebSocket disconnected');
      // 尝试重连
      setTimeout(() => this.connect(userId), 5000);
    };
  }

  disconnect() {
    if (this.socket) {
      this.socket.close();
      this.socket = null;
    }
  }

  subscribe(listener: (notifications: Notification[]) => void) {
    this.listeners.push(listener);
    return () => {
      this.listeners = this.listeners.filter(l => l !== listener);
    };
  }

  getNotifications() {
    return this.notifications;
  }

  getUnreadCount() {
    return this.unreadCount;
  }

  markAsRead(id: string) {
    const notification = this.notifications.find(n => n.id === id);
    if (notification) {
      notification.read = true;
      this.calculateUnreadCount();
      this.notifyListeners();
    }
  }

  markAllAsRead() {
    this.notifications.forEach(notification => {
      notification.read = true;
    });
    this.calculateUnreadCount();
    this.notifyListeners();
  }

  private calculateUnreadCount() {
    this.unreadCount = this.notifications.filter(n => !n.read).length;
  }

  private notifyListeners() {
    this.listeners.forEach(listener => listener([...this.notifications]));
  }

  // 模拟通知（用于开发和测试）
  simulateNotification() {
    const mockNotification: Notification = {
      id: Date.now().toString(),
      type: 'notification',
      title: '新的系统通知',
      description: '这是一条模拟的实时通知',
      datetime: new Date().toISOString(),
      read: false
    };
    this.notifications.unshift(mockNotification);
    this.calculateUnreadCount();
    this.notifyListeners();
  }
}

// 导出单例
export const notificationService = new NotificationService();

// 自定义Hook
export const useNotifications = (userId: string) => {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);

  useEffect(() => {
    notificationService.connect(userId);
    setNotifications(notificationService.getNotifications());
    setUnreadCount(notificationService.getUnreadCount());

    const unsubscribe = notificationService.subscribe((updatedNotifications) => {
      setNotifications(updatedNotifications);
      setUnreadCount(updatedNotifications.filter(n => !n.read).length);
    });

    return () => {
      unsubscribe();
      notificationService.disconnect();
    };
  }, [userId]);

  const markAsRead = useCallback((id: string) => {
    notificationService.markAsRead(id);
  }, []);

  const markAllAsRead = useCallback(() => {
    notificationService.markAllAsRead();
  }, []);

  const simulateNotification = useCallback(() => {
    notificationService.simulateNotification();
  }, []);

  return {
    notifications,
    unreadCount,
    markAsRead,
    markAllAsRead,
    simulateNotification
  };
};
