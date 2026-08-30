import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { BookingService } from '../../../core/services/booking.service';
import { ToastService } from '../../../shared/components/toast/toast.service';
import { Booking } from '../../../core/models/interfaces';
import { StatusBadgeComponent } from '../../../shared/components/status-badge/status-badge.component';
import { LoadingSpinnerComponent } from '../../../shared/components/loading-spinner/loading-spinner.component';

@Component({
  selector: 'app-booking-details',
  standalone: true,
  imports: [CommonModule, RouterModule, StatusBadgeComponent, LoadingSpinnerComponent],
  templateUrl: './booking-details.component.html',
  styleUrl: './booking-details.component.css'
})
export class BookingDetailsComponent implements OnInit {
  private route = inject(ActivatedRoute);
  private bookingService = inject(BookingService);
  private toastService = inject(ToastService);
  private router = inject(Router);

  public booking: Booking | null = null;

  ngOnInit() {
    this.route.paramMap.subscribe(params => {
      const bookingId = params.get('id');
      if (bookingId) {
        this.bookingService.getBookingById(bookingId).subscribe(b => {
          if (b) {
            this.booking = b;
          } else {
            this.toastService.error('Trip details could not be found.');
            this.router.navigate(['/trips']);
          }
        });
      }
    });
  }

  public getFormattedBookingDate(): string {
    if (!this.booking) return '';
    const d = new Date(this.booking.bookingDate);
    return d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
  }

  public getFormattedFlightDate(): string {
    if (!this.booking) return '';
    const d = new Date(this.booking.flight.date);
    return d.toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short' });
  }

  public isStepActive(step: string): boolean {
    if (!this.booking) return false;
    
    // Simulating checkpoint timings based on mock schedules
    if (this.booking.status === 'CANCELLED') return false;

    switch (step) {
      case 'booked': return true;
      case 'gate': return true;
      case 'boarding': return false; // simulated not started yet
      case 'arrived': return false;
      default: return false;
    }
  }

  public viewBoardingPass() {
    if (this.booking) {
      this.router.navigate(['/booking/confirmation', this.booking.id]);
    }
  }
}
