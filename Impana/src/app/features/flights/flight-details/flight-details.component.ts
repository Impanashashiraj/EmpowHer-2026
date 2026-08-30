import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { FlightService } from '../../../core/services/flight.service';
import { BookingService } from '../../../core/services/booking.service';
import { ToastService } from '../../../shared/components/toast/toast.service';
import { Flight, FareDetails } from '../../../core/models/interfaces';
import { LoadingSpinnerComponent } from '../../../shared/components/loading-spinner/loading-spinner.component';

@Component({
  selector: 'app-flight-details',
  standalone: true,
  imports: [CommonModule, RouterModule, LoadingSpinnerComponent],
  templateUrl: './flight-details.component.html',
  styleUrl: './flight-details.component.css'
})
export class FlightDetailsComponent implements OnInit {
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private flightService = inject(FlightService);
  private bookingService = inject(BookingService);
  private toastService = inject(ToastService);

  public flight: Flight | null = null;
  public fare!: FareDetails;
  public activeTab: 'baggage' | 'rules' | 'amenities' = 'baggage';

  ngOnInit() {
    this.route.paramMap.subscribe(params => {
      const flightId = params.get('id');
      if (flightId) {
        this.flightService.getFlightById(flightId).subscribe(f => {
          if (f) {
            this.flight = f;
            
            const baseFare = f.price - 1200;
            const taxes = 1000;
            const convenienceFee = 200;
            this.fare = {
              baseFare,
              taxes,
              convenienceFee,
              total: f.price
            };
          } else {
            this.toastService.error('Flight details could not be found.');
            this.router.navigate(['/flights/search']);
          }
        });
      }
    });
  }

  public goBack() {
    const searchCriteria = this.bookingService.getSearchCriteria();
    if (searchCriteria) {
      this.router.navigate(['/flights/results'], {
        queryParams: {
          from: searchCriteria.from,
          to: searchCriteria.to,
          date: searchCriteria.departureDate,
          cabin: searchCriteria.cabinClass,
          adults: searchCriteria.adults
        }
      });
    } else {
      this.router.navigate(['/flights/search']);
    }
  }

  public getFormattedDate(): string {
    if (!this.flight) return '';
    const d = new Date(this.flight.date);
    return d.toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' });
  }

  public getAirportName(code: string): string {
    const names: Record<string, string> = {
      'BLR': 'Kempegowda International Airport',
      'DEL': 'Indira Gandhi International Airport',
      'BOM': 'Chhatrapati Shivaji International Airport',
      'MAA': 'Chennai International Airport',
      'CCU': 'Netaji Subhash Chandra Bose Airport',
      'HYD': 'Rajiv Gandhi International Airport'
    };
    return names[code] || 'International Airport';
  }

  public proceedToBooking() {
    if (this.flight) {
      this.bookingService.selectFlight(this.flight);
      this.router.navigate(['/booking/passenger']);
    }
  }
}
