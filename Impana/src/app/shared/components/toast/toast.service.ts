import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';

export interface ToastMessage {
  id: number;
  message: string;
  type: 'success' | 'error' | 'warning' | 'info';
  duration: number;
}

@Injectable({
  providedIn: 'root',
})
export class ToastService {
  private toastsSubject = new BehaviorSubject<ToastMessage[]>([]);
  public toasts$: Observable<ToastMessage[]> = this.toastsSubject.asObservable();
  private nextId = 0;

  public show(
    message: string,
    type: 'success' | 'error' | 'warning' | 'info' = 'success',
    duration = 4000
  ): void {
    const id = this.nextId++;
    const newToast: ToastMessage = { id, message, type, duration };
    const current = this.toastsSubject.value;

    this.toastsSubject.next([...current, newToast]);

    // Auto-dismiss after duration
    setTimeout(() => {
      this.remove(id);
    }, duration);
  }

  public success(message: string, duration?: number): void {
    this.show(message, 'success', duration);
  }

  public error(message: string, duration?: number): void {
    this.show(message, 'error', duration);
  }

  public warning(message: string, duration?: number): void {
    this.show(message, 'warning', duration);
  }

  public info(message: string, duration?: number): void {
    this.show(message, 'info', duration);
  }

  public remove(id: number): void {
    const current = this.toastsSubject.value;
    this.toastsSubject.next(current.filter(t => t.id !== id));
  }
}
