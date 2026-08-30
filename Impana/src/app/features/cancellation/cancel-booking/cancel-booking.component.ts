import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { BookingService } from '../../../core/services/booking.service';
import { ToastService } from '../../../shared/components/toast/toast.service';
import { Booking } from '../../../core/models/interfaces';
import { ConfirmationModalComponent } from '../../../shared/components/confirmation-modal/confirmation-modal.component';
import { LoadingSpinnerComponent } from '../../../shared/components/loading-spinner/loading-spinner.component';

@Component({
  selector: 'app-cancel-booking',
  standalone: true,
  imports: [CommonModule, RouterModule, ReactiveFormsModule, ConfirmationModalComponent, LoadingSpinnerComponent],
  templateUrl: './cancel-booking.component.html',
  styleUrl: './cancel-booking.component.css'
})
export class CancelBookingComponent implements OnInit {
  private route = inject(ActivatedRoute);
  private bookingService = inject(BookingService);
  private toastService = inject(ToastService);
  private router = inject(Router);
  private fb = inject(FormBuilder);

  public booking: Booking | null = null;
  public refundAmount = 0;
  public cancellationFee = 0;
  
  public showConfirmModal = false;

  public cancelForm: FormGroup = this.fb.group({
    reason: ['', Validators.required],
    comments: [''],
    agreed: [false, Validators.requiredTrue]
  });

  ngOnInit() {
    this.route.paramMap.subscribe(params => {
      const bookingId = params.get('id');
      if (bookingId) {
        this.bookingService.getBookingById(bookingId).subscribe(b => {
          if (b) {
            this.booking = b;
            this.calculateRefundEstimates();
          } else {
            this.toastService.error('Booking information could not be found.');
            this.router.navigate(['/trips']);
          }
        });
      }
    });
  }

  private calculateRefundEstimates() {
    if (!this.booking) return;
    const estimates = this.bookingService.calculateRefund(this.booking);
    this.refundAmount = estimates.refundAmount;
    this.cancellationFee = estimates.cancellationCharge;
  }

  public isFieldInvalid(fieldName: string): boolean {
    const field = this.cancelForm.get(fieldName);
    return !!(field && field.invalid && (field.dirty || field.touched));
  }

  public getFormattedDate(): string {
    if (!this.booking) return '';
    const d = new Date(this.booking.flight.date);
    return d.toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' });
  }

  public confirmCancel() {
    if (this.cancelForm.invalid) {
      this.cancelForm.markAllAsTouched();
      return;
    }
    this.showConfirmModal = true;
  }

  public executeCancellation() {
    this.showConfirmModal = false;
    if (this.booking) {
      const reason = this.cancelForm.value.reason;
      this.bookingService.cancelBooking(this.booking.id, reason).subscribe({
        next: () => {
          this.toastService.success('Flight booking has been cancelled successfully.');
          this.router.navigate(['/trips']);
        },
        error: (err) => {
          this.toastService.error(err.message || 'Failed to cancel flight booking.');
        }
      });
    }
  }
}
