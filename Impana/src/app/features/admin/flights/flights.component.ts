import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, ActivatedRoute } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { FlightService } from '../../../core/services/flight.service';
import { ToastService } from '../../../shared/components/toast/toast.service';
import { Flight, FlightStatus } from '../../../core/models/interfaces';
import { ConfirmationModalComponent } from '../../../shared/components/confirmation-modal/confirmation-modal.component';
import { EmptyStateComponent } from '../../../shared/components/empty-state/empty-state.component';
import { LoadingSpinnerComponent } from '../../../shared/components/loading-spinner/loading-spinner.component';

@Component({
  selector: 'app-admin-flights',
  standalone: true,
  imports: [
    CommonModule, 
    RouterModule, 
    FormsModule, 
    ConfirmationModalComponent, 
    EmptyStateComponent,
    LoadingSpinnerComponent
  ],
  templateUrl: './flights.component.html',
  styleUrl: './flights.component.css'
})
export class FlightsComponent implements OnInit {
  private flightService = inject(FlightService);
  private toastService = inject(ToastService);
  private route = inject(ActivatedRoute);

  public flights: Flight[] = [];
  public filteredFlights: Flight[] = [];
  public isLoading = true;

  public searchQuery = '';
  public selectedTab: 'ALL' | 'PENDING' = 'ALL';
  public pendingCount = 0;

  // Modal Control States
  public showApproveModal = false;
  public showRejectModal = false;
  public showDelayModal = false;
  public showCancelModal = false;
  
  public selectedFlight: Flight | null = null;
  public rejectionReason = '';
  
  // Reschedule time bindings
  public newDeparture = '';
  public newArrival = '';
  public rescheduleReason = 'Operational delay';

  // Cancel bindings
  public cancelReason = 'Technical compliance check';

  ngOnInit() {
    this.route.queryParams.subscribe(params => {
      if (params['q']) {
        this.searchQuery = params['q'];
      }
      this.loadFlights();
    });
  }

  private loadFlights() {
    this.isLoading = true;
    this.flightService.getFlights().subscribe({
      next: (list) => {
        this.flights = list;
        this.pendingCount = list.filter(f => f.status === 'PENDING').length;
        this.applyFilters();
        this.isLoading = false;
      },
      error: () => {
        this.isLoading = false;
        this.toastService.error('Failed to load flight scheduling registries.');
      }
    });
  }

  public switchTab(tab: 'ALL' | 'PENDING') {
    this.selectedTab = tab;
    this.applyFilters();
  }

  public applyFilters() {
    let result = [...this.flights];

    // Filter by tab
    if (this.selectedTab === 'PENDING') {
      result = result.filter(f => f.status === 'PENDING');
    }

    // Filter by global search query
    if (this.searchQuery.trim()) {
      const q = this.searchQuery.toLowerCase();
      result = result.filter(f => 
        f.flightNumber.toLowerCase().includes(q) || 
        f.airline.toLowerCase().includes(q) ||
        f.fromCity.toLowerCase().includes(q) ||
        f.toCity.toLowerCase().includes(q) ||
        f.from.toLowerCase().includes(q) ||
        f.to.toLowerCase().includes(q)
      );
    }

    this.filteredFlights = result;
  }

  public getStatusClass(status: FlightStatus): string {
    switch (status) {
      case 'SCHEDULED': return 'badge-success';
      case 'COMPLETED': return 'badge-info';
      case 'PENDING': return 'badge-warning';
      case 'DELAYED': return 'badge-warning';
      case 'CANCELLED': return 'badge-danger';
      default: return 'badge-info';
    }
  }

  public formatDate(dateStr: string): string {
    const d = new Date(dateStr);
    return d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
  }

  // Action confirmations triggers
  public openApproveConfirm(flight: Flight) {
    this.selectedFlight = flight;
    this.showApproveModal = true;
  }

  public confirmApprove() {
    this.showApproveModal = false;
    if (this.selectedFlight) {
      this.flightService.approveFlight(this.selectedFlight.id).subscribe(() => {
        this.toastService.success('Flight approved for scheduled operations.');
        this.loadFlights();
      });
    }
  }

  public openRejectModal(flight: Flight) {
    this.selectedFlight = flight;
    this.rejectionReason = 'Route conflict';
    this.showRejectModal = true;
  }

  public confirmReject() {
    this.showRejectModal = false;
    if (this.selectedFlight && this.rejectionReason) {
      this.flightService.rejectFlight(this.selectedFlight.id, this.rejectionReason).subscribe(() => {
        this.toastService.success('Flight submission rejected.');
        this.loadFlights();
      });
    }
  }

  public openDelayModal(flight: Flight) {
    this.selectedFlight = flight;
    this.newDeparture = flight.departure;
    this.newArrival = flight.arrival;
    this.rescheduleReason = 'Operational delay';
    this.showDelayModal = true;
  }

  public confirmDelay() {
    this.showDelayModal = false;
    if (this.selectedFlight && this.newDeparture && this.newArrival) {
      this.flightService.requestScheduleChange(
        this.selectedFlight.id,
        this.newDeparture,
        this.newArrival,
        this.rescheduleReason
      ).subscribe(() => {
        this.toastService.success('Flight schedule updated successfully.');
        this.loadFlights();
      });
    }
  }

  public openCancelModal(flight: Flight) {
    this.selectedFlight = flight;
    this.cancelReason = 'Technical compliance check';
    this.showCancelModal = true;
  }

  public confirmCancel() {
    this.showCancelModal = false;
    if (this.selectedFlight) {
      this.flightService.updateFlightStatus(this.selectedFlight.id, 'CANCELLED').subscribe(() => {
        this.toastService.success('Flight cancelled successfully.');
        this.loadFlights();
      });
    }
  }
}
