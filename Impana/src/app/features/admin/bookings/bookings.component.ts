import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { BookingService } from '../../../core/services/booking.service';
import { ToastService } from '../../../shared/components/toast/toast.service';
import { Booking, BookingStatus } from '../../../core/models/interfaces';
import { EmptyStateComponent } from '../../../shared/components/empty-state/empty-state.component';
import { LoadingSpinnerComponent } from '../../../shared/components/loading-spinner/loading-spinner.component';

@Component({
  selector: 'app-admin-bookings',
  standalone: true,
  imports: [CommonModule, FormsModule, EmptyStateComponent, LoadingSpinnerComponent],
  templateUrl: './bookings.component.html',
  styleUrl: './bookings.component.css'
})
export class BookingsComponent implements OnInit {
  private bookingService = inject(BookingService);
  private toastService = inject(ToastService);

  public bookings: Booking[] = [];
  public filteredBookings: Booking[] = [];
  public isLoading = true;

  public searchQuery = '';
  public selectedStatus = 'ALL';

  ngOnInit() {
    this.loadBookings();
  }

  private loadBookings() {
    this.isLoading = true;
    this.bookingService.getBookings().subscribe({
      next: (list) => {
        this.bookings = list;
        this.applyFilters();
        this.isLoading = false;
      },
      error: () => {
        this.isLoading = false;
        this.toastService.error('Failed to load global bookings registry.');
      }
    });
  }

  public applyFilters() {
    let result = [...this.bookings];

    // Status filter
    if (this.selectedStatus !== 'ALL') {
      result = result.filter(b => b.status === this.selectedStatus);
    }

    // Search query filter (by booking ID reference or passenger name)
    if (this.searchQuery.trim()) {
      const q = this.searchQuery.toLowerCase();
      result = result.filter(b => 
        b.id.toLowerCase().includes(q) || 
        b.bookingReference.toLowerCase().includes(q) ||
        b.passenger.firstName.toLowerCase().includes(q) ||
        b.passenger.lastName.toLowerCase().includes(q)
      );
    }

    this.filteredBookings = result;
  }

  public getStatusClass(status: BookingStatus): string {
    switch (status) {
      case 'CONFIRMED': return 'badge-success';
      case 'COMPLETED': return 'badge-info';
      case 'CANCELLED': return 'badge-danger';
      case 'PENDING': return 'badge-warning';
      default: return 'badge-info';
    }
  }

  public formatDate(dateStr: string): string {
    const d = new Date(dateStr);
    return d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
  }

  // Cancel Booking Handler
  public cancelBooking(booking: Booking) {
    if (confirm(`Are you sure you want to cancel booking ${booking.bookingReference}?`)) {
      this.bookingService.cancelBooking(booking.id, 'Administrative cancellation').subscribe({
        next: () => {
          this.toastService.success('Booking cancelled successfully.');
          this.loadBookings();
        },
        error: (err) => {
          this.toastService.error(err.message || 'Failed to cancel booking.');
        }
      });
    }
  }
}
