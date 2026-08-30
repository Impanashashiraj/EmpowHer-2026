import { Injectable, inject } from '@angular/core';
import { Observable, of, throwError } from 'rxjs';
import { delay, map, tap } from 'rxjs/operators';
import { Flight, Airport, FlightStatus } from '../models/interfaces';
import { NotificationService } from './notification.service';
import { AuditLogService } from './audit-log.service';

@Injectable({
  providedIn: 'root',
})
export class FlightService {
  private readonly FLIGHTS_KEY = 'skybook_flights';
  private readonly AIRLINES_KEY = 'skybook_airlines';
  private notificationService = inject(NotificationService);
  private auditLogService = inject(AuditLogService);

  private readonly airports: Airport[] = [
    { code: 'BLR', city: 'Bengaluru', name: 'Kempegowda International Airport' },
    { code: 'DEL', city: 'Delhi', name: 'Indira Gandhi International Airport' },
    { code: 'BOM', city: 'Mumbai', name: 'Chhatrapati Shivaji Maharaj International Airport' },
    { code: 'MAA', city: 'Chennai', name: 'Chennai International Airport' },
    { code: 'CCU', city: 'Kolkata', name: 'Netaji Subhash Chandra Bose Airport' },
    { code: 'HYD', city: 'Hyderabad', name: 'Rajiv Gandhi International Airport' },
    { code: 'GOI', city: 'Goa', name: 'Manohar International Airport Mopa' },
    { code: 'PNQ', city: 'Pune', name: 'Pune International Airport' },
    { code: 'COK', city: 'Kochi', name: 'Cochin International Airport' }
  ];

  constructor() {
    this.initMockFlights();
  }

  private initMockFlights() {
    const saved = localStorage.getItem(this.FLIGHTS_KEY);
    if (!saved) {
      const mockFlights: Flight[] = [
        {
          id: 'FL001',
          airline: 'IndiGo',
          flightNumber: '6E-1234',
          from: 'BLR',
          fromCity: 'Bengaluru',
          to: 'DEL',
          toCity: 'Delhi',
          departure: '08:30',
          arrival: '11:10',
          duration: '2h 40m',
          stops: 0,
          price: 5200,
          cabin: 'Economy',
          date: '2026-05-20',
          status: 'SCHEDULED',
          aircraft: 'Airbus A320neo',
          amenities: ['Pre-booked Meals', 'Extra Legroom Available', 'USB Charger'],
          baggage: { cabin: '7 kg', checkIn: '15 kg' }
        },
        {
          id: 'FL002',
          airline: 'Air India',
          flightNumber: 'AI-456',
          from: 'BLR',
          fromCity: 'Bengaluru',
          to: 'DEL',
          toCity: 'Delhi',
          departure: '09:15',
          arrival: '12:00',
          duration: '2h 45m',
          stops: 0,
          price: 6000,
          cabin: 'Economy',
          date: '2026-05-20',
          status: 'SCHEDULED',
          aircraft: 'Boeing 787 Dreamliner',
          amenities: ['Free Hot Meals', 'In-seat Screen', 'USB Charger', 'Pillow & Blanket'],
          baggage: { cabin: '8 kg', checkIn: '25 kg' }
        },
        {
          id: 'FL003',
          airline: 'Vistara',
          flightNumber: 'UK-789',
          from: 'BLR',
          fromCity: 'Bengaluru',
          to: 'DEL',
          toCity: 'Delhi',
          departure: '07:00',
          arrival: '09:35',
          duration: '2h 35m',
          stops: 0,
          price: 6100,
          cabin: 'Economy',
          date: '2026-05-20',
          status: 'SCHEDULED',
          aircraft: 'Airbus A321neo',
          amenities: ['Gourmet Meals', 'Extra Legroom', 'USB Charger', 'Wi-Fi Streaming'],
          baggage: { cabin: '7 kg', checkIn: '15 kg' }
        },
        {
          id: 'FL004',
          airline: 'SpiceJet',
          flightNumber: 'SG-223',
          from: 'BLR',
          fromCity: 'Bengaluru',
          to: 'DEL',
          toCity: 'Delhi',
          departure: '14:20',
          arrival: '17:05',
          duration: '2h 45m',
          stops: 0,
          price: 4800,
          cabin: 'Economy',
          date: '2026-05-20',
          status: 'SCHEDULED',
          aircraft: 'Boeing 737 Max 8',
          amenities: ['SpiceMax Extra Space', 'Buy Meals Onboard'],
          baggage: { cabin: '7 kg', checkIn: '15 kg' }
        },
        {
          id: 'FL005',
          airline: 'Akasa Air',
          flightNumber: 'QP-1102',
          from: 'BLR',
          fromCity: 'Bengaluru',
          to: 'DEL',
          toCity: 'Delhi',
          departure: '16:00',
          arrival: '18:40',
          duration: '2h 40m',
          stops: 0,
          price: 4950,
          cabin: 'Economy',
          date: '2026-05-20',
          status: 'SCHEDULED',
          aircraft: 'Boeing 737 Max 8',
          amenities: ['USB Charger', 'Pre-booked Refreshments'],
          baggage: { cabin: '7 kg', checkIn: '15 kg' }
        },
        {
          id: 'FL006',
          airline: 'Vistara',
          flightNumber: 'UK-789',
          from: 'BLR',
          fromCity: 'Bengaluru',
          to: 'DEL',
          toCity: 'Delhi',
          departure: '07:00',
          arrival: '09:35',
          duration: '2h 35m',
          stops: 0,
          price: 18500,
          cabin: 'Business',
          date: '2026-05-20',
          status: 'SCHEDULED',
          aircraft: 'Airbus A321neo',
          amenities: ['Luxury Recliner', 'Multi-course Gourmet Meals', 'Lounge Access', 'Priority Baggage'],
          baggage: { cabin: '10 kg', checkIn: '35 kg' }
        },
        {
          id: 'FL007',
          airline: 'Air India',
          flightNumber: 'AI-803',
          from: 'DEL',
          fromCity: 'Delhi',
          to: 'BOM',
          toCity: 'Mumbai',
          departure: '06:15',
          arrival: '08:30',
          duration: '2h 15m',
          stops: 0,
          price: 5400,
          cabin: 'Economy',
          date: '2026-05-20',
          status: 'SCHEDULED',
          aircraft: 'Airbus A320neo',
          amenities: ['Complimentary Meal', 'USB Port'],
          baggage: { cabin: '8 kg', checkIn: '25 kg' }
        },
        {
          id: 'FL008',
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
          date: '2026-05-20',
          status: 'SCHEDULED',
          aircraft: 'Airbus A321',
          amenities: ['Buy Meals Onboard'],
          baggage: { cabin: '7 kg', checkIn: '15 kg' }
        },
        {
          id: 'FL009',
          airline: 'IndiGo',
          flightNumber: '6E-551',
          from: 'DEL',
          fromCity: 'Delhi',
          to: 'BOM',
          toCity: 'Mumbai',
          departure: '18:15',
          arrival: '20:30',
          duration: '2h 15m',
          stops: 0,
          price: 4600,
          cabin: 'Economy',
          date: '2026-05-20',
          status: 'DELAYED',
          aircraft: 'Airbus A320',
          amenities: ['Pre-booked Meals'],
          baggage: { cabin: '7 kg', checkIn: '15 kg' }
        },
        {
          id: 'FL010',
          airline: 'Vistara',
          flightNumber: 'UK-851',
          from: 'BOM',
          fromCity: 'Mumbai',
          to: 'BLR',
          toCity: 'Bengaluru',
          departure: '12:00',
          arrival: '13:45',
          duration: '1h 45m',
          stops: 0,
          price: 4900,
          cabin: 'Economy',
          date: '2026-05-20',
          status: 'SCHEDULED',
          aircraft: 'Airbus A320neo',
          amenities: ['Gourmet Meals', 'USB Charger'],
          baggage: { cabin: '7 kg', checkIn: '15 kg' }
        },
        {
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
        {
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
        {
          id: 'FL013',
          airline: 'IndiGo',
          flightNumber: '6E-678',
          from: 'DEL',
          fromCity: 'Delhi',
          to: 'BLR',
          toCity: 'Bengaluru',
          departure: '19:00',
          arrival: '21:45',
          duration: '2h 45m',
          stops: 0,
          price: 5100,
          cabin: 'Economy',
          date: '2026-05-20',
          status: 'SCHEDULED',
          aircraft: 'Airbus A320',
          amenities: ['Pre-booked Meals'],
          baggage: { cabin: '7 kg', checkIn: '15 kg' }
        },
        // Additional mock flights to hit the 20-flights target and mock pending verification requests
        {
          id: 'FL014',
          airline: 'Air India',
          flightNumber: 'AI-901',
          from: 'DEL',
          fromCity: 'Delhi',
          to: 'BOM',
          toCity: 'Mumbai',
          departure: '14:00',
          arrival: '16:15',
          duration: '2h 15m',
          stops: 0,
          price: 5800,
          cabin: 'Economy',
          date: '2026-05-20',
          status: 'PENDING',
          aircraft: 'Airbus A320neo',
          amenities: ['Free Hot Meals', 'USB Port'],
          baggage: { cabin: '8 kg', checkIn: '25 kg' }
        },
        {
          id: 'FL015',
          airline: 'IndiGo',
          flightNumber: '6E-502',
          from: 'BOM',
          fromCity: 'Mumbai',
          to: 'BLR',
          toCity: 'Bengaluru',
          departure: '21:30',
          arrival: '23:15',
          duration: '1h 45m',
          stops: 0,
          price: 4300,
          cabin: 'Economy',
          date: '2026-05-20',
          status: 'PENDING',
          aircraft: 'Airbus A320',
          amenities: ['Buy Meals Onboard'],
          baggage: { cabin: '7 kg', checkIn: '15 kg' }
        },
        {
          id: 'FL016',
          airline: 'Vistara',
          flightNumber: 'UK-882',
          from: 'BLR',
          fromCity: 'Bengaluru',
          to: 'HYD',
          toCity: 'Hyderabad',
          departure: '11:15',
          arrival: '12:20',
          duration: '1h 05m',
          stops: 0,
          price: 3600,
          cabin: 'Economy',
          date: '2026-05-20',
          status: 'PENDING',
          aircraft: 'Airbus A320neo',
          amenities: ['Gourmet Meals', 'USB Charger'],
          baggage: { cabin: '7 kg', checkIn: '15 kg' }
        },
        {
          id: 'FL017',
          airline: 'Akasa Air',
          flightNumber: 'QP-301',
          from: 'HYD',
          fromCity: 'Hyderabad',
          to: 'MAA',
          toCity: 'Chennai',
          departure: '08:45',
          arrival: '10:00',
          duration: '1h 15m',
          stops: 0,
          price: 2900,
          cabin: 'Economy',
          date: '2026-05-20',
          status: 'PENDING',
          aircraft: 'Boeing 737 Max 8',
          amenities: ['USB Charger'],
          baggage: { cabin: '7 kg', checkIn: '15 kg' }
        },
        {
          id: 'FL018',
          airline: 'IndiGo',
          flightNumber: '6E-902',
          from: 'MAA',
          fromCity: 'Chennai',
          to: 'CCU',
          toCity: 'Kolkata',
          departure: '15:15',
          arrival: '17:35',
          duration: '2h 20m',
          stops: 0,
          price: 5500,
          cabin: 'Economy',
          date: '2026-05-20',
          status: 'SCHEDULED',
          aircraft: 'Airbus A320',
          baggage: { cabin: '7 kg', checkIn: '15 kg' }
        },
        {
          id: 'FL019',
          airline: 'Air India',
          flightNumber: 'AI-282',
          from: 'CCU',
          fromCity: 'Kolkata',
          to: 'DEL',
          toCity: 'Delhi',
          departure: '20:30',
          arrival: '22:50',
          duration: '2h 20m',
          stops: 0,
          price: 5900,
          cabin: 'Economy',
          date: '2026-05-20',
          status: 'SCHEDULED',
          aircraft: 'Airbus A321',
          baggage: { cabin: '8 kg', checkIn: '25 kg' }
        },
        {
          id: 'FL020',
          airline: 'SpiceJet',
          flightNumber: 'SG-491',
          from: 'BOM',
          fromCity: 'Mumbai',
          to: 'GOI',
          toCity: 'Goa',
          departure: '13:00',
          arrival: '14:15',
          duration: '1h 15m',
          stops: 0,
          price: 3800,
          cabin: 'Economy',
          date: '2026-05-20',
          status: 'SCHEDULED',
          aircraft: 'Boeing 737',
          baggage: { cabin: '7 kg', checkIn: '15 kg' }
        }
      ];
      localStorage.setItem(this.FLIGHTS_KEY, JSON.stringify(mockFlights));
    }
  }

  public getAirports(): Observable<Airport[]> {
    return of(this.airports);
  }

  public getFlights(): Observable<Flight[]> {
    const list = this.getFlightsFromStorage();
    return of(list).pipe(delay(300));
  }

  public getFlightById(id: string): Observable<Flight | undefined> {
    const flight = this.getFlightsFromStorage().find(f => f.id === id);
    return of(flight).pipe(delay(300));
  }

  // Searches and maps flights matching search parameters.
  // Locks query to SCHEDULED or DELAYED statuses and VERIFIED airlines.
  public searchFlights(
    from: string,
    to: string,
    date: string,
    cabin: string = 'Economy'
  ): Observable<Flight[]> {
    return of(this.getFlightsFromStorage()).pipe(
      delay(1000), // Simulate API latency
      map(flightList => {
        // Load verified airlines list to restrict unregistered routes
        const airlinesSaved = localStorage.getItem(this.AIRLINES_KEY);
        const verifiedAirlines: string[] = airlinesSaved 
          ? JSON.parse(airlinesSaved).filter((a: any) => a.status === 'VERIFIED').map((a: any) => a.name)
          : ['IndiGo', 'Air India', 'SpiceJet', 'Vistara', 'Akasa Air']; // Fallback

        return flightList.filter(f => {
          const fromMatch = f.from.toLowerCase() === from.toLowerCase() || f.fromCity.toLowerCase() === from.toLowerCase();
          const toMatch = f.to.toLowerCase() === to.toLowerCase() || f.toCity.toLowerCase() === to.toLowerCase();
          const cabinMatch = f.cabin.toLowerCase() === cabin.toLowerCase();
          const activeStatus = f.status === 'SCHEDULED' || f.status === 'DELAYED';
          const verifiedAirlineMatch = verifiedAirlines.includes(f.airline);
          
          return fromMatch && toMatch && cabinMatch && activeStatus && verifiedAirlineMatch;
        });
      })
    );
  }

  // Get popular flight route shortcuts
  public getPopularRoutes(): Observable<{from: string, fromCity: string, to: string, toCity: string, price: number}[]> {
    return of([
      { from: 'BLR', fromCity: 'Bengaluru', to: 'DEL', toCity: 'Delhi', price: 5200 },
      { from: 'DEL', fromCity: 'Delhi', to: 'BOM', toCity: 'Mumbai', price: 4500 },
      { from: 'BOM', fromCity: 'Mumbai', to: 'BLR', toCity: 'Bengaluru', price: 4900 },
      { from: 'DEL', fromCity: 'Delhi', to: 'BLR', toCity: 'Bengaluru', price: 5100 }
    ]);
  }

  // Admin approval operations
  public approveFlight(id: string): Observable<Flight> {
    const list = this.getFlightsFromStorage();
    const idx = list.findIndex(f => f.id === id);
    if (idx === -1) return throwError(() => new Error('Flight not found'));

    const flight = list[idx];
    flight.status = 'SCHEDULED';
    list[idx] = flight;
    localStorage.setItem(this.FLIGHTS_KEY, JSON.stringify(list));

    this.auditLogService.log('FLIGHT_APPROVED', flight.flightNumber, id, `Flight ${flight.airline} ${flight.flightNumber} schedule approved.`);
    this.notificationService.addNotification(
      'Flight Approved',
      `Flight ${flight.airline} ${flight.flightNumber} has been scheduled for operation.`,
      'CONFIRMED',
      flight.airline,
      'MEDIUM'
    );

    return of(flight).pipe(delay(400));
  }

  public rejectFlight(id: string, reason: string): Observable<Flight> {
    const list = this.getFlightsFromStorage();
    const idx = list.findIndex(f => f.id === id);
    if (idx === -1) return throwError(() => new Error('Flight not found'));

    const flight = list[idx];
    flight.status = 'CANCELLED';
    list[idx] = flight;
    localStorage.setItem(this.FLIGHTS_KEY, JSON.stringify(list));

    this.auditLogService.log('FLIGHT_REJECTED', flight.flightNumber, id, `Flight rejected. Reason: ${reason}`);
    this.notificationService.addNotification(
      'Flight Rejected',
      `Flight submission ${flight.airline} ${flight.flightNumber} rejected: ${reason}`,
      'CANCELLED',
      flight.airline,
      'HIGH'
    );

    return of(flight).pipe(delay(400));
  }

  public updateFlightStatus(id: string, status: FlightStatus): Observable<Flight> {
    const list = this.getFlightsFromStorage();
    const idx = list.findIndex(f => f.id === id);
    if (idx === -1) return throwError(() => new Error('Flight not found'));

    const flight = list[idx];
    const oldStatus = flight.status;
    flight.status = status;
    list[idx] = flight;
    localStorage.setItem(this.FLIGHTS_KEY, JSON.stringify(list));

    this.auditLogService.log('FLIGHT_STATUS_UPDATED', flight.flightNumber, id, `Status changed from ${oldStatus} to ${status}.`);
    this.notificationService.addNotification(
      'Flight Status Alert',
      `Flight ${flight.airline} ${flight.flightNumber} status is now ${status}.`,
      status === 'CANCELLED' ? 'CANCELLED' : 'REMINDER',
      flight.airline,
      status === 'CANCELLED' ? 'CRITICAL' : 'MEDIUM'
    );

    return of(flight).pipe(delay(300));
  }

  public requestScheduleChange(id: string, newDeparture: string, newArrival: string, reason: string): Observable<Flight> {
    const list = this.getFlightsFromStorage();
    const idx = list.findIndex(f => f.id === id);
    if (idx === -1) return throwError(() => new Error('Flight not found'));

    const flight = list[idx];
    const oldDep = flight.departure;
    flight.departure = newDeparture;
    flight.arrival = newArrival;
    flight.status = 'DELAYED';
    list[idx] = flight;
    localStorage.setItem(this.FLIGHTS_KEY, JSON.stringify(list));

    this.auditLogService.log('FLIGHT_SCHEDULE_CHANGED', flight.flightNumber, id, `Departure shifted from ${oldDep} to ${newDeparture}. Reason: ${reason}`);
    this.notificationService.addNotification(
      'Schedule Change Approved',
      `Flight ${flight.airline} ${flight.flightNumber} rescheduled: ${oldDep} → ${newDeparture}`,
      'REMINDER',
      flight.airline,
      'HIGH'
    );

    return of(flight).pipe(delay(400));
  }

  private getFlightsFromStorage(): Flight[] {
    const saved = localStorage.getItem(this.FLIGHTS_KEY);
    return saved ? JSON.parse(saved) : [];
  }
}
