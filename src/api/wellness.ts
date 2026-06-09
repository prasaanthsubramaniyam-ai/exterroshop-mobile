import apiClient from './client';

// ── Types ─────────────────────────────────────────────────────────────────

export type BookingStatus =
  | 'PENDING'
  | 'CONFIRMED'
  | 'REJECTED'
  | 'COMPLETED'
  | 'CANCELLED'
  | 'NO_SHOW';

export interface WellnessCenter {
  id: number;
  name: string;
  genderType: string;
  location: string;
  description?: string;
  active: boolean;
  serviceCount: number;
  staffCount: number;
}

export interface WellnessService {
  id: number;
  name: string;
  description?: string;
  durationMinutes: number;
  bufferMinutes: number;
  genderType: string;
  icon?: string;
  active: boolean;
}

export interface StaffProfile {
  id: number;
  userId: number;
  userName: string;
  userEmail: string;
  gender?: string;
  centerId: number;
  centerName: string;
  specialization?: string;
  workingStart: string;
  workingEnd: string;
  workingDays: string;
  active: boolean;
}

export interface WellnessBooking {
  id: number;
  employeeId: number;
  employeeName: string;
  staffId: number;
  staffName: string;
  centerId: number;
  centerName: string;
  serviceId: number;
  serviceName: string;
  durationMinutes: number;
  bookingDate: string;
  startTime: string;
  endTime: string;
  status: BookingStatus;
  notes?: string;
  rejectionReason?: string;
  createdAt: string;
}

export interface AvailableSlot {
  startTime: string;
  endTime: string;
  available: boolean;
}

// ── Helpers ────────────────────────────────────────────────────────────────

const unwrap = <T>(response: {data: {data: T}}): T => response.data.data;

// ── Centers ────────────────────────────────────────────────────────────────

export const wellnessCenterApi = {
  getAll: () =>
    apiClient.get<{data: WellnessCenter[]}>('/wellness/centers').then(unwrap),
  getById: (id: number) =>
    apiClient.get<{data: WellnessCenter}>(`/wellness/centers/${id}`).then(unwrap),
};

// ── Services ───────────────────────────────────────────────────────────────

export const wellnessServiceApi = {
  getAll: () =>
    apiClient.get<{data: WellnessService[]}>('/wellness/services').then(unwrap),
};

// ── Staff ──────────────────────────────────────────────────────────────────

export const wellnessStaffApi = {
  getByCenter: (centerId: number) =>
    apiClient.get<{data: StaffProfile[]}>(`/wellness/staff/center/${centerId}`).then(unwrap),
  getSlots: (staffId: number, date: string, serviceId: number) =>
    apiClient
      .get<{data: AvailableSlot[]}>(`/wellness/staff/${staffId}/slots`, {
        params: {date, serviceId},
      })
      .then(unwrap),
};

// ── Bookings ───────────────────────────────────────────────────────────────

export interface CreateBookingPayload {
  centerId: number;
  serviceId: number;
  staffId: number;
  bookingDate: string;
  startTime: string;
  notes?: string;
}

export const wellnessBookingApi = {
  create: (payload: CreateBookingPayload) =>
    apiClient.post<{data: WellnessBooking}>('/wellness/bookings', payload).then(unwrap),

  myBookings: () =>
    apiClient.get<{data: WellnessBooking[]}>('/wellness/bookings/my').then(unwrap),

  staffBookings: () =>
    apiClient.get<{data: WellnessBooking[]}>('/wellness/bookings/staff').then(unwrap),

  allBookings: () =>
    apiClient.get<{data: WellnessBooking[]}>('/wellness/bookings').then(unwrap),

  getById: (id: number) =>
    apiClient.get<{data: WellnessBooking}>(`/wellness/bookings/${id}`).then(unwrap),

  cancel: (id: number) =>
    apiClient.delete(`/wellness/bookings/${id}`),

  updateStatus: (id: number, status: BookingStatus, rejectionReason?: string) =>
    apiClient
      .patch<{data: WellnessBooking}>(`/wellness/bookings/${id}/status`, {status, rejectionReason})
      .then(unwrap),
};
