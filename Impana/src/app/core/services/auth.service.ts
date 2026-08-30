import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable, of, throwError } from 'rxjs';
import { delay, tap } from 'rxjs/operators';
import { User } from '../models/interfaces';

@Injectable({
  providedIn: 'root',
})
export class AuthService {
  private readonly USER_KEY = 'skybook_user';
  private currentUserSubject = new BehaviorSubject<User | null>(null);
  public currentUser$: Observable<User | null> = this.currentUserSubject.asObservable();

  constructor() {
    // Rehydrate user session from localStorage
    const savedUser = localStorage.getItem(this.USER_KEY);
    if (savedUser) {
      try {
        this.currentUserSubject.next(JSON.parse(savedUser));
      } catch (e) {
        localStorage.removeItem(this.USER_KEY);
      }
    }
  }

  public get currentUserValue(): User | null {
    return this.currentUserSubject.value;
  }

  public login(email: string, password: string): Observable<User> {
    if (!email || !password) {
      return throwError(() => new Error('Email and password are required'));
    }
    if (password.length < 6) {
      return throwError(() => new Error('Password must be at least 6 characters'));
    }

    const lowerEmail = email.toLowerCase();
    let role: 'USER' | 'ADMIN' | 'AIRLINE' = 'USER';
    let name = 'Impana Shashiraj';

    if (lowerEmail === 'admin@skybook.com') {
      if (password !== 'Admin@123') {
        return throwError(() => new Error('Invalid Administrator password'));
      }
      role = 'ADMIN';
      name = 'SkyBook Administrator';
    } else if (lowerEmail === 'user@skybook.com') {
      if (password !== 'User@123') {
        return throwError(() => new Error('Invalid User password'));
      }
      role = 'USER';
      name = 'Test User';
    }

    const mockUser: User = {
      id: role === 'ADMIN' ? 'ADM001' : 'USR001',
      email: lowerEmail,
      name,
      mobile: role === 'ADMIN' ? '9999999999' : '9876543210',
      address: role === 'ADMIN' ? 'SkyBook Corporate HQ' : '123 Sky Way, Bengaluru, Karnataka 560001',
      role
    };

    return of(mockUser).pipe(
      delay(1000),
      tap(user => {
        localStorage.setItem(this.USER_KEY, JSON.stringify(user));
        this.currentUserSubject.next(user);
      })
    );
  }

  public logout(): Observable<boolean> {
    localStorage.removeItem(this.USER_KEY);
    this.currentUserSubject.next(null);
    return of(true).pipe(delay(500));
  }

  public updateProfile(name: string, mobile: string, address: string): Observable<User> {
    const current = this.currentUserValue;
    if (!current) {
      return throwError(() => new Error('No user logged in'));
    }

    const updatedUser: User = {
      ...current,
      name,
      mobile,
      address
    };

    return of(updatedUser).pipe(
      delay(800),
      tap(user => {
        localStorage.setItem(this.USER_KEY, JSON.stringify(user));
        this.currentUserSubject.next(user);
      })
    );
  }
}
