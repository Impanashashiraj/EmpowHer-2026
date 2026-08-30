import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterModule } from '@angular/router';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule, FormsModule } from '@angular/forms';
import { BookingService } from '../../../core/services/booking.service';
import { ToastService } from '../../../shared/components/toast/toast.service';
import { Flight, Passenger, Booking } from '../../../core/models/interfaces';

@Component({
  selector: 'app-payment-form',
  standalone: true,
  imports: [CommonModule, RouterModule, ReactiveFormsModule, FormsModule],
  templateUrl: './payment.component.html',
  styleUrl: './payment.component.css'
})
export class PaymentFormComponent implements OnInit {
  private fb = inject(FormBuilder);
  private bookingService = inject(BookingService);
  private toastService = inject(ToastService);
  private router = inject(Router);

  public flight: Flight | null = null;
  public passenger: Passenger | null = null;

  public selectedMethod = 'card';
  public selectedBank = 'SBI';

  public paymentState: 'form' | 'processing' | 'success' = 'form';
  public processingMessage = 'Processing payment...';
  public createdBooking: Booking | null = null;

  public cardForm: FormGroup = this.fb.group({
    cardNumber: ['', [Validators.required, Validators.pattern(/^\d{16}$/)]],
    holderName: ['', Validators.required],
    expiryDate: ['', [Validators.required, Validators.pattern(/^(0[1-9]|1[0-2])\/\d{2}$/)]],
    cvv: ['', [Validators.required, Validators.pattern(/^\d{3}$/)]]
  });

  public upiForm: FormGroup = this.fb.group({
    upiId: ['', [Validators.required, Validators.pattern(/^[\w.-]+@[\w.-]+$/)]]
  });

  ngOnInit() {
    this.flight = this.bookingService.getSelectedFlight();
    const passengers = this.bookingService.getPassengerDetails();
    this.passenger = passengers && passengers.length > 0 ? passengers[0] : null;
  }

  public isFieldInvalid(form: FormGroup, fieldName: string): boolean {
    const field = form.get(fieldName);
    return !!(field && field.invalid && (field.dirty || field.touched));
  }

  public isPaymentDisabled(): boolean {
    if (this.selectedMethod === 'card') {
      return this.cardForm.invalid;
    } else if (this.selectedMethod === 'upi') {
      return this.upiForm.invalid;
    }
    return false;
  }

  public pay() {
    if (this.isPaymentDisabled()) return;

    this.paymentState = 'processing';
    this.processingMessage = 'Contacting payment gateway...';

    setTimeout(() => {
      this.processingMessage = 'Authenticating CVV and secure details...';
      
      setTimeout(() => {
        const methodLabel = this.selectedMethod === 'card' ? 'Credit Card' 
                         : this.selectedMethod === 'upi' ? 'UPI' 
                         : `Net Banking (${this.selectedBank})`;

        this.bookingService.createBooking(methodLabel).subscribe({
          next: (booking) => {
            this.createdBooking = booking;
            this.paymentState = 'success';
            this.toastService.success('Booking reference created successfully.');
          },
          error: (err) => {
            this.paymentState = 'form';
            this.toastService.error(err.message || 'Payment authentication failed.');
          }
        });
      }, 1000);
    }, 1000);
  }

  public viewConfirmation() {
    if (this.createdBooking) {
      this.router.navigate(['/booking/confirmation', this.createdBooking.id]);
    }
  }
}
