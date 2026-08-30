import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { BookingService } from '../../../core/services/booking.service';
import { Booking } from '../../../core/models/interfaces';
import { EmptyStateComponent } from '../../../shared/components/empty-state/empty-state.component';
import { LoadingSpinnerComponent } from '../../../shared/components/loading-spinner/loading-spinner.component';

@Component({
  selector: 'app-admin-cancellations',
  standalone: true,
  imports: [CommonModule, FormsModule, EmptyStateComponent, LoadingSpinnerComponent],
  templateUrl: './cancellations.component.html',
  styleUrl: './cancellations.component.css'
})
export class CancellationsComponent implements OnInit {
  private bookingService = inject(BookingService);

  public bookings: Booking[] = [];
  public filteredBookings: Booking[] = [];
  public isLoading = true;

  public searchQuery = '';

  ngOnInit() {
    this.loadCancelledBookings();
  }

  private loadCancelledBookings() {
    this.isLoading = true;
    this.bookingService.getBookings().subscribe({
      next: (list) => {
        this.bookings = list.filter(b => b.status === 'CANCELLED');
        this.applyFilters();
        this.isLoading = false;
      },
      error: () => {
        this.isLoading = false;
      }
    });
  }

  public applyFilters() {
    let result = [...this.bookings];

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

  public formatDate(dateStr: string): string {
    const d = new Date(dateStr);
    return d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
  }
}
