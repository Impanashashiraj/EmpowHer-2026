export interface User {
  id: string;
  email: string;
  name: string;
  mobile: string;
  address?: string;
  role: 'USER' | 'ADMIN' | 'AIRLINE';
  status?: 'ACTIVE' | 'BLOCKED' | 'INACTIVE';
}

export type FlightStatus = 'PENDING' | 'SCHEDULED' | 'DELAYED' | 'CANCELLED' | 'COMPLETED';

export interface Flight {
  id: string;
  airline: string;
  flightNumber: string;
  from: string;
  fromCity: string;
  to: string;
  toCity: string;
  departure: string;
  arrival: string;
  duration: string;
  stops: number;
  price: number;
  cabin: string; // 'Economy' | 'Premium Economy' | 'Business' | 'First Class'
  date: string;  // YYYY-MM-DD
  status: FlightStatus;
  aircraft?: string;
  amenities?: string[];
  baggage?: {
    cabin: string;
    checkIn: string;
  };
}

export interface Airport {
  code: string;
  city: string;
  name: string;
}

export interface Passenger {
  title: string; // 'Mr' | 'Ms' | 'Mrs' | 'Dr'
  firstName: string;
  lastName: string;
  dateOfBirth: string;
  mobileNumber: string;
  email: string;
  address?: string;
}

export interface FareDetails {
  baseFare: number;
  taxes: number;
  convenienceFee: number;
  total: number;
}

export type BookingStatus = 'CONFIRMED' | 'COMPLETED' | 'CANCELLED' | 'PENDING';

export interface Booking {
  id: string;
  bookingReference: string;
  flight: Flight;
  passenger: Passenger;
  status: BookingStatus;
  price: number;
  bookingDate: string;
  paymentMethod: string;
  cancellationReason?: string;
  refundAmount?: number;
  cancellationDate?: string;
}

export type NotificationType = 'CONFIRMED' | 'CANCELLED' | 'REFUND' | 'PAYMENT' | 'REMINDER';
export type NotificationPriority = 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';

export interface Notification {
  id: string;
  title: string;
  message: string;
  date: string;
  type: NotificationType;
  isRead: boolean;
  airline?: string;
  priority?: NotificationPriority;
}

// Admin-Specific Interfaces
export type AirlineStatus = 'PENDING' | 'VERIFIED' | 'REJECTED' | 'SUSPENDED';

export interface AirlineDocument {
  id: string;
  name: string;
  status: 'PENDING' | 'VERIFIED' | 'REJECTED';
  fileUrl: string;
}

export interface Airline {
  id: string;
  name: string;
  code: string;
  country: string;
  email: string;
  phone: string;
  registrationNumber: string;
  status: AirlineStatus;
  registrationDate: string;
  documents: AirlineDocument[];
  flightCount: number;
}

export interface AuditLog {
  id: string;
  timestamp: string;
  admin: string;
  action: string;
  entity: string;
  entityId: string;
  description: string;
}

export type CancellationStatus = 'REQUESTED' | 'APPROVED' | 'REFUND_INITIATED' | 'COMPLETED' | 'REJECTED';

export interface Cancellation {
  id: string;
  bookingId: string;
  passengerName: string;
  airline: string;
  flightNumber: string;
  reason: string;
  cancellationCharge: number;
  refundAmount: number;
  status: CancellationStatus;
  date: string;
}

export type TransactionStatus = 'SUCCESS' | 'FAILED' | 'PENDING' | 'REFUNDED';

export interface Transaction {
  id: string;
  bookingId: string;
  passengerName: string;
  amount: number;
  paymentMethod: string;
  date: string;
  status: TransactionStatus;
}
