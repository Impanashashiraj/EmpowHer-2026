import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReportService } from '../../../core/services/report.service';
import { BookingService } from '../../../core/services/booking.service';
import { ToastService } from '../../../shared/components/toast/toast.service';
import { LoadingSpinnerComponent } from '../../../shared/components/loading-spinner/loading-spinner.component';

@Component({
  selector: 'app-admin-reports',
  standalone: true,
  imports: [CommonModule, LoadingSpinnerComponent],
  templateUrl: './reports.component.html',
  styleUrl: './reports.component.css'
})
export class ReportsComponent implements OnInit {
  private reportService = inject(ReportService);
  private bookingService = inject(BookingService);
  private toastService = inject(ToastService);

  public summary: any = null;

  ngOnInit() {
    this.reportService.getReportsSummary().subscribe(data => {
      this.summary = data;
    });
  }

  public getSalesKeys(): string[] {
    return Object.keys(this.summary.airlineSales);
  }

  public getRouteKeys(): string[] {
    return Object.keys(this.summary.routeSales);
  }

  // Trigger DOM-level CSV export file download
  public exportReport() {
    this.bookingService.getBookings().subscribe(bookings => {
      if (bookings.length === 0) {
        this.toastService.warning('No records available for export.');
        return;
      }

      const flatData = bookings.map(b => ({
        Booking_ID: b.id,
        Reference: b.bookingReference,
        Passenger: `${b.passenger.firstName} ${b.passenger.lastName}`,
        Airline: b.flight.airline,
        Flight_Num: b.flight.flightNumber,
        From: b.flight.from,
        To: b.flight.to,
        Departure: b.flight.departure,
        Travel_Date: b.flight.date,
        Booking_Date: b.bookingDate,
        Price: b.price,
        Status: b.status,
        Payment_Mode: b.paymentMethod
      }));

      const csvContent = this.reportService.exportCSVReport(flatData);
      
      const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
      const link = document.createElement('a');
      const url = URL.createObjectURL(blob);
      
      link.setAttribute('href', url);
      link.setAttribute('download', `skybook_operations_report_${new Date().toISOString().split('T')[0]}.csv`);
      link.style.visibility = 'hidden';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);

      this.toastService.success('CSV Report exported successfully!');
    });
  }
}
