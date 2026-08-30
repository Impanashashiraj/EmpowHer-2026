import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterModule } from '@angular/router';
import { BookingService } from '../../../core/services/booking.service';
import { Booking, BookingStatus } from '../../../core/models/interfaces';
import { StatusBadgeComponent } from '../../../shared/components/status-badge/status-badge.component';
import { EmptyStateComponent } from '../../../shared/components/empty-state/empty-state.component';

@Component({
  selector: 'app-my-trips',
  standalone: true,
  imports: [CommonModule, RouterModule, StatusBadgeComponent, EmptyStateComponent],
  templateUrl: './my-trips.component.html',
  styleUrl: './my-trips.component.css'
})
export class MyTripsComponent implements OnInit {
  private bookingService = inject(BookingService);
  private router = inject(Router);

  public bookings: Booking[] = [];
  public filteredBookings: Booking[] = [];
  
  public activeTab: 'upcoming' | 'completed' | 'cancelled' = 'upcoming';
  public sortBy = 'dateDesc';

  ngOnInit() {
    this.bookingService.getBookings().subscribe((list: Booking[]) => {
      this.bookings = list;
      this.filterAndSortBookings();
    });
  }

  public switchTab(tab: 'upcoming' | 'completed' | 'cancelled') {
    this.activeTab = tab;
    this.filterAndSortBookings();
  }

  public onSortChange(event: any) {
    this.sortBy = event.target.value;
    this.filterAndSortBookings();
  }

  private filterAndSortBookings() {
    let result = [...this.bookings];

    // Filter by tab
    if (this.activeTab === 'upcoming') {
      result = result.filter(b => b.status === 'CONFIRMED');
    } else if (this.activeTab === 'completed') {
      result = result.filter(b => b.status === 'COMPLETED');
    } else if (this.activeTab === 'cancelled') {
      result = result.filter(b => b.status === 'CANCELLED');
    }

    // Sort
    if (this.sortBy === 'dateDesc') {
      result.sort((a, b) => new Date(b.bookingDate).getTime() - new Date(a.bookingDate).getTime());
    } else if (this.sortBy === 'dateAsc') {
      result.sort((a, b) => new Date(a.bookingDate).getTime() - new Date(b.bookingDate).getTime());
    } else if (this.sortBy === 'priceDesc') {
      result.sort((a, b) => b.price - a.price);
    } else if (this.sortBy === 'priceAsc') {
      result.sort((a, b) => a.price - b.price);
    }

    this.filteredBookings = result;
  }

  public getEmptyIcon(): string {
    switch (this.activeTab) {
      case 'upcoming': return 'luggage';
      case 'completed': return 'history';
      case 'cancelled': return 'block';
    }
  }

  public getEmptyTitle(): string {
    switch (this.activeTab) {
      case 'upcoming': return 'No upcoming trips';
      case 'completed': return 'No past trips';
      case 'cancelled': return 'No cancelled trips';
    }
  }

  public getEmptyMessage(): string {
    switch (this.activeTab) {
      case 'upcoming': return "You don't have any upcoming flights scheduled. Search for routes to book one!";
      case 'completed': return "You haven't completed any trips with us yet.";
      case 'cancelled': return 'You have no cancelled flight records.';
    }
  }

  public goToSearch() {
    this.router.navigate(['/flights/search']);
  }
}
