import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterModule } from '@angular/router';
import { BookingService } from '../../../core/services/booking.service';
import { ToastService } from '../../../shared/components/toast/toast.service';
import { Booking } from '../../../core/models/interfaces';

@Component({
  selector: 'app-booking-confirmation',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './confirmation.component.html',
  styleUrl: './confirmation.component.css'
})
export class BookingConfirmationComponent implements OnInit {
  private route = inject(ActivatedRoute);
  private bookingService = inject(BookingService);
  private toastService = inject(ToastService);

  public booking: Booking | null = null;
  public barcodeBars: number[] = [];

  ngOnInit() {
    this.route.paramMap.subscribe(params => {
      const bookingId = params.get('id');
      if (bookingId) {
        this.bookingService.getBookingById(bookingId).subscribe(b => {
          if (b) {
            this.booking = b;
            this.generateBarcode();
          } else {
            this.toastService.error('E-ticket could not be loaded.');
          }
        });
      }
    });
  }

  private generateBarcode() {
    const barsCount = 35;
    const widths = [1, 2, 3, 4];
    const generated: number[] = [];
    for (let i = 0; i < barsCount; i++) {
      const idx = Math.floor(Math.random() * widths.length);
      generated.push(widths[idx]);
    }
    this.barcodeBars = generated;
  }

  public getFormattedDate(): string {
    if (!this.booking) return '';
    const d = new Date(this.booking.flight.date);
    return d.toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' });
  }

  public printTicket() {
    window.print();
  }
}
