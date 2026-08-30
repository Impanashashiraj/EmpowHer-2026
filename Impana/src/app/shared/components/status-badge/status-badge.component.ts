import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { BookingStatus } from '../../../core/models/interfaces';

@Component({
  selector: 'app-status-badge',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './status-badge.component.html',
  styleUrl: './status-badge.component.css'
})
export class StatusBadgeComponent {
  @Input() status: BookingStatus | string = 'CONFIRMED';

  public getBadgeClass(): string {
    switch (this.status) {
      case 'CONFIRMED':
        return 'badge-info';
      case 'COMPLETED':
        return 'badge-success';
      case 'CANCELLED':
        return 'badge-danger';
      default:
        return 'badge-warning';
    }
  }

  public getBadgeIcon(): string {
    switch (this.status) {
      case 'CONFIRMED':
        return 'check_circle_outline';
      case 'COMPLETED':
        return 'done_all';
      case 'CANCELLED':
        return 'block';
      default:
        return 'help_outline';
    }
  }
}
