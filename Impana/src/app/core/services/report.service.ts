import { Injectable, inject } from '@angular/core';
import { Observable, of } from 'rxjs';
import { delay, map } from 'rxjs/operators';
import { BookingService } from './booking.service';
import { AirlineService } from './airline.service';
import { FlightService } from './flight.service';

@Injectable({
  providedIn: 'root',
})
export class ReportService {
  private bookingService = inject(BookingService);
  private airlineService = inject(AirlineService);
  private flightService = inject(FlightService);

  public getReportsSummary(): Observable<any> {
    return this.bookingService.getBookings().pipe(
      delay(400),
      map(bookings => {
        const totalBookings = bookings.length;
        const totalRevenue = bookings
          .filter(b => b.status === 'CONFIRMED' || b.status === 'COMPLETED')
          .reduce((sum, b) => sum + b.price, 0);

        const totalRefunds = bookings
          .filter(b => b.status === 'CANCELLED')
          .reduce((sum, b) => sum + (b.refundAmount || 0), 0);

        const cancelledCount = bookings.filter(b => b.status === 'CANCELLED').length;
        const cancellationRate = totalBookings > 0 ? Math.round((cancelledCount / totalBookings) * 100) : 0;

        // Group by airline
        const airlineSales: Record<string, number> = {};
        const routeSales: Record<string, number> = {};

        bookings.forEach(b => {
          const airline = b.flight.airline;
          airlineSales[airline] = (airlineSales[airline] || 0) + b.price;

          const route = `${b.flight.from} → ${b.flight.to}`;
          routeSales[route] = (routeSales[route] || 0) + 1;
        });

        // Find popular airline
        let popularAirline = 'N/A';
        let maxSales = 0;
        Object.entries(airlineSales).forEach(([airline, sales]) => {
          if (sales > maxSales) {
            maxSales = sales;
            popularAirline = airline;
          }
        });

        // Find popular route
        let popularRoute = 'N/A';
        let maxCount = 0;
        Object.entries(routeSales).forEach(([route, count]) => {
          if (count > maxCount) {
            maxCount = count;
            popularRoute = route;
          }
        });

        return {
          totalBookings,
          totalRevenue,
          totalRefunds,
          cancellationRate,
          popularAirline,
          popularRoute,
          airlineSales,
          routeSales
        };
      })
    );
  }

  public exportCSVReport(data: any[]): string {
    if (data.length === 0) return '';
    const headers = Object.keys(data[0]).join(',');
    const rows = data.map(item => 
      Object.values(item).map(val => {
        const strVal = String(val);
        return strVal.includes(',') ? `"${strVal}"` : strVal;
      }).join(',')
    );
    return [headers, ...rows].join('\n');
  }
}
