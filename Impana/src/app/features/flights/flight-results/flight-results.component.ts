import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { FlightService } from '../../../core/services/flight.service';
import { BookingService } from '../../../core/services/booking.service';
import { Flight } from '../../../core/models/interfaces';
import { FlightCardComponent } from '../flight-card/flight-card.component';
import { LoadingSpinnerComponent } from '../../../shared/components/loading-spinner/loading-spinner.component';
import { EmptyStateComponent } from '../../../shared/components/empty-state/empty-state.component';

@Component({
  selector: 'app-flight-results',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    FormsModule,
    FlightCardComponent,
    LoadingSpinnerComponent,
    EmptyStateComponent
  ],
  templateUrl: './flight-results.component.html',
  styleUrl: './flight-results.component.css'
})
export class FlightResultsComponent implements OnInit {
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private flightService = inject(FlightService);
  private bookingService = inject(BookingService);

  public allFlights: Flight[] = [];
  public filteredFlights: Flight[] = [];
  public availableAirlines: string[] = [];

  public fromCity = '';
  public toCity = '';
  public dateText = '';
  public cabinClass = 'Economy';
  public passengersText = '1 Adult';

  public selectedAirlines: string[] = [];
  public selectedStops: number[] = [];
  public selectedTimings: string[] = [];
  public sortBy = 'cheapest';
  
  public minPrice = 0;
  public maxPrice = 20000;
  public minAvailablePrice = 1000;
  public maxAvailablePrice = 30000;

  public isLoading = true;
  public showMobileFilters = false;

  ngOnInit() {
    this.route.queryParams.subscribe(params => {
      const from = params['from'] || '';
      const to = params['to'] || '';
      const date = params['date'] || '';
      const cabin = params['cabin'] || 'Economy';
      const adults = parseInt(params['adults'] || '1', 10);

      this.cabinClass = cabin;
      this.passengersText = `${adults} Adult` + (adults > 1 ? 's' : '');

      if (date) {
        const d = new Date(date);
        this.dateText = d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
      }

      this.isLoading = true;
      
      this.flightService.searchFlights(from, to, date, cabin).subscribe({
        next: (data) => {
          this.allFlights = data;
          
          if (data.length > 0) {
            this.availableAirlines = Array.from(new Set(data.map(f => f.airline)));
            
            const prices = data.map(f => f.price);
            this.minAvailablePrice = Math.min(...prices);
            this.maxAvailablePrice = Math.max(...prices);
            
            this.maxPrice = this.maxAvailablePrice;

            this.fromCity = data[0].fromCity;
            this.toCity = data[0].toCity;
          } else {
            this.fromCity = from.toUpperCase();
            this.toCity = to.toUpperCase();
            this.availableAirlines = [];
            this.minAvailablePrice = 0;
            this.maxAvailablePrice = 20000;
            this.maxPrice = 20000;
          }

          this.applyFilters();
          
          setTimeout(() => {
            this.isLoading = false;
          }, 400);
        },
        error: () => {
          this.isLoading = false;
          this.allFlights = [];
          this.filteredFlights = [];
        }
      });
    });
  }

  public toggleAirline(airline: string) {
    const idx = this.selectedAirlines.indexOf(airline);
    if (idx === -1) {
      this.selectedAirlines.push(airline);
    } else {
      this.selectedAirlines.splice(idx, 1);
    }
    this.applyFilters();
  }

  public toggleStops(stops: number) {
    const idx = this.selectedStops.indexOf(stops);
    if (idx === -1) {
      this.selectedStops.push(stops);
    } else {
      this.selectedStops.splice(idx, 1);
    }
    this.applyFilters();
  }

  public toggleTiming(timing: string) {
    const idx = this.selectedTimings.indexOf(timing);
    if (idx === -1) {
      this.selectedTimings.push(timing);
    } else {
      this.selectedTimings.splice(idx, 1);
    }
    this.applyFilters();
  }

  public onSortChange(event: any) {
    this.sortBy = event.target.value;
    this.applyFilters();
  }

  public toggleMobileFilters() {
    this.showMobileFilters = !this.showMobileFilters;
  }

  public clearAllFilters() {
    this.selectedAirlines = [];
    this.selectedStops = [];
    this.selectedTimings = [];
    this.maxPrice = this.maxAvailablePrice;
    this.sortBy = 'cheapest';
    this.applyFilters();
  }

  private matchesTiming(departureStr: string): string {
    const hours = parseInt(departureStr.split(':')[0], 10);
    if (hours >= 0 && hours < 6) return 'early_morning';
    if (hours >= 6 && hours < 12) return 'morning';
    if (hours >= 12 && hours < 18) return 'afternoon';
    return 'evening_night';
  }

  public applyFilters() {
    let result = [...this.allFlights];

    if (this.selectedAirlines.length > 0) {
      result = result.filter(f => this.selectedAirlines.includes(f.airline));
    }

    if (this.selectedStops.length > 0) {
      result = result.filter(f => {
        if (f.stops === 0) return this.selectedStops.includes(0);
        if (f.stops === 1) return this.selectedStops.includes(1);
        return this.selectedStops.includes(2);
      });
    }

    result = result.filter(f => f.price <= this.maxPrice);

    if (this.selectedTimings.length > 0) {
      result = result.filter(f => {
        const slot = this.matchesTiming(f.departure);
        return this.selectedTimings.includes(slot);
      });
    }

    if (this.sortBy === 'cheapest') {
      result.sort((a, b) => a.price - b.price);
    } else if (this.sortBy === 'expensive') {
      result.sort((a, b) => b.price - a.price);
    } else if (this.sortBy === 'duration') {
      result.sort((a, b) => {
        const aMin = this.parseDurationToMinutes(a.duration);
        const bMin = this.parseDurationToMinutes(b.duration);
        return aMin - bMin;
      });
    } else if (this.sortBy === 'departure') {
      result.sort((a, b) => a.departure.localeCompare(b.departure));
    }

    this.filteredFlights = result;
  }

  private parseDurationToMinutes(durationStr: string): number {
    const hMatch = durationStr.match(/(\d+)h/);
    const mMatch = durationStr.match(/(\d+)m/);
    
    const hours = hMatch ? parseInt(hMatch[1], 10) : 0;
    const mins = mMatch ? parseInt(mMatch[1], 10) : 0;

    return (hours * 60) + mins;
  }

  public onSelectFlight(flight: Flight) {
    this.bookingService.selectFlight(flight);
    this.router.navigate(['/flights', flight.id]);
  }

  public trackByFlightId(index: number, flight: Flight): string {
    return flight.id;
  }
}
