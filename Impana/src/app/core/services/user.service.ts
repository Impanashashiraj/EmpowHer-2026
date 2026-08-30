import { Injectable, inject } from '@angular/core';
import { Observable, of, throwError } from 'rxjs';
import { delay } from 'rxjs/operators';
import { User } from '../models/interfaces';
import { AuditLogService } from './audit-log.service';

@Injectable({
  providedIn: 'root',
})
export class UserService {
  private readonly USERS_KEY = 'skybook_users';
  private auditLogService = inject(AuditLogService);

  constructor() {
    this.initMockUsers();
  }

  private initMockUsers() {
    const saved = localStorage.getItem(this.USERS_KEY);
    if (!saved) {
      const mockUsers: User[] = [
        { id: 'USR001', name: 'Impana Shashiraj', email: 'impana@skybook.com', mobile: '9876543210', address: '123 Sky Way, Bengaluru', role: 'USER', status: 'ACTIVE' },
        { id: 'USR002', name: 'Aarav Sharma', email: 'aarav@example.com', mobile: '9988776655', address: 'Connaught Place, Delhi', role: 'USER', status: 'ACTIVE' },
        { id: 'USR003', name: 'Pooja Patel', email: 'pooja@example.com', mobile: '8877665544', address: 'Andheri West, Mumbai', role: 'USER', status: 'ACTIVE' },
        { id: 'USR004', name: 'Vikram Singh', email: 'vikram@example.com', mobile: '7766554433', address: 'Salt Lake City, Kolkata', role: 'USER', status: 'ACTIVE' },
        { id: 'USR005', name: 'Sneha Rao', email: 'sneha@example.com', mobile: '6655443322', address: 'Hitech City, Hyderabad', role: 'USER', status: 'ACTIVE' },
        { id: 'USR006', name: 'Karthik Raja', email: 'karthik@example.com', mobile: '9123456780', address: 'T Nagar, Chennai', role: 'USER', status: 'BLOCKED' },
        { id: 'USR007', name: 'Meera Iyer', email: 'meera@example.com', mobile: '9234567891', address: 'Indiranagar, Bengaluru', role: 'USER', status: 'ACTIVE' },
        { id: 'USR008', name: 'Kabir Mehta', email: 'kabir@example.com', mobile: '9345678902', address: 'Juhu Scheme, Mumbai', role: 'USER', status: 'INACTIVE' },
        { id: 'USR009', name: 'Rohan Gupta', email: 'rohan@example.com', mobile: '9456789013', address: 'Dwarka Sector 12, Delhi', role: 'USER', status: 'ACTIVE' },
        { id: 'USR010', name: 'Anjali Nair', email: 'anjali@example.com', mobile: '9567890124', address: 'Panampilly Nagar, Kochi', role: 'USER', status: 'ACTIVE' }
      ];
      localStorage.setItem(this.USERS_KEY, JSON.stringify(mockUsers));
    }
  }

  public getUsers(): Observable<User[]> {
    const list = this.getUsersFromStorage();
    return of(list).pipe(delay(300));
  }

  public blockUser(id: string): Observable<User> {
    const list = this.getUsersFromStorage();
    const idx = list.findIndex(u => u.id === id);
    if (idx === -1) return throwError(() => new Error('User not found'));

    const user = list[idx];
    user.status = 'BLOCKED';
    list[idx] = user;
    localStorage.setItem(this.USERS_KEY, JSON.stringify(list));

    this.auditLogService.log('USER_BLOCKED', user.email, id, 'User account was suspended by administrator.');

    return of(user).pipe(delay(400));
  }

  public unblockUser(id: string): Observable<User> {
    const list = this.getUsersFromStorage();
    const idx = list.findIndex(u => u.id === id);
    if (idx === -1) return throwError(() => new Error('User not found'));

    const user = list[idx];
    user.status = 'ACTIVE';
    list[idx] = user;
    localStorage.setItem(this.USERS_KEY, JSON.stringify(list));

    this.auditLogService.log('USER_UNBLOCKED', user.email, id, 'User account was reactivated.');

    return of(user).pipe(delay(400));
  }

  private getUsersFromStorage(): User[] {
    const saved = localStorage.getItem(this.USERS_KEY);
    return saved ? JSON.parse(saved) : [];
  }
}
