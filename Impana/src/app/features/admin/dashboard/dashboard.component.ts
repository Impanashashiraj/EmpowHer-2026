import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { AdminService } from '../../../core/services/admin.service';
import { AuditLogService } from '../../../core/services/audit-log.service';
import { AuditLog } from '../../../core/models/interfaces';

@Component({
  selector: 'app-admin-dashboard',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './dashboard.component.html',
  styleUrl: './dashboard.component.css'
})
export class AdminDashboardComponent implements OnInit {
  private adminService = inject(AdminService);
  private auditLogService = inject(AuditLogService);

  public stats: any = null;
  public recentActivities: AuditLog[] = [];
  public isLoading = true;

  ngOnInit() {
    this.adminService.getDashboardStats().subscribe(data => {
      this.stats = data;
      this.isLoading = false;
    });

    this.auditLogService.getLogs().subscribe(list => {
      // Limit recent logs list to 5 items on dashboard
      this.recentActivities = list.slice(0, 5);
    });
  }
}
