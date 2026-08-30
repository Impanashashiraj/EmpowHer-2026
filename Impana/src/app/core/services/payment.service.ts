import { Injectable } from '@angular/core';
import { Observable, of } from 'rxjs';
import { delay } from 'rxjs/operators';
import { Transaction, TransactionStatus } from '../models/interfaces';

@Injectable({
  providedIn: 'root',
})
export class PaymentService {
  private readonly PAYMENTS_KEY = 'skybook_payments';

  constructor() {
    this.initMockPayments();
  }

  private initMockPayments() {
    const saved = localStorage.getItem(this.PAYMENTS_KEY);
    if (!saved) {
      const mockPayments: Transaction[] = [
        { id: 'TXN1001', bookingId: 'BK-0001', passengerName: 'Impana Shashiraj', amount: 4900, paymentMethod: 'Credit Card', date: '2026-04-05', status: 'SUCCESS' },
        { id: 'TXN1002', bookingId: 'BK-0002', passengerName: 'Impana Shashiraj', amount: 4500, paymentMethod: 'UPI', date: '2026-03-10', status: 'REFUNDED' },
        { id: 'TXN1003', bookingId: 'BK-0003', passengerName: 'Aarav Sharma', amount: 5200, paymentMethod: 'Net Banking', date: '2026-08-15', status: 'SUCCESS' },
        { id: 'TXN1004', bookingId: 'BK-0004', passengerName: 'Pooja Patel', amount: 6000, paymentMethod: 'Credit Card', date: '2026-08-18', status: 'SUCCESS' },
        { id: 'TXN1005', bookingId: 'BK-0005', passengerName: 'Vikram Singh', amount: 6100, paymentMethod: 'UPI', date: '2026-08-19', status: 'FAILED' }
      ];
      localStorage.setItem(this.PAYMENTS_KEY, JSON.stringify(mockPayments));
    }
  }

  public getTransactions(): Observable<Transaction[]> {
    const list = this.getTransactionsFromStorage();
    return of(list).pipe(delay(300));
  }

  public recordTransaction(
    bookingId: string,
    passengerName: string,
    amount: number,
    paymentMethod: string,
    status: TransactionStatus
  ): void {
    const list = this.getTransactionsFromStorage();
    const id = 'TXN' + Math.floor(1000 + Math.random() * 9000);
    const newTxn: Transaction = {
      id,
      bookingId,
      passengerName,
      amount,
      paymentMethod,
      date: new Date().toISOString().split('T')[0],
      status
    };
    list.unshift(newTxn);
    localStorage.setItem(this.PAYMENTS_KEY, JSON.stringify(list));
  }

  public refundTransaction(bookingId: string): void {
    const list = this.getTransactionsFromStorage();
    const idx = list.findIndex(t => t.bookingId === bookingId && t.status === 'SUCCESS');
    if (idx !== -1) {
      list[idx].status = 'REFUNDED';
      localStorage.setItem(this.PAYMENTS_KEY, JSON.stringify(list));
    }
  }

  private getTransactionsFromStorage(): Transaction[] {
    const saved = localStorage.getItem(this.PAYMENTS_KEY);
    return saved ? JSON.parse(saved) : [];
  }
}
