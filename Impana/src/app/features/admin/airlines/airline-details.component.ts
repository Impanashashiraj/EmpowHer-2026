import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, ActivatedRoute, Router } from '@angular/router';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule, FormsModule } from '@angular/forms';
import { AirlineService } from '../../../core/services/airline.service';
import { FlightService } from '../../../core/services/flight.service';
import { ToastService } from '../../../shared/components/toast/toast.service';
import { Airline, Flight, AirlineStatus } from '../../../core/models/interfaces';
import { ConfirmationModalComponent } from '../../../shared/components/confirmation-modal/confirmation-modal.component';
import { LoadingSpinnerComponent } from '../../../shared/components/loading-spinner/loading-spinner.component';

@Component({
  selector: 'app-airline-details',
  standalone: true,
  imports: [
    CommonModule, 
    RouterModule, 
    ReactiveFormsModule, 
    FormsModule, 
    ConfirmationModalComponent, 
    LoadingSpinnerComponent
  ],
  templateUrl: './airline-details.component.html',
  styleUrl: './airline-details.component.css'
})
export class AirlineDetailsComponent implements OnInit {
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private airlineService = inject(AirlineService);
  private flightService = inject(FlightService);
  private toastService = inject(ToastService);
  private fb = inject(FormBuilder);

  public airline: Airline | null = null;
  public flights: Flight[] = [];
  public infoForm!: FormGroup;

  // Modals States
  public showVerifyModal = false;
  public showRejectModal = false;
  public showSuspendModal = false;
  public rejectionReason = 'Incomplete documentation';
  public suspensionReason = 'License expired';

  ngOnInit() {
    this.infoForm = this.fb.group({
      subject: ['', [Validators.required, Validators.minLength(5)]],
      message: ['', [Validators.required, Validators.minLength(10)]]
    });

    this.route.paramMap.subscribe(params => {
      const id = params.get('id');
      if (id) {
        this.loadAirlineDetails(id);
      }
    });
  }

  private loadAirlineDetails(id: string) {
    this.airlineService.getAirlineById(id).subscribe(airline => {
      if (airline) {
        this.airline = airline;
        this.loadAirlineFlights(airline.name);
      } else {
        this.toastService.error('Airline not found in database.');
        this.router.navigate(['/admin/airlines']);
      }
    });
  }

  private loadAirlineFlights(airlineName: string) {
    this.flightService.getFlights().subscribe(list => {
      this.flights = list.filter(f => f.airline.toLowerCase() === airlineName.toLowerCase());
    });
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

  public mockDocAction(action: string, docName: string) {
    this.toastService.info(`${action} trigger for ${docName} checked.`);
  }

  // Request Info Handler
  public sendInfoRequest() {
    if (this.infoForm.invalid || !this.airline) return;

    this.airlineService.requestMoreInformation(this.airline.id, {
      subject: this.infoForm.value.subject,
      message: this.infoForm.value.message,
      documents: ''
    }).subscribe(() => {
      this.toastService.success('Information request sent successfully.');
      this.infoForm.reset();
    });
  }

  // Verification operations triggers
  public verify() {
    this.showVerifyModal = true;
  }

  public confirmVerify() {
    this.showVerifyModal = false;
    if (this.airline) {
      this.airlineService.verifyAirline(this.airline.id).subscribe(() => {
        this.toastService.success('Airline verified successfully.');
        this.loadAirlineDetails(this.airline!.id);
      });
    }
  }

  public reject() {
    this.rejectionReason = 'Incomplete documentation';
    this.showRejectModal = true;
  }

  public confirmReject() {
    this.showRejectModal = false;
    if (this.airline && this.rejectionReason) {
      this.airlineService.rejectAirline(this.airline.id, this.rejectionReason).subscribe(() => {
        this.toastService.success('Airline verification rejected.');
        this.loadAirlineDetails(this.airline!.id);
      });
    }
  }

  public suspend() {
    this.suspensionReason = 'License expired';
    this.showSuspendModal = true;
  }

  public confirmSuspend() {
    this.showSuspendModal = false;
    if (this.airline && this.suspensionReason) {
      this.airlineService.suspendAirline(this.airline.id, this.suspensionReason).subscribe(() => {
        this.toastService.success('Airline operations suspended.');
        this.loadAirlineDetails(this.airline!.id);
      });
    }
  }
}
