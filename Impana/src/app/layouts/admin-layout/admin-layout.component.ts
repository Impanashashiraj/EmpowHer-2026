import { Component, inject, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Router, NavigationEnd } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { Subscription } from 'rxjs';
import { filter } from 'rxjs/operators';
import { AuthService } from '../../core/services/auth.service';
import { NotificationService } from '../../core/services/notification.service';
import { Notification, User } from '../../core/models/interfaces';

@Component({
  selector: 'app-admin-layout',
  standalone: true,
  imports: [CommonModule, RouterModule, FormsModule],
  templateUrl: './admin-layout.component.html',
  styleUrl: './admin-layout.component.css'
})
export class AdminLayoutComponent implements OnInit, OnDestroy {
  private authService = inject(AuthService);
  private notificationService = inject(NotificationService);
  private router = inject(Router);

  public sidebarCollapsed = false;
  public showNotifDropdown = false;
  public showProfileDropdown = false;
  public searchQuery = '';
  public pageTitle = 'Admin Console';

  public currentAdmin: User | null = null;
  public unreadCount = 0;
  public recentNotifs: Notification[] = [];

  private subs: Subscription[] = [];
  private docClickListener: any = null;

  ngOnInit() {
    this.currentAdmin = this.authService.currentUserValue;

    // Track unread count and recent notifications list
    this.subs.push(
      this.notificationService.unreadCount$.subscribe(count => {
        this.unreadCount = count;
      })
    );

    this.subs.push(
      this.notificationService.notifications$.subscribe(list => {
        // Only show top 4 recent alerts in the popup
        this.recentNotifs = list.slice(0, 4);
      })
    );

    // Dynamic Page Title mapper based on route transitions
    this.updateTitleByUrl(this.router.url);
    this.subs.push(
      this.router.events.pipe(
        filter(event => event instanceof NavigationEnd)
      ).subscribe((event: any) => {
        this.updateTitleByUrl(event.url);
      })
    );

    // Document click listener to close dropdowns when clicking away
    this.docClickListener = (event: MouseEvent) => {
      const target = event.target as HTMLElement;
      if (!target.closest('.notif-bell-wrapper')) {
        this.showNotifDropdown = false;
      }
      if (!target.closest('.profile-dropdown-wrapper')) {
        this.showProfileDropdown = false;
      }
    };
    document.addEventListener('click', this.docClickListener);
  }

  ngOnDestroy() {
    this.subs.forEach(s => s.unsubscribe());
    if (this.docClickListener) {
      document.removeEventListener('click', this.docClickListener);
    }
  }

  public toggleSidebar() {
    this.sidebarCollapsed = !this.sidebarCollapsed;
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

  public markAllRead(event: Event) {
    event.stopPropagation();
    this.notificationService.markAllAsRead();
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

  public triggerGlobalSearch() {
    if (!this.searchQuery.trim()) return;
    // Redirect to flights management or route search filters
    this.router.navigate(['/admin/flights'], { queryParams: { q: this.searchQuery } });
    this.searchQuery = '';
  }

  private updateTitleByUrl(url: string) {
    if (url.includes('/admin/dashboard')) {
      this.pageTitle = 'Operations Dashboard';
    } else if (url.includes('/admin/airlines')) {
      this.pageTitle = 'Airline Registry Management';
    } else if (url.includes('/admin/flights')) {
      this.pageTitle = 'Flight Approvals & Statuses';
    } else if (url.includes('/admin/bookings')) {
      this.pageTitle = 'Global Booking Logs';
    } else if (url.includes('/admin/users')) {
      this.pageTitle = 'System User Registry';
    } else if (url.includes('/admin/cancellations')) {
      this.pageTitle = 'Cancellation & Refund Est.';
    } else if (url.includes('/admin/payments')) {
      this.pageTitle = 'Financial Transactions Audit';
    } else if (url.includes('/admin/notifications')) {
      this.pageTitle = 'System Alerts & Reminders';
    } else if (url.includes('/admin/reports')) {
      this.pageTitle = 'Analytics & Performance Reports';
    } else if (url.includes('/admin/audit-logs')) {
      this.pageTitle = 'Administrative Audit Trail';
    } else if (url.includes('/admin/settings')) {
      this.pageTitle = 'Global Configurations';
    } else if (url.includes('/admin/profile')) {
      this.pageTitle = 'Administrator Settings';
    } else {
      this.pageTitle = 'SkyBook Console';
    }
  }

  public logout() {
    this.showProfileDropdown = false;
    this.authService.logout().subscribe(() => {
      this.router.navigate(['/login']);
    });
  }
}
