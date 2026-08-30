import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterModule } from '@angular/router';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { BookingService } from '../../../core/services/booking.service';
import { AuthService } from '../../../core/services/auth.service';
import { ToastService } from '../../../shared/components/toast/toast.service';
import { Flight, Passenger } from '../../../core/models/interfaces';

@Component({
  selector: 'app-passenger-details',
  standalone: true,
  imports: [CommonModule, RouterModule, ReactiveFormsModule],
  templateUrl: './passenger-details.component.html',
  styleUrl: './passenger-details.component.css'
})
export class PassengerDetailsComponent implements OnInit {
  private fb = inject(FormBuilder);
  private bookingService = inject(BookingService);
  private authService = inject(AuthService);
  private toastService = inject(ToastService);
  private router = inject(Router);

  public selectedFlight: Flight | null = null;
  public userProfile: any = null;
  public maxDobDate = '';

  public passengerForm: FormGroup = this.fb.group({
    title: ['Mr', Validators.required],
    firstName: ['', [Validators.required, Validators.pattern(/^[a-zA-Z\s]+$/)]],
    lastName: ['', [Validators.required, Validators.pattern(/^[a-zA-Z\s]+$/)]],
    dateOfBirth: ['', Validators.required],
    mobileNumber: ['', [Validators.required, Validators.pattern(/^\d{10}$/)]],
    email: ['', [Validators.required, Validators.email]],
    address: ['', Validators.required]
  });

  ngOnInit() {
    this.selectedFlight = this.bookingService.getSelectedFlight();
    
    const today = new Date();
    this.maxDobDate = today.toISOString().split('T')[0];

    this.userProfile = this.authService.currentUserValue;

    const existing = this.bookingService.getPassengerDetails();
    if (existing && existing.length > 0) {
      this.passengerForm.patchValue(existing[0]);
    }
  }

  public isFieldInvalid(fieldName: string): boolean {
    const field = this.passengerForm.get(fieldName);
    return !!(field && field.invalid && (field.dirty || field.touched));
  }

  public prefillFromProfile() {
    if (this.userProfile) {
      const parts = this.userProfile.name.split(' ');
      const firstName = parts[0] || 'Impana';
      const lastName = parts.slice(1).join(' ') || 'Shashiraj';
      
      this.passengerForm.patchValue({
        firstName,
        lastName,
        mobileNumber: this.userProfile.mobile || '9876543210',
        email: this.userProfile.email || '',
        address: this.userProfile.address || '123 Sky Way, Bengaluru, Karnataka'
      });
      this.toastService.success('Form filled with your profile details.');
    }
  }

  public getFormattedDate(): string {
    if (!this.selectedFlight) return '';
    const d = new Date(this.selectedFlight.date);
    return d.toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' });
  }

  public saveAsDraft() {
    const data: Passenger = this.passengerForm.getRawValue();
    this.bookingService.savePassengerDetails([data]);
    this.toastService.success('Passenger details saved as draft.');
  }

  public onContinue() {
    if (this.passengerForm.invalid) {
      this.toastService.error('Please enter all required passenger details correctly.');
      this.passengerForm.markAllAsTouched();
      return;
    }

    const data: Passenger = this.passengerForm.getRawValue();
    this.bookingService.savePassengerDetails([data]);
    this.router.navigate(['/booking/review']);
  }
}
