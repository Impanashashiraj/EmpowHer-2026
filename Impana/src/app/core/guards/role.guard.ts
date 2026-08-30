import { inject } from '@angular/core';
import { Router, CanActivateFn } from '@angular/router';
import { AuthService } from '../services/auth.service';

export const roleGuard: CanActivateFn = (route, state) => {
  const authService = inject(AuthService);
  const router = inject(Router);

  const currentUser = authService.currentUserValue;

  if (!currentUser) {
    // Redirect to login page with return url
    router.navigate(['/login'], { queryParams: { returnUrl: state.url } });
    return false;
  }

  if (currentUser.role === 'ADMIN') {
    return true;
  }

  // User is authenticated but is not an admin
  router.navigate(['/admin/unauthorized']);
  return false;
};
