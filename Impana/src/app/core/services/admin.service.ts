import { Injectable, inject } from '@angular/core';
import { Observable, forkJoin, of } from 'rxjs';
import { delay, map } from 'rxjs/operators';
import { AirlineService } from './airline.service';
import { FlightService } from './flight.service';
import { BookingService } from './booking.service';
import { UserService } from './user.service';
import { NotificationService } from './notification.service';
import { ReportService } from './report.service';

@Injectable({
  providedIn: 'root',
})
export class AdminService {
  private airlineService = inject(AirlineService);
  private flightService = inject(FlightService);
  private bookingService = inject(BookingService);
  private userService = inject(UserService);
  private notificationService = inject(NotificationService);
  private reportService = inject(ReportService);

  public getDashboardStats(): Observable<any> {
    return forkJoin({
      airlines: this.airlineService.getAirlines(),
      flights: this.flightService.getFlights(),
      bookings: this.bookingService.getBookings(),
      users: this.userService.getUsers(),
      unreadNotifications: this.notificationService.getNotifications()
    }).pipe(
      delay(400),
      map(data => {
        const totalAirlines = data.airlines.length;
        const verifiedAirlines = data.airlines.filter(a => a.status === 'VERIFIED').length;
        const pendingAirlines = data.airlines.filter(a => a.status === 'PENDING').length;

        const totalFlights = data.flights.length;
        const activeFlights = data.flights.filter(f => f.status === 'SCHEDULED' || f.status === 'DELAYED').length;
        const pendingFlights = data.flights.filter(f => f.status === 'PENDING').length;

        const totalUsers = data.users.length;
        const totalBookings = data.bookings.length;

        const totalRevenue = data.bookings
          .filter(b => b.status === 'CONFIRMED' || b.status === 'COMPLETED')
          .reduce((sum, b) => sum + b.price, 0);

        const cancellationsCount = data.bookings.filter(b => b.status === 'CANCELLED').length;
        const unreadCount = data.unreadNotifications.filter(n => !n.isRead).length;

        return {
          totalAirlines,
          verifiedAirlines,
          pendingAirlines,
          totalFlights,
          activeFlights,
          pendingFlights,
          totalUsers,
          totalBookings,
          totalRevenue,
          cancellationsCount,
          unreadCount
        };
      })
    );
  }
}
