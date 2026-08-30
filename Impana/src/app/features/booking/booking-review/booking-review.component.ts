import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterModule } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { BookingService } from '../../../core/services/booking.service';
import { ToastService } from '../../../shared/components/toast/toast.service';
import { Flight, Passenger, FareDetails } from '../../../core/models/interfaces';

@Component({
  selector: 'app-booking-review',
  standalone: true,
  imports: [CommonModule, RouterModule, FormsModule],
  templateUrl: './booking-review.component.html',
  styleUrl: './booking-review.component.css'
})
export class BookingReviewComponent implements OnInit {
  private bookingService = inject(BookingService);
  private toastService = inject(ToastService);
  private router = inject(Router);

  public flight: Flight | null = null;
  public passenger: Passenger | null = null;
  public fare!: FareDetails;
  public policyConfirmed = false;

  ngOnInit() {
    this.flight = this.bookingService.getSelectedFlight();
    const passengers = this.bookingService.getPassengerDetails();
    this.passenger = passengers && passengers.length > 0 ? passengers[0] : null;

    if (this.flight) {
      const baseFare = this.flight.price - 1200;
      const taxes = 1000;
      const convenienceFee = 200;
      this.fare = {
        baseFare,
        taxes,
        convenienceFee,
        total: this.flight.price
      };
    }
  }

  public getFormattedDate(): string {
    if (!this.flight) return '';
    const d = new Date(this.flight.date);
    return d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
  }

  public getFormattedDob(): string {
    if (!this.passenger) return '';
    const d = new Date(this.passenger.dateOfBirth);
    return d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
  }

  public proceedToPayment() {
    if (this.policyConfirmed) {
      this.router.navigate(['/booking/payment']);
    } else {
      this.toastService.error('Please confirm details verification checkbox.');
    }
  }
}
