import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { NotificationService } from '../../core/services/notification.service';
import { Notification } from '../../core/models/interfaces';
import { EmptyStateComponent } from '../../shared/components/empty-state/empty-state.component';

@Component({
  selector: 'app-notifications',
  standalone: true,
  imports: [CommonModule, EmptyStateComponent],
  templateUrl: './notifications.component.html',
  styleUrl: './notifications.component.css'
})
export class NotificationsComponent implements OnInit {
  private notificationService = inject(NotificationService);
  private router = inject(Router);

  public notifications: Notification[] = [];

  ngOnInit() {
    this.notificationService.notifications$.subscribe(list => {
      this.notifications = list;
    });
  }

  public readNotif(notif: Notification) {
    if (!notif.isRead) {
      this.notificationService.markAsRead(notif.id);
    }
  }

  public markAllAsRead() {
    this.notificationService.markAllAsRead();
  }

  public clearAll() {
    this.notificationService.clearAll();
  }

  public goToSearch() {
    this.router.navigate(['/flights/search']);
  }

  public getNotifIcon(type: string): string {
    switch (type) {
      case 'CONFIRMED': return 'check_circle';
      case 'CANCELLED': return 'cancel';
      case 'REFUND': return 'account_balance_wallet';
      case 'PAYMENT': return 'receipt_long';
      case 'REMINDER': return 'schedule';
      default: return 'notifications';
    }
  }

  public formatTime(dateStr: string): string {
    const d = new Date(dateStr);
    return d.toLocaleString('en-IN', {
      day: 'numeric',
      month: 'short',
      hour: '2-digit',
      minute: '2-digit'
    });
  }
}
