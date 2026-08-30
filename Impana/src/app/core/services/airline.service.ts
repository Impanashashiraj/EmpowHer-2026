import { Injectable, inject } from '@angular/core';
import { Observable, of, throwError } from 'rxjs';
import { delay, tap } from 'rxjs/operators';
import { Airline, AirlineStatus, AirlineDocument } from '../models/interfaces';
import { NotificationService } from './notification.service';
import { AuditLogService } from './audit-log.service';

@Injectable({
  providedIn: 'root',
})
export class AirlineService {
  private readonly AIRLINES_KEY = 'skybook_airlines';
  private notificationService = inject(NotificationService);
  private auditLogService = inject(AuditLogService);

  constructor() {
    this.initMockAirlines();
  }

  private initMockAirlines() {
    const saved = localStorage.getItem(this.AIRLINES_KEY);
    if (!saved) {
      const mockAirlines: Airline[] = [
        {
          id: 'AL001',
          name: 'IndiGo',
          code: '6E',
          country: 'India',
          email: 'operations@indigo.example',
          phone: '+91 99999 11111',
          registrationNumber: '6E-REG-2026',
          status: 'VERIFIED',
          registrationDate: '2026-01-15',
          flightCount: 8,
          documents: [
            { id: 'DOC001', name: 'Business Registration Certificate', status: 'VERIFIED', fileUrl: '#' },
            { id: 'DOC002', name: 'Air Operator Certificate', status: 'VERIFIED', fileUrl: '#' }
          ]
        },
        {
          id: 'AL002',
          name: 'Air India',
          code: 'AI',
          country: 'India',
          email: 'ops@airindia.example',
          phone: '+91 99999 22222',
          registrationNumber: 'AI-REG-2026',
          status: 'PENDING',
          registrationDate: '2026-08-20',
          flightCount: 4,
          documents: [
            { id: 'DOC003', name: 'Business Registration Certificate', status: 'PENDING', fileUrl: '#' },
            { id: 'DOC004', name: 'Air Operator Certificate', status: 'PENDING', fileUrl: '#' },
            { id: 'DOC005', name: 'Tax Registration', status: 'PENDING', fileUrl: '#' }
          ]
        },
        {
          id: 'AL003',
          name: 'SpiceJet',
          code: 'SG',
          country: 'India',
          email: 'support@spicejet.example',
          phone: '+91 99999 33333',
          registrationNumber: 'SG-REG-2026',
          status: 'VERIFIED',
          registrationDate: '2026-02-10',
          flightCount: 4,
          documents: [
            { id: 'DOC006', name: 'Business Registration Certificate', status: 'VERIFIED', fileUrl: '#' },
            { id: 'DOC007', name: 'Air Operator Certificate', status: 'VERIFIED', fileUrl: '#' }
          ]
        },
        {
          id: 'AL004',
          name: 'Vistara',
          code: 'UK',
          country: 'India',
          email: 'ops@vistara.example',
          phone: '+91 99999 44444',
          registrationNumber: 'UK-REG-2026',
          status: 'VERIFIED',
          registrationDate: '2026-03-05',
          flightCount: 4,
          documents: [
            { id: 'DOC008', name: 'Business Registration Certificate', status: 'VERIFIED', fileUrl: '#' }
          ]
        },
        {
          id: 'AL005',
          name: 'Akasa Air',
          code: 'QP',
          country: 'India',
          email: 'ops@akasa.example',
          phone: '+91 99999 55555',
          registrationNumber: 'QP-REG-2026',
          status: 'PENDING',
          registrationDate: '2026-08-24',
          flightCount: 2,
          documents: [
            { id: 'DOC009', name: 'Business Registration Certificate', status: 'PENDING', fileUrl: '#' }
          ]
        },
        {
          id: 'AL006',
          name: 'Star Air',
          code: 'S5',
          country: 'India',
          email: 'ops@starair.example',
          phone: '+91 99999 66666',
          registrationNumber: 'S5-REG-2026',
          status: 'SUSPENDED',
          registrationDate: '2026-04-12',
          flightCount: 0,
          documents: [
            { id: 'DOC010', name: 'Business Registration Certificate', status: 'VERIFIED', fileUrl: '#' }
          ]
        },
        {
          id: 'AL007',
          name: 'Alliance Air',
          code: '9I',
          country: 'India',
          email: 'ops@alliance.example',
          phone: '+91 99999 77777',
          registrationNumber: '9I-REG-2026',
          status: 'REJECTED',
          registrationDate: '2026-05-18',
          flightCount: 0,
          documents: [
            { id: 'DOC011', name: 'Air Operator Certificate', status: 'REJECTED', fileUrl: '#' }
          ]
        },
        {
          id: 'AL008',
          name: 'FlyBig',
          code: 'S9',
          country: 'India',
          email: 'ops@flybig.example',
          phone: '+91 99999 88888',
          registrationNumber: 'S9-REG-2026',
          status: 'VERIFIED',
          registrationDate: '2026-06-01',
          flightCount: 1,
          documents: [
            { id: 'DOC012', name: 'Business Registration Certificate', status: 'VERIFIED', fileUrl: '#' }
          ]
        },
        {
          id: 'AL009',
          name: 'IndiaOne Air',
          code: 'I1',
          country: 'India',
          email: 'ops@indiaone.example',
          phone: '+91 99999 99999',
          registrationNumber: 'I1-REG-2026',
          status: 'PENDING',
          registrationDate: '2026-08-28',
          flightCount: 0,
          documents: [
            { id: 'DOC013', name: 'Business Registration Certificate', status: 'PENDING', fileUrl: '#' }
          ]
        },
        {
          id: 'AL010',
          name: 'Zoom Air',
          code: 'ZO',
          country: 'India',
          email: 'ops@zoomair.example',
          phone: '+91 99999 00000',
          registrationNumber: 'ZO-REG-2026',
          status: 'SUSPENDED',
          registrationDate: '2026-05-30',
          flightCount: 0,
          documents: [
            { id: 'DOC014', name: 'Operating Certificate', status: 'VERIFIED', fileUrl: '#' }
          ]
        }
      ];
      localStorage.setItem(this.AIRLINES_KEY, JSON.stringify(mockAirlines));
    }
  }

  public getAirlines(): Observable<Airline[]> {
    const list = this.getAirlinesFromStorage();
    return of(list).pipe(delay(400));
  }

  public getAirlineById(id: string): Observable<Airline | undefined> {
    const airline = this.getAirlinesFromStorage().find(a => a.id === id);
    return of(airline).pipe(delay(300));
  }

  public verifyAirline(id: string): Observable<Airline> {
    const list = this.getAirlinesFromStorage();
    const idx = list.findIndex(a => a.id === id);
    if (idx === -1) return throwError(() => new Error('Airline not found'));

    const airline = list[idx];
    airline.status = 'VERIFIED';
    airline.documents.forEach(d => d.status = 'VERIFIED');

    list[idx] = airline;
    localStorage.setItem(this.AIRLINES_KEY, JSON.stringify(list));

    // Audit and notify
    this.auditLogService.log('AIRLINE_VERIFIED', airline.name, id, 'Airline verification completed.');
    this.notificationService.addNotification(
      'Airline Verification Approved',
      `Airline ${airline.name} (${airline.code}) has been verified successfully.`,
      'CONFIRMED',
      airline.name,
      'MEDIUM'
    );

    return of(airline).pipe(delay(500));
  }

  public rejectAirline(id: string, reason: string): Observable<Airline> {
    const list = this.getAirlinesFromStorage();
    const idx = list.findIndex(a => a.id === id);
    if (idx === -1) return throwError(() => new Error('Airline not found'));

    const airline = list[idx];
    airline.status = 'REJECTED';
    airline.documents.forEach(d => d.status = 'REJECTED');

    list[idx] = airline;
    localStorage.setItem(this.AIRLINES_KEY, JSON.stringify(list));

    // Audit and notify
    this.auditLogService.log('AIRLINE_REJECTED', airline.name, id, `Airline rejected. Reason: ${reason}`);
    this.notificationService.addNotification(
      'Airline Verification Rejected',
      `Airline ${airline.name} registration rejected: ${reason}`,
      'CANCELLED',
      airline.name,
      'HIGH'
    );

    return of(airline).pipe(delay(500));
  }

  public suspendAirline(id: string, reason: string): Observable<Airline> {
    const list = this.getAirlinesFromStorage();
    const idx = list.findIndex(a => a.id === id);
    if (idx === -1) return throwError(() => new Error('Airline not found'));

    const airline = list[idx];
    airline.status = 'SUSPENDED';

    list[idx] = airline;
    localStorage.setItem(this.AIRLINES_KEY, JSON.stringify(list));

    // Audit and notify
    this.auditLogService.log('AIRLINE_SUSPENDED', airline.name, id, `Airline suspended. Reason: ${reason}`);
    this.notificationService.addNotification(
      'Airline Suspended',
      `Airline ${airline.name} (${airline.code}) has been suspended: ${reason}`,
      'CANCELLED',
      airline.name,
      'CRITICAL'
    );

    return of(airline).pipe(delay(500));
  }

  public requestMoreInformation(id: string, request: { subject: string, message: string, documents: string }): Observable<boolean> {
    const list = this.getAirlinesFromStorage();
    const airline = list.find(a => a.id === id);
    if (!airline) return throwError(() => new Error('Airline not found'));

    // Audit and notify
    this.auditLogService.log('AIRLINE_INFO_REQUESTED', airline.name, id, `Information requested: ${request.subject}`);
    this.notificationService.addNotification(
      'Information Request Sent',
      `Information request sent to ${airline.name}: ${request.message}`,
      'REMINDER',
      airline.name,
      'LOW'
    );

    return of(true).pipe(delay(400));
  }

  private getAirlinesFromStorage(): Airline[] {
    const saved = localStorage.getItem(this.AIRLINES_KEY);
    return saved ? JSON.parse(saved) : [];
  }
}
