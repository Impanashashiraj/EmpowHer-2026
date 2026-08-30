import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { AirlineService } from '../../../core/services/airline.service';
import { ToastService } from '../../../shared/components/toast/toast.service';
import { Airline, AirlineStatus } from '../../../core/models/interfaces';
import { ConfirmationModalComponent } from '../../../shared/components/confirmation-modal/confirmation-modal.component';
import { EmptyStateComponent } from '../../../shared/components/empty-state/empty-state.component';
import { LoadingSpinnerComponent } from '../../../shared/components/loading-spinner/loading-spinner.component';

@Component({
  selector: 'app-airlines',
  standalone: true,
  imports: [
    CommonModule, 
    RouterModule, 
    FormsModule, 
    ConfirmationModalComponent, 
    EmptyStateComponent,
    LoadingSpinnerComponent
  ],
  templateUrl: './airlines.component.html',
  styleUrl: './airlines.component.css'
})
export class AirlinesComponent implements OnInit {
  private airlineService = inject(AirlineService);
  private toastService = inject(ToastService);

  public airlines: Airline[] = [];
  public filteredAirlines: Airline[] = [];
  public isLoading = true;

  public searchQuery = '';
  public selectedStatus = 'ALL';

  // Modal Control States
  public showVerifyModal = false;
  public showRejectModal = false;
  public showSuspendModal = false;
  public selectedAirline: Airline | null = null;
  public rejectionReason = '';
  public suspensionReason = '';

  ngOnInit() {
    this.loadAirlines();
  }

  private loadAirlines() {
    this.isLoading = true;
    this.airlineService.getAirlines().subscribe({
      next: (list) => {
        this.airlines = list;
        this.applyFilters();
        this.isLoading = false;
      },
      error: () => {
        this.isLoading = false;
        this.toastService.error('Failed to load registered airlines.');
      }
    });
  }

  public applyFilters() {
    let result = [...this.airlines];

    // Status filter
    if (this.selectedStatus !== 'ALL') {
      result = result.filter(a => a.status === this.selectedStatus);
    }

    // Search query filter (by name or country)
    if (this.searchQuery.trim()) {
      const q = this.searchQuery.toLowerCase();
      result = result.filter(a => 
        a.name.toLowerCase().includes(q) || 
        a.country.toLowerCase().includes(q) ||
        a.code.toLowerCase().includes(q)
      );
    }

    this.filteredAirlines = result;
  }

  public getStatusClass(status: AirlineStatus): string {
    switch (status) {
      case 'VERIFIED': return 'badge-success';
      case 'PENDING': return 'badge-warning';
      case 'REJECTED': return 'badge-danger';
      case 'SUSPENDED': return 'badge-danger';
      default: return 'badge-info';
    }
  }

  public formatDate(dateStr: string): string {
    const d = new Date(dateStr);
    return d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
  }

  // Modal Triggers
  public openVerifyConfirm(airline: Airline) {
    this.selectedAirline = airline;
    this.showVerifyModal = true;
  }

  public confirmVerify() {
    this.showVerifyModal = false;
    if (this.selectedAirline) {
      this.airlineService.verifyAirline(this.selectedAirline.id).subscribe(() => {
        this.toastService.success('Airline verified successfully.');
        this.loadAirlines();
      });
    }
  }

  public openRejectModal(airline: Airline) {
    this.selectedAirline = airline;
    this.rejectionReason = '';
    this.showRejectModal = true;
  }

  public confirmReject() {
    this.showRejectModal = false;
    if (this.selectedAirline && this.rejectionReason) {
      this.airlineService.rejectAirline(this.selectedAirline.id, this.rejectionReason).subscribe(() => {
        this.toastService.success('Airline rejected successfully.');
        this.loadAirlines();
      });
    }
  }

  public openSuspendModal(airline: Airline) {
    this.selectedAirline = airline;
    this.suspensionReason = '';
    this.showSuspendModal = true;
  }

  public confirmSuspend() {
    this.showSuspendModal = false;
    if (this.selectedAirline && this.suspensionReason) {
      this.airlineService.suspendAirline(this.selectedAirline.id, this.suspensionReason).subscribe(() => {
        this.toastService.success('Airline suspended successfully.');
        this.loadAirlines();
      });
    }
  }
}
