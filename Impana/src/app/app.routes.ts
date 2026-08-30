import { Routes } from '@angular/router';
import { authGuard } from './core/guards/auth.guard';
import { roleGuard } from './core/guards/role.guard';

// User views
import { LoginComponent } from './features/auth/login/login.component';
import { MainLayoutComponent } from './layouts/main-layout/main-layout.component';
import { FlightSearchComponent } from './features/flights/flight-search/flight-search.component';
import { FlightResultsComponent } from './features/flights/flight-results/flight-results.component';
import { FlightDetailsComponent } from './features/flights/flight-details/flight-details.component';
import { PassengerDetailsComponent } from './features/booking/passenger-details/passenger-details.component';
import { BookingReviewComponent } from './features/booking/booking-review/booking-review.component';
import { PaymentFormComponent } from './features/booking/payment/payment.component';
import { BookingConfirmationComponent } from './features/booking/confirmation/confirmation.component';
import { MyTripsComponent } from './features/trips/my-trips/my-trips.component';
import { BookingDetailsComponent } from './features/trips/booking-details/booking-details.component';
import { CancelBookingComponent } from './features/cancellation/cancel-booking/cancel-booking.component';
import { NotificationsComponent } from './features/notifications/notifications.component';
import { ProfileComponent } from './features/profile/profile.component';

// Admin views
import { AdminLayoutComponent } from './layouts/admin-layout/admin-layout.component';
import { AdminDashboardComponent } from './features/admin/dashboard/dashboard.component';
import { AirlinesComponent } from './features/admin/airlines/airlines.component';
import { AirlineDetailsComponent } from './features/admin/airlines/airline-details.component';
import { FlightsComponent } from './features/admin/flights/flights.component';
import { BookingsComponent } from './features/admin/bookings/bookings.component';
import { UsersComponent } from './features/admin/users/users.component';
import { CancellationsComponent } from './features/admin/cancellations/cancellations.component';
import { PaymentsComponent } from './features/admin/payments/payments.component';
import { NotificationsComponent as AdminNotificationsComponent } from './features/admin/notifications/notifications.component';
import { ReportsComponent } from './features/admin/reports/reports.component';
import { AuditLogsComponent } from './features/admin/audit-logs/audit-logs.component';
import { SettingsComponent } from './features/admin/settings/settings.component';
import { ProfileComponent as AdminProfileComponent } from './features/admin/profile/profile.component';
import { UnauthorizedComponent } from './features/admin/unauthorized/unauthorized.component';

export const routes: Routes = [
  // Authentication route (unprotected)
  {
    path: 'login',
    component: LoginComponent
  },

  // Customer application shell (protected by AuthGuard)
  {
    path: '',
    component: MainLayoutComponent,
    canActivate: [authGuard],
    children: [
      {
        path: '',
        redirectTo: 'flights/search',
        pathMatch: 'full'
      },
      {
        path: 'flights/search',
        component: FlightSearchComponent
      },
      {
        path: 'flights/results',
        component: FlightResultsComponent
      },
      {
        path: 'flights/:id',
        component: FlightDetailsComponent
      },
      {
        path: 'booking/passenger',
        component: PassengerDetailsComponent
      },
      {
        path: 'booking/review',
        component: BookingReviewComponent
      },
      {
        path: 'booking/payment',
        component: PaymentFormComponent
      },
      {
        path: 'booking/confirmation/:id',
        component: BookingConfirmationComponent
      },
      {
        path: 'trips',
        component: MyTripsComponent
      },
      {
        path: 'trips/:id',
        component: BookingDetailsComponent
      },
      {
        path: 'trips/:id/cancel',
        component: CancelBookingComponent
      },
      {
        path: 'notifications',
        component: NotificationsComponent
      },
      {
        path: 'profile',
        component: ProfileComponent
      }
    ]
  },

  // Admin Unauthorized / Access Denied route (authenticated but unauthorized)
  {
    path: 'admin/unauthorized',
    component: UnauthorizedComponent,
    canActivate: [authGuard]
  },

  // Admin application shell (protected by AuthGuard and RoleGuard)
  {
    path: 'admin',
    component: AdminLayoutComponent,
    canActivate: [authGuard, roleGuard],
    children: [
      {
        path: '',
        redirectTo: 'dashboard',
        pathMatch: 'full'
      },
      {
        path: 'dashboard',
        component: AdminDashboardComponent
      },
      {
        path: 'airlines',
        component: AirlinesComponent
      },
      {
        path: 'airlines/pending',
        component: AirlinesComponent
      },
      {
        path: 'airlines/verified',
        component: AirlinesComponent
      },
      {
        path: 'airlines/rejected',
        component: AirlinesComponent
      },
      {
        path: 'airlines/:id',
        component: AirlineDetailsComponent
      },
      {
        path: 'flights',
        component: FlightsComponent
      },
      {
        path: 'flights/pending',
        component: FlightsComponent
      },
      {
        path: 'bookings',
        component: BookingsComponent
      },
      {
        path: 'users',
        component: UsersComponent
      },
      {
        path: 'cancellations',
        component: CancellationsComponent
      },
      {
        path: 'payments',
        component: PaymentsComponent
      },
      {
        path: 'notifications',
        component: AdminNotificationsComponent
      },
      {
        path: 'reports',
        component: ReportsComponent
      },
      {
        path: 'audit-logs',
        component: AuditLogsComponent
      },
      {
        path: 'settings',
        component: SettingsComponent
      },
      {
        path: 'profile',
        component: AdminProfileComponent
      }
    ]
  },

  // Catch-all fallback route
  {
    path: '**',
    redirectTo: 'flights/search'
  }
];
