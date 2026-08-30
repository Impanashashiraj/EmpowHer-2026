import { Component, inject, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { FlightService } from '../../../core/services/flight.service';
import { BookingService } from '../../../core/services/booking.service';
import { ToastService } from '../../../shared/components/toast/toast.service';
import { Airport } from '../../../core/models/interfaces';

@Component({
  selector: 'app-flight-search',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './flight-search.component.html',
  styleUrl: './flight-search.component.css'
})
export class FlightSearchComponent implements OnInit, OnDestroy {
  private fb = inject(FormBuilder);
  private flightService = inject(FlightService);
  private bookingService = inject(BookingService);
  private toastService = inject(ToastService);
  private router = inject(Router);

  public airports: Airport[] = [];
  public popularRoutes: any[] = [];
  public showPassengerPopover = false;
  
  public minDate = '';
  private docClickListener: any = null;

  public searchForm: FormGroup = this.fb.group({
    tripType: ['oneway', Validators.required],
    from: ['', Validators.required],
    to: ['', Validators.required],
    departureDate: ['', Validators.required],
    returnDate: [{ value: '', disabled: true }],
    adults: [1, [Validators.required, Validators.min(1)]],
    children: [0],
    infants: [0],
    cabinClass: ['Economy', Validators.required]
  });

  ngOnInit() {
    const today = new Date();
    this.minDate = today.toISOString().split('T')[0];

    this.flightService.getAirports().subscribe(data => this.airports = data);
    this.flightService.getPopularRoutes().subscribe(data => this.popularRoutes = data);

    const defaultSearchDate = '2026-05-20';
    this.searchForm.patchValue({
      departureDate: defaultSearchDate
    });

    const prevCriteria = this.bookingService.getSearchCriteria();
    if (prevCriteria) {
      this.searchForm.patchValue(prevCriteria);
      this.onTripTypeChange();
    }

    this.docClickListener = (event: MouseEvent) => {
      if (!(event.target as HTMLElement).closest('.passengers-popover-wrapper')) {
        this.showPassengerPopover = false;
      }
    };
    document.addEventListener('click', this.docClickListener);
  }

  ngOnDestroy() {
    if (this.docClickListener) {
      document.removeEventListener('click', this.docClickListener);
    }
  }

  public onTripTypeChange() {
    const isRoundTrip = this.searchForm.get('tripType')?.value === 'roundtrip';
    const returnCtrl = this.searchForm.get('returnDate');
    
    if (isRoundTrip) {
      returnCtrl?.enable();
      returnCtrl?.setValidators([Validators.required]);
      if (!returnCtrl?.value) {
        returnCtrl?.setValue(this.searchForm.get('departureDate')?.value);
      }
    } else {
      returnCtrl?.disable();
      returnCtrl?.clearValidators();
      returnCtrl?.setValue('');
    }
    returnCtrl?.updateValueAndValidity();
  }

  public swapLocations() {
    const fromVal = this.searchForm.get('from')?.value;
    const toVal = this.searchForm.get('to')?.value;

    this.searchForm.patchValue({
      from: toVal,
      to: fromVal
    });
  }

  public togglePassengerPopover(event: Event) {
    event.stopPropagation();
    this.showPassengerPopover = !this.showPassengerPopover;
  }

  public getPassengerSummaryText(): string {
    const adults = this.searchForm.get('adults')?.value || 1;
    const children = this.searchForm.get('children')?.value || 0;
    const infants = this.searchForm.get('infants')?.value || 0;

    let text = `${adults} Adult`;
    if (adults > 1) text = `${adults} Adults`;

    if (children > 0) {
      text += `, ${children} Child` + (children > 1 ? 'ren' : '');
    }
    if (infants > 0) {
      text += `, ${infants} Infant` + (infants > 1 ? 's' : '');
    }

    return text;
  }

  public incrementPassenger(field: string) {
    const control = this.searchForm.get(field);
    if (control) {
      control.setValue((control.value || 0) + 1);
    }
  }

  public togglePassenger(field: string, isIncrement: boolean) {
    // keeping incremental functions simple
  }

  public decrementPassenger(field: string) {
    const control = this.searchForm.get(field);
    if (control && control.value > 0) {
      control.setValue(control.value - 1);
    }
  }

  public selectPopularRoute(route: any) {
    this.searchForm.patchValue({
      from: route.from,
      to: route.to,
      tripType: 'oneway',
      departureDate: '2026-05-20'
    });
    this.onTripTypeChange();
    this.onSearchSubmit();
  }

  public onSearchSubmit() {
    if (this.searchForm.invalid) {
      this.toastService.error('Please fill in all search details.');
      this.searchForm.markAllAsTouched();
      return;
    }

    const { from, to, departureDate } = this.searchForm.value;

    if (from === to) {
      this.toastService.error('Origin and Destination airports cannot be the same.');
      return;
    }

    const criteria = this.searchForm.getRawValue();
    this.bookingService.setSearchCriteria(criteria);

    this.router.navigate(['/flights/results'], {
      queryParams: {
        from,
        to,
        date: departureDate,
        cabin: criteria.cabinClass,
        adults: criteria.adults
      }
    });
  }
}
