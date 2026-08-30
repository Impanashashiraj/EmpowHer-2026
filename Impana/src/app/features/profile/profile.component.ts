import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { AuthService } from '../../core/services/auth.service';
import { ToastService } from '../../shared/components/toast/toast.service';
import { User } from '../../core/models/interfaces';

@Component({
  selector: 'app-profile',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './profile.component.html',
  styleUrl: './profile.component.css'
})
export class ProfileComponent implements OnInit {
  private authService = inject(AuthService);
  private toastService = inject(ToastService);
  private fb = inject(FormBuilder);

  public profile: User | null = null;
  public isLoading = false;

  public profileForm: FormGroup = this.fb.group({
    name: ['', [Validators.required, Validators.minLength(3)]],
    email: ['', [Validators.required, Validators.email]],
    mobile: ['', [Validators.pattern(/^\d{10}$/)]],
    address: ['']
  });

  ngOnInit() {
    this.authService.currentUser$.subscribe(user => {
      if (user) {
        this.profile = user;
        this.profileForm.patchValue({
          name: user.name,
          email: user.email,
          mobile: user.mobile || '',
          address: user.address || ''
        });
      }
    });
  }

  public isFieldInvalid(fieldName: string): boolean {
    const field = this.profileForm.get(fieldName);
    return !!(field && field.invalid && (field.dirty || field.touched));
  }

  public onSubmit() {
    if (this.profileForm.invalid) {
      this.profileForm.markAllAsTouched();
      return;
    }

    this.isLoading = true;
    const { name, mobile, address } = this.profileForm.value;

    this.authService.updateProfile(name, mobile, address || '').subscribe({
      next: () => {
        this.isLoading = false;
        this.toastService.success('Profile updated successfully.');
      },
      error: (err) => {
        this.isLoading = false;
        this.toastService.error(err.message || 'Failed to update profile.');
      }
    });
  }

  public getUserInitials(name: string): string {
    if (!name) return 'U';
    return name.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase();
  }
}
