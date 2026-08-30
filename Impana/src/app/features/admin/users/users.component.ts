import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { UserService } from '../../../core/services/user.service';
import { ToastService } from '../../../shared/components/toast/toast.service';
import { User } from '../../../core/models/interfaces';
import { EmptyStateComponent } from '../../../shared/components/empty-state/empty-state.component';
import { LoadingSpinnerComponent } from '../../../shared/components/loading-spinner/loading-spinner.component';

@Component({
  selector: 'app-admin-users',
  standalone: true,
  imports: [CommonModule, FormsModule, EmptyStateComponent, LoadingSpinnerComponent],
  templateUrl: './users.component.html',
  styleUrl: './users.component.css'
})
export class UsersComponent implements OnInit {
  private userService = inject(UserService);
  private toastService = inject(ToastService);

  public users: User[] = [];
  public filteredUsers: User[] = [];
  public isLoading = true;

  public searchQuery = '';

  ngOnInit() {
    this.loadUsers();
  }

  private loadUsers() {
    this.isLoading = true;
    this.userService.getUsers().subscribe({
      next: (list) => {
        this.users = list.filter(u => u.role !== 'ADMIN'); // Hide admin from list
        this.applyFilters();
        this.isLoading = false;
      },
      error: () => {
        this.isLoading = false;
        this.toastService.error('Failed to load system user accounts registry.');
      }
    });
  }

  public applyFilters() {
    let result = [...this.users];

    // Search query filter (by user name or email)
    if (this.searchQuery.trim()) {
      const q = this.searchQuery.toLowerCase();
      result = result.filter(u => 
        u.name.toLowerCase().includes(q) || 
        u.email.toLowerCase().includes(q)
      );
    }

    this.filteredUsers = result;
  }

  public blockUser(user: User) {
    if (confirm(`Are you sure you want to temporarily suspend access for ${user.name}?`)) {
      this.userService.blockUser(user.id).subscribe(() => {
        this.toastService.success('User has been blocked.');
        this.loadUsers();
      });
    }
  }

  public unblockUser(user: User) {
    this.userService.unblockUser(user.id).subscribe(() => {
      this.toastService.success('User reinstated successfully.');
      this.loadUsers();
    });
  }
}
