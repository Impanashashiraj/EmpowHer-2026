import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { PaymentService } from '../../../core/services/payment.service';
import { Transaction, TransactionStatus } from '../../../core/models/interfaces';
import { EmptyStateComponent } from '../../../shared/components/empty-state/empty-state.component';
import { LoadingSpinnerComponent } from '../../../shared/components/loading-spinner/loading-spinner.component';

@Component({
  selector: 'app-admin-payments',
  standalone: true,
  imports: [CommonModule, FormsModule, EmptyStateComponent, LoadingSpinnerComponent],
  templateUrl: './payments.component.html',
  styleUrl: './payments.component.css'
})
export class PaymentsComponent implements OnInit {
  private paymentService = inject(PaymentService);

  public transactions: Transaction[] = [];
  public filteredTransactions: Transaction[] = [];
  public isLoading = true;

  public searchQuery = '';

  ngOnInit() {
    this.loadTransactions();
  }

  private loadTransactions() {
    this.isLoading = true;
    this.paymentService.getTransactions().subscribe({
      next: (list) => {
        this.transactions = list;
        this.applyFilters();
        this.isLoading = false;
      },
      error: () => {
        this.isLoading = false;
      }
    });
  }

  public applyFilters() {
    let result = [...this.transactions];

    if (this.searchQuery.trim()) {
      const q = this.searchQuery.toLowerCase();
      result = result.filter(t => 
        t.id.toLowerCase().includes(q) ||
        t.bookingId.toLowerCase().includes(q) ||
        t.passengerName.toLowerCase().includes(q)
      );
    }

    this.filteredTransactions = result;
  }

  public getStatusClass(status: TransactionStatus): string {
    switch (status) {
      case 'SUCCESS': return 'badge-success';
      case 'REFUNDED': return 'badge-info';
      case 'FAILED': return 'badge-danger';
      case 'PENDING': return 'badge-warning';
      default: return 'badge-info';
    }
  }

  public formatDate(dateStr: string): string {
    const d = new Date(dateStr);
    return d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
  }
}
