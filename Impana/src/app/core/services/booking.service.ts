import { Injectable, inject } from '@angular/core';
import { Observable, of, throwError } from 'rxjs';
import { delay, tap } from 'rxjs/operators';
import { Booking, Flight, Passenger, BookingStatus } from '../models/interfaces';
import { NotificationService } from './notification.service';
import { AuditLogService } from './audit-log.service';
import { PaymentService } from './payment.service';

@Injectable({
  providedIn: 'root',
})
export class BookingService {
  private readonly BOOKINGS_KEY = 'skybook_bookings';
  private notificationService = inject(NotificationService);
  private auditLogService = inject(AuditLogService);
  private paymentService = inject(PaymentService);

  // Checkout State (Temporary storage during booking funnel)
  private selectedFlight: Flight | null = null;
  private passengers: Passenger[] = [];
  private searchCriteria: any = null;

  constructor() {
    this.initMockBookings();
  }

  // Populate localStorage with 20 mock bookings if empty
  private initMockBookings() {
    const saved = localStorage.getItem(this.BOOKINGS_KEY);
    if (!saved) {
      const mockBookings: Booking[] = [
        {
          id: 'BK-0001',
          bookingReference: 'ZXY98765',
          bookingDate: '2026-04-05',
          price: 4900,
          status: 'COMPLETED',
          paymentMethod: 'Credit Card',
          flight: {
            id: 'FL012',
            airline: 'Vistara',
            flightNumber: 'UK-953',
            from: 'BOM',
            fromCity: 'Mumbai',
            to: 'BLR',
            toCity: 'Bengaluru',
            departure: '17:30',
            arrival: '19:15',
            duration: '1h 45m',
            stops: 0,
            price: 4900,
            cabin: 'Economy',
            date: '2026-04-10',
            status: 'COMPLETED',
            aircraft: 'Airbus A320neo',
            baggage: { cabin: '7 kg', checkIn: '15 kg' }
          },
          passenger: {
            title: 'Mr',
            firstName: 'Impana',
            lastName: 'Shashiraj',
            dateOfBirth: '1998-05-12',
            mobileNumber: '9876543210',
            email: 'impana@skybook.com'
          }
        },
        {
          id: 'BK-0002',
          bookingReference: 'LMN45678',
          bookingDate: '2026-03-10',
          price: 4500,
          status: 'CANCELLED',
          paymentMethod: 'UPI',
          cancellationReason: 'Change of plans',
          cancellationDate: '2026-03-12',
          refundAmount: 3600,
          flight: {
            id: 'FL011',
            airline: 'IndiGo',
            flightNumber: '6E-442',
            from: 'DEL',
            fromCity: 'Delhi',
            to: 'BOM',
            toCity: 'Mumbai',
            departure: '10:00',
            arrival: '12:10',
            duration: '2h 10m',
            stops: 0,
            price: 4500,
            cabin: 'Economy',
            date: '2026-03-15',
            status: 'COMPLETED',
            aircraft: 'Airbus A321',
            baggage: { cabin: '7 kg', checkIn: '15 kg' }
          },
          passenger: {
            title: 'Mr',
            firstName: 'Impana',
            lastName: 'Shashiraj',
            dateOfBirth: '1998-05-12',
            mobileNumber: '9876543210',
            email: 'impana@skybook.com'
          }
        }
      ];

      // Add remaining 18 mock bookings to hit 20
      const airlines = ['IndiGo', 'Air India', 'Vistara', 'SpiceJet', 'Akasa Air'];
      const routes = [
        { from: 'DEL', fromCity: 'Delhi', to: 'BOM', toCity: 'Mumbai' },
        { from: 'BLR', fromCity: 'Bengaluru', to: 'DEL', toCity: 'Delhi' },
        { from: 'BOM', fromCity: 'Mumbai', to: 'BLR', toCity: 'Bengaluru' },
        { from: 'HYD', fromCity: 'Hyderabad', to: 'MAA', toCity: 'Chennai' },
        { from: 'CCU', fromCity: 'Kolkata', to: 'DEL', toCity: 'Delhi' }
      ];
      const names = [
        { first: 'Aarav', last: 'Sharma', email: 'aarav@example.com' },
        { first: 'Pooja', last: 'Patel', email: 'pooja@example.com' },
        { first: 'Vikram', last: 'Singh', email: 'vikram@example.com' },
        { first: 'Sneha', last: 'Rao', email: 'sneha@example.com' },
        { first: 'Karthik', last: 'Raja', email: 'karthik@example.com' },
        { first: 'Meera', last: 'Iyer', email: 'meera@example.com' },
        { first: 'Kabir', last: 'Mehta', email: 'kabir@example.com' },
        { first: 'Rohan', last: 'Gupta', email: 'rohan@example.com' },
        { first: 'Anjali', last: 'Nair', email: 'anjali@example.com' }
      ];

      for (let i = 3; i <= 20; i++) {
        const routeIdx = i % routes.length;
        const nameIdx = i % names.length;
        const airlineIdx = i % airlines.length;
        const price = 3000 + (i * 200);
        const ref = 'SB' + Math.random().toString(36).substring(2, 8).toUpperCase();
        
        mockBookings.push({
          id: `BK-${i.toString().padStart(4, '0')}`,
          bookingReference: ref,
          bookingDate: `2026-08-${(10 + (i % 20)).toString().padStart(2, '0')}`,
          price,
          status: i % 4 === 0 ? 'CANCELLED' : i % 5 === 0 ? 'COMPLETED' : 'CONFIRMED',
          paymentMethod: i % 3 === 0 ? 'Credit Card' : i % 3 === 1 ? 'UPI' : 'Net Banking',
          cancellationReason: i % 4 === 0 ? 'Change of travel plans' : undefined,
          cancellationDate: i % 4 === 0 ? `2026-08-${(12 + (i % 15)).toString().padStart(2, '0')}` : undefined,
          refundAmount: i % 4 === 0 ? Math.round(price * 0.8) : undefined,
          flight: {
            id: `FL0${i}`,
            airline: airlines[airlineIdx],
            flightNumber: `${airlines[airlineIdx].substring(0,2).toUpperCase()}-${100 + i}`,
            from: routes[routeIdx].from,
            fromCity: routes[routeIdx].fromCity,
            to: routes[routeIdx].to,
            toCity: routes[routeIdx].toCity,
            departure: '12:00',
            arrival: '14:15',
            duration: '2h 15m',
            stops: 0,
            price,
            cabin: 'Economy',
            date: '2026-05-20',
            status: 'SCHEDULED'
          },
          passenger: {
            title: 'Mr',
            firstName: names[nameIdx].first,
            lastName: names[nameIdx].last,
            dateOfBirth: '1995-04-12',
            mobileNumber: '9988776655',
            email: names[nameIdx].email
          }
        });
      }

      localStorage.setItem(this.BOOKINGS_KEY, JSON.stringify(mockBookings));
    }
  }

  // Active Flow State Getters & Setters
  public selectFlight(flight: Flight) {
    this.selectedFlight = flight;
  }

  public getSelectedFlight(): Flight | null {
    return this.selectedFlight;
  }

  public savePassengerDetails(passengers: Passenger[]) {
    this.passengers = passengers;
  }

  public getPassengerDetails(): Passenger[] {
    return this.passengers;
  }

  public setSearchCriteria(criteria: any) {
    this.searchCriteria = criteria;
  }

  public getSearchCriteria(): any {
    return this.searchCriteria;
  }

  // Booking Actions
  public createBooking(paymentMethod: string): Observable<Booking> {
    if (!this.selectedFlight || this.passengers.length === 0) {
      return throwError(() => new Error('Incomplete booking checkout details'));
    }

    const currentBookings = this.getBookingsFromStorage();
    const reference = 'SB' + Math.random().toString(36).substring(2, 8).toUpperCase();
    const id = 'BK-' + (currentBookings.length + 1).toString().padStart(4, '0');
    
    const newBooking: Booking = {
      id,
      bookingReference: reference,
      flight: { ...this.selectedFlight },
      passenger: { ...this.passengers[0] }, // Primary passenger
      status: 'CONFIRMED',
      price: this.selectedFlight.price,
      bookingDate: new Date().toISOString().split('T')[0],
      paymentMethod
    };

    currentBookings.unshift(newBooking); // Add to beginning
    localStorage.setItem(this.BOOKINGS_KEY, JSON.stringify(currentBookings));

    // Log the transaction
    this.paymentService.recordTransaction(
      id,
      `${newBooking.passenger.firstName} ${newBooking.passenger.lastName}`,
      newBooking.price,
      paymentMethod,
      'SUCCESS'
    );

    // Reset temporary flow state
    this.selectedFlight = null;
    this.passengers = [];

    // Trigger Notification alerts
    this.notificationService.addNotification(
      'Payment Successful',
      `Payment of ₹${newBooking.price.toLocaleString('en-IN')} successful via ${paymentMethod}.`,
      'PAYMENT',
      undefined,
      'LOW'
    );
    this.notificationService.addNotification(
      'Booking Confirmed',
      `Your booking ${newBooking.bookingReference} to ${newBooking.flight.toCity} is confirmed!`,
      'CONFIRMED',
      undefined,
      'MEDIUM'
    );

    return of(newBooking).pipe(delay(1500));
  }

  public getBookings(): Observable<Booking[]> {
    return of(this.getBookingsFromStorage()).pipe(delay(400));
  }

  public getBookingById(id: string): Observable<Booking | undefined> {
    const booking = this.getBookingsFromStorage().find(b => b.id === id);
    return of(booking).pipe(delay(300));
  }

  public calculateRefund(booking: Booking) {
    const bookingAmount = booking.price;
    const cancellationCharge = Math.round(bookingAmount * 0.2); // 20% penalty fee
    const refundAmount = bookingAmount - cancellationCharge;

    return {
      bookingAmount,
      cancellationCharge,
      refundAmount
    };
  }

  public cancelBooking(id: string, reason: string): Observable<Booking> {
    const currentBookings = this.getBookingsFromStorage();
    const bookingIdx = currentBookings.findIndex(b => b.id === id);

    if (bookingIdx === -1) {
      return throwError(() => new Error('Booking not found'));
    }

    const booking = currentBookings[bookingIdx];
    if (booking.status === 'CANCELLED') {
      return throwError(() => new Error('Booking is already cancelled'));
    }

    const { refundAmount } = this.calculateRefund(booking);

    // Update Booking Status
    const updatedBooking: Booking = {
      ...booking,
      status: 'CANCELLED',
      cancellationReason: reason,
      cancellationDate: new Date().toISOString().split('T')[0],
      refundAmount
    };

    currentBookings[bookingIdx] = updatedBooking;
    localStorage.setItem(this.BOOKINGS_KEY, JSON.stringify(currentBookings));

    // Record audit logs
    this.auditLogService.log('BOOKING_CANCELLED', booking.bookingReference, id, `Booking cancelled. Refund: ₹${refundAmount}. Reason: ${reason}`);

    // Update payment record to refunded status
    this.paymentService.refundTransaction(id);

    // Send notifications
    this.notificationService.addNotification(
      'Booking Cancelled',
      `Your booking ${booking.bookingReference} has been successfully cancelled.`,
      'CANCELLED',
      undefined,
      'HIGH'
    );
    this.notificationService.addNotification(
      'Refund Initiated',
      `A refund of ₹${refundAmount.toLocaleString('en-IN')} has been initiated for booking ${booking.bookingReference}.`,
      'REFUND',
      undefined,
      'MEDIUM'
    );

    return of(updatedBooking).pipe(delay(1000));
  }

  private getBookingsFromStorage(): Booking[] {
    const saved = localStorage.getItem(this.BOOKINGS_KEY);
    return saved ? JSON.parse(saved) : [];
  }
}
