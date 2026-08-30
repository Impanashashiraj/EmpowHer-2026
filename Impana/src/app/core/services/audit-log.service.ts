import { Injectable } from '@angular/core';
import { Observable, of } from 'rxjs';
import { delay } from 'rxjs/operators';
import { AuditLog } from '../models/interfaces';

@Injectable({
  providedIn: 'root',
})
export class AuditLogService {
  private readonly LOGS_KEY = 'skybook_audit_logs';

  constructor() {
    this.initMockLogs();
  }

  private initMockLogs() {
    const saved = localStorage.getItem(this.LOGS_KEY);
    if (!saved) {
      const mockLogs: AuditLog[] = [
        {
          id: 'LOG001',
          timestamp: '2026-08-30 10:15:22',
          admin: 'admin@skybook.com',
          action: 'SYSTEM_BOOTSTRAP',
          entity: 'System',
          entityId: 'SYSTEM',
          description: 'SkyBook database initialized with default mock records.'
        },
        {
          id: 'LOG002',
          timestamp: '2026-08-30 11:20:45',
          admin: 'admin@skybook.com',
          action: 'AIRLINE_VERIFIED',
          entity: 'IndiGo',
          entityId: 'AL001',
          description: 'Airline Indigo operating documents verified successfully.'
        },
        {
          id: 'LOG003',
          timestamp: '2026-08-30 12:45:10',
          admin: 'admin@skybook.com',
          action: 'FLIGHT_SCHEDULE_CHANGE',
          entity: 'UK-953',
          entityId: 'FL012',
          description: 'Vistara UK-953 schedule changes approved.'
        },
        {
          id: 'LOG004',
          timestamp: '2026-08-30 14:02:18',
          admin: 'admin@skybook.com',
          action: 'USER_UNBLOCKED',
          entity: 'impana@skybook.com',
          entityId: 'USR001',
          description: 'Account access reinstated.'
        }
      ];
      localStorage.setItem(this.LOGS_KEY, JSON.stringify(mockLogs));
    }
  }

  public getLogs(): Observable<AuditLog[]> {
    const list = this.getLogsFromStorage();
    return of(list).pipe(delay(300));
  }

  public log(action: string, entity: string, entityId: string, description: string) {
    const list = this.getLogsFromStorage();
    const id = 'LOG' + Math.random().toString(36).substring(2, 6).toUpperCase();
    const newLog: AuditLog = {
      id,
      timestamp: new Date().toISOString().replace('T', ' ').substring(0, 19),
      admin: 'admin@skybook.com',
      action,
      entity,
      entityId,
      description
    };
    list.unshift(newLog);
    localStorage.setItem(this.LOGS_KEY, JSON.stringify(list));
  }

  private getLogsFromStorage(): AuditLog[] {
    const saved = localStorage.getItem(this.LOGS_KEY);
    return saved ? JSON.parse(saved) : [];
  }
}
