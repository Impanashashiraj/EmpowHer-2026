import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { AuthService } from '../../../core/services/auth.service';
import { ToastService } from '../../../shared/components/toast/toast.service';
import { User } from '../../../core/models/interfaces';

@Component({
  selector: 'app-admin-profile',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './profile.component.html',
  styleUrl: './profile.component.css'
})
export class ProfileComponent implements OnInit {
  private authService = inject(AuthService);
  private toastService = inject(ToastService);
  private fb = inject(FormBuilder);

  public currentAdmin: User | null = null;
  public passwordForm!: FormGroup;

  ngOnInit() {
    this.currentAdmin = this.authService.currentUserValue;

    this.passwordForm = this.fb.group({
      oldPassword: ['', [Validators.required, Validators.minLength(6)]],
      newPassword: ['', [Validators.required, Validators.minLength(6)]],
      confirmPassword: ['', [Validators.required]]
    }, {
      validators: this.passwordMatchValidator
    });
  }

  private passwordMatchValidator(group: FormGroup) {
    const newPwd = group.get('newPassword')?.value;
    const confPwd = group.get('confirmPassword')?.value;
    return newPwd === confPwd ? null : { mismatch: true };
  }

  public updatePassword() {
    if (this.passwordForm.invalid) return;

    // Simulate change password trigger
    this.toastService.success('Console security credentials updated successfully!');
    this.passwordForm.reset();
  }
}
