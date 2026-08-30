import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable, of } from 'rxjs';
import { delay, map } from 'rxjs/operators';
import { Notification, NotificationType, NotificationPriority } from '../models/interfaces';

@Injectable({
  providedIn: 'root',
})
export class NotificationService {
  private readonly NOTIF_KEY = 'skybook_notifications';
  private notificationsSubject = new BehaviorSubject<Notification[]>([]);
  public notifications$: Observable<Notification[]> = this.notificationsSubject.asObservable();
  public unreadCount$: Observable<number> = this.notifications$.pipe(
    map(notifs => notifs.filter(n => !n.isRead).length)
  );

  constructor() {
    this.initMockNotifications();
  }

  private initMockNotifications() {
    const saved = localStorage.getItem(this.NOTIF_KEY);
    if (saved) {
      this.notificationsSubject.next(JSON.parse(saved));
    } else {
      const defaultNotifs: Notification[] = [
        {
          id: 'NT-001',
          title: 'Welcome to SkyBook!',
          message: 'Thank you for choosing SkyBook. Your journey starts here! Explore flights, plan your details, and travel stress-free.',
          date: new Date(Date.now() - 3600000 * 2).toISOString(), // 2 hours ago
          type: 'REMINDER',
          priority: 'LOW',
          isRead: false
        },
        {
          id: 'NT-002',
          title: 'Flight Booking Completed',
          message: 'Your past flight UK-953 from Mumbai to Bengaluru was successfully completed.',
          date: new Date(Date.now() - 86400000 * 10).toISOString(), // 10 days ago
          type: 'CONFIRMED',
          priority: 'LOW',
          isRead: true
        },
        // Seed remaining notifications to hit 15
        {
          id: 'NT-003',
          title: 'New Airline Registration',
          message: 'Air India has submitted a request for verification.',
          date: new Date(Date.now() - 3600000 * 24).toISOString(), // 1 day ago
          type: 'CONFIRMED',
          airline: 'Air India',
          priority: 'MEDIUM',
          isRead: false
        },
        {
          id: 'NT-004',
          title: 'New Flight Submitted',
          message: 'Air India has submitted flight AI-901 for approval.',
          date: new Date(Date.now() - 3600000 * 20).toISOString(),
          type: 'CONFIRMED',
          airline: 'Air India',
          priority: 'MEDIUM',
          isRead: false
        },
        {
          id: 'NT-005',
          title: 'Schedule Change Request',
          message: 'Vistara requested a schedule change for flight UK-789.',
          date: new Date(Date.now() - 3600000 * 18).toISOString(),
          type: 'REMINDER',
          airline: 'Vistara',
          priority: 'HIGH',
          isRead: false
        },
        {
          id: 'NT-006',
          title: 'Document Update',
          message: 'SpiceJet uploaded updated compliance documents.',
          date: new Date(Date.now() - 3600000 * 15).toISOString(),
          type: 'REMINDER',
          airline: 'SpiceJet',
          priority: 'LOW',
          isRead: true
        },
        {
          id: 'NT-007',
          title: 'Operational Alert',
          message: 'Flight 6E-551 has been reported as delayed.',
          date: new Date(Date.now() - 3600000 * 12).toISOString(),
          type: 'REMINDER',
          airline: 'IndiGo',
          priority: 'HIGH',
          isRead: false
        },
        {
          id: 'NT-008',
          title: 'New Airline Registration',
          message: 'Akasa Air has submitted a request for verification.',
          date: new Date(Date.now() - 3600000 * 10).toISOString(),
          type: 'CONFIRMED',
          airline: 'Akasa Air',
          priority: 'MEDIUM',
          isRead: false
        },
        {
          id: 'NT-009',
          title: 'New Flight Submitted',
          message: 'IndiGo has submitted flight 6E-502 for approval.',
          date: new Date(Date.now() - 3600000 * 8).toISOString(),
          type: 'CONFIRMED',
          airline: 'IndiGo',
          priority: 'MEDIUM',
          isRead: false
        },
        {
          id: 'NT-010',
          title: 'New Flight Submitted',
          message: 'Vistara has submitted flight UK-882 for approval.',
          date: new Date(Date.now() - 3600000 * 6).toISOString(),
          type: 'CONFIRMED',
          airline: 'Vistara',
          priority: 'MEDIUM',
          isRead: false
        },
        {
          id: 'NT-011',
          title: 'New Flight Submitted',
          message: 'Akasa Air has submitted flight QP-301 for approval.',
          date: new Date(Date.now() - 3600000 * 4).toISOString(),
          type: 'CONFIRMED',
          airline: 'Akasa Air',
          priority: 'MEDIUM',
          isRead: false
        },
        {
          id: 'NT-012',
          title: 'New Airline Registration',
          message: 'IndiaOne Air has submitted a request for verification.',
          date: new Date(Date.now() - 3600000 * 2).toISOString(),
          type: 'CONFIRMED',
          airline: 'IndiaOne Air',
          priority: 'MEDIUM',
          isRead: false
        },
        {
          id: 'NT-013',
          title: 'Payment Dispute Alert',
          message: 'Transaction TXN1005 reported as failed.',
          date: new Date(Date.now() - 3600000 * 1).toISOString(),
          type: 'PAYMENT',
          priority: 'CRITICAL',
          isRead: false
        },
        {
          id: 'NT-014',
          title: 'Operational Alert',
          message: 'Star Air has been suspended due to operating license expiration.',
          date: new Date(Date.now() - 1800000).toISOString(), // 30 mins ago
          type: 'CANCELLED',
          airline: 'Star Air',
          priority: 'CRITICAL',
          isRead: false
        },
        {
          id: 'NT-015',
          title: 'Operational Alert',
          message: 'Zoom Air has been suspended due to Repeated schedule violations.',
          date: new Date(Date.now() - 900000).toISOString(), // 15 mins ago
          type: 'CANCELLED',
          airline: 'Zoom Air',
          priority: 'CRITICAL',
          isRead: false
        }
      ];
      localStorage.setItem(this.NOTIF_KEY, JSON.stringify(defaultNotifs));
      this.notificationsSubject.next(defaultNotifs);
    }
  }

  public getNotifications(): Observable<Notification[]> {
    return of(this.notificationsSubject.value).pipe(delay(300));
  }

  public addNotification(
    title: string,
    message: string,
    type: NotificationType,
    airline?: string,
    priority: NotificationPriority = 'LOW'
  ): void {
    const current = this.notificationsSubject.value;
    const newNotif: Notification = {
      id: 'NT-' + Math.random().toString(36).substring(2, 6).toUpperCase(),
      title,
      message,
      date: new Date().toISOString(),
      type,
      isRead: false,
      airline,
      priority
    };
    const updated = [newNotif, ...current]; // Place new at the top
    localStorage.setItem(this.NOTIF_KEY, JSON.stringify(updated));
    this.notificationsSubject.next(updated);
  }

  public markAsRead(id: string): Observable<boolean> {
    const current = this.notificationsSubject.value;
    const updated = current.map(n => n.id === id ? { ...n, isRead: true } : n);
    localStorage.setItem(this.NOTIF_KEY, JSON.stringify(updated));
    this.notificationsSubject.next(updated);
    return of(true);
  }

  public markAllAsRead(): Observable<boolean> {
    const current = this.notificationsSubject.value;
    const updated = current.map(n => ({ ...n, isRead: true }));
    localStorage.setItem(this.NOTIF_KEY, JSON.stringify(updated));
    this.notificationsSubject.next(updated);
    return of(true);
  }

  public deleteNotification(id: string): Observable<boolean> {
    const current = this.notificationsSubject.value;
    const updated = current.filter(n => n.id !== id);
    localStorage.setItem(this.NOTIF_KEY, JSON.stringify(updated));
    this.notificationsSubject.next(updated);
    return of(true);
  }

  public clearAll(): Observable<boolean> {
    localStorage.setItem(this.NOTIF_KEY, JSON.stringify([]));
    this.notificationsSubject.next([]);
    return of(true);
  }
}
