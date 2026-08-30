import { Component, inject, OnInit, OnDestroy, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Router } from '@angular/router';
import { Subscription } from 'rxjs';
import { AuthService } from '../../../core/services/auth.service';
import { NotificationService } from '../../../core/services/notification.service';
import { Notification } from '../../../core/models/interfaces';

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './navbar.component.html',
  styleUrl: './navbar.component.css'
})
export class NavbarComponent implements OnInit, OnDestroy {
  @Output() toggleSidebar = new EventEmitter<void>();

  private authService = inject(AuthService);
  private notificationService = inject(NotificationService);
  private router = inject(Router);

  public currentUser$ = this.authService.currentUser$;
  public unreadCount$ = this.notificationService.unreadCount$;

  public showNotifDropdown = false;
  public showProfileDropdown = false;
  public recentNotifications: Notification[] = [];
  private sub: Subscription | null = null;

  private docClickListener: any = null;

  ngOnInit() {
    this.sub = this.notificationService.notifications$.subscribe(notifs => {
      this.recentNotifications = notifs.slice(0, 3);
    });

    this.docClickListener = (event: MouseEvent) => {
      if (!(event.target as HTMLElement).closest('.notif-wrapper')) {
        this.showNotifDropdown = false;
      }
      if (!(event.target as HTMLElement).closest('.profile-wrapper')) {
        this.showProfileDropdown = false;
      }
    };
    document.addEventListener('click', this.docClickListener);
  }

  ngOnDestroy() {
    if (this.sub) this.sub.unsubscribe();
    if (this.docClickListener) {
      document.removeEventListener('click', this.docClickListener);
    }
  }

  public toggleSidebarEvent() {
    this.toggleSidebar.emit();
  }

  public toggleNotifDropdown(event: Event) {
    event.stopPropagation();
    this.showNotifDropdown = !this.showNotifDropdown;
    this.showProfileDropdown = false;
  }

  public toggleProfileDropdown(event: Event) {
    event.stopPropagation();
    this.showProfileDropdown = !this.showProfileDropdown;
    this.showNotifDropdown = false;
  }

  public markAllAsRead(event: Event) {
    event.stopPropagation();
    this.notificationService.markAllAsRead();
  }

  public readNotif(notif: Notification, event: Event) {
    event.stopPropagation();
    this.notificationService.markAsRead(notif.id);
    this.showNotifDropdown = false;
    this.router.navigate(['/notifications']);
  }

  public logout() {
    this.showProfileDropdown = false;
    this.authService.logout().subscribe(() => {
      this.router.navigate(['/login']);
    });
  }

  public getUserInitials(name: string): string {
    if (!name) return 'S';
    return name.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase();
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
    const now = new Date();
    const diffMs = now.getTime() - d.getTime();
    
    const diffMins = Math.floor(diffMs / 60000);
    if (diffMins < 60) return `${diffMins}m ago`;
    
    const diffHours = Math.floor(diffMs / 3600000);
    if (diffHours < 24) return `${diffHours}h ago`;

    return d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });
  }
}
