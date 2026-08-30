import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { NotificationService } from '../../../core/services/notification.service';
import { ToastService } from '../../../shared/components/toast/toast.service';
import { Notification } from '../../../core/models/interfaces';
import { EmptyStateComponent } from '../../../shared/components/empty-state/empty-state.component';
import { LoadingSpinnerComponent } from '../../../shared/components/loading-spinner/loading-spinner.component';

@Component({
  selector: 'app-admin-notifications',
  standalone: true,
  imports: [CommonModule, EmptyStateComponent, LoadingSpinnerComponent],
  templateUrl: './notifications.component.html',
  styleUrl: './notifications.component.css'
})
export class NotificationsComponent implements OnInit {
  private notificationService = inject(NotificationService);
  private toastService = inject(ToastService);

  public notifications: Notification[] = [];
  public filteredNotifs: Notification[] = [];
  public isLoading = true;

  public selectedTab = 'ALL';

  ngOnInit() {
    this.loadNotifications();
  }

  private loadNotifications() {
    this.isLoading = true;
    this.notificationService.getNotifications().subscribe({
      next: (list) => {
        this.notifications = list;
        this.applyFilters();
        this.isLoading = false;
      },
      error: () => {
        this.isLoading = false;
        this.toastService.error('Failed to load notifications inbox.');
      }
    });
  }

  public switchTab(tab: string) {
    this.selectedTab = tab;
    this.applyFilters();
  }

  public applyFilters() {
    let result = [...this.notifications];

    if (this.selectedTab !== 'ALL') {
      result = result.filter(n => n.type === this.selectedTab);
    }

    this.filteredNotifs = result;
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

  public getPriorityClass(priority?: string): string {
    switch (priority) {
      case 'CRITICAL': return 'badge-danger';
      case 'HIGH': return 'badge-warning';
      case 'MEDIUM': return 'badge-info';
      case 'LOW': return 'badge-success';
      default: return 'badge-success';
    }
  }

  public formatDate(dateStr: string): string {
    const d = new Date(dateStr);
    return d.toLocaleString('en-IN', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });
  }

  public markRead(id: string) {
    this.notificationService.markAsRead(id).subscribe(() => {
      this.toastService.success('Alert marked as read.');
      this.loadNotifications();
    });
  }

  public markAllRead() {
    this.notificationService.markAllAsRead().subscribe(() => {
      this.toastService.success('All alerts marked as read.');
      this.loadNotifications();
    });
  }

  public deleteNotif(id: string) {
    this.notificationService.deleteNotification(id).subscribe(() => {
      this.toastService.success('Notification deleted.');
      this.loadNotifications();
    });
  }
}
