import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AuditLogService } from '../../../core/services/audit-log.service';
import { AuditLog } from '../../../core/models/interfaces';
import { EmptyStateComponent } from '../../../shared/components/empty-state/empty-state.component';
import { LoadingSpinnerComponent } from '../../../shared/components/loading-spinner/loading-spinner.component';

@Component({
  selector: 'app-admin-audit-logs',
  standalone: true,
  imports: [CommonModule, FormsModule, EmptyStateComponent, LoadingSpinnerComponent],
  templateUrl: './audit-logs.component.html',
  styleUrl: './audit-logs.component.css'
})
export class AuditLogsComponent implements OnInit {
  private auditLogService = inject(AuditLogService);

  public logs: AuditLog[] = [];
  public filteredLogs: AuditLog[] = [];
  public isLoading = true;

  public searchQuery = '';
  public selectedAction = 'ALL';

  ngOnInit() {
    this.loadAuditLogs();
  }

  private loadAuditLogs() {
    this.isLoading = true;
    this.auditLogService.getLogs().subscribe({
      next: (list) => {
        this.logs = list;
        this.applyFilters();
        this.isLoading = false;
      },
      error: () => {
        this.isLoading = false;
      }
    });
  }

  public applyFilters() {
    let result = [...this.logs];

    // Event filter
    if (this.selectedAction !== 'ALL') {
      result = result.filter(l => l.action === this.selectedAction);
    }

    // Search query filter (by operator, action, description)
    if (this.searchQuery.trim()) {
      const q = this.searchQuery.toLowerCase();
      result = result.filter(l => 
        l.admin.toLowerCase().includes(q) ||
        l.action.toLowerCase().includes(q) ||
        l.description.toLowerCase().includes(q) ||
        l.entity.toLowerCase().includes(q)
      );
    }

    this.filteredLogs = result;
  }

  public getActionClass(action: string): string {
    if (action.includes('VERIFIED') || action.includes('APPROVED')) return 'badge-success';
    if (action.includes('REJECTED') || action.includes('CANCELLED') || action.includes('SUSPENDED')) return 'badge-danger';
    if (action.includes('CHANGE') || action.includes('BLOCKED')) return 'badge-warning';
    return 'badge-info';
  }
}
