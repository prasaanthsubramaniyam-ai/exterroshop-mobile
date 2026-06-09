export type UserRole =
  | 'EMPLOYEE_USER'
  | 'STAFF'
  | 'MANAGER'
  | 'HR'
  | 'FINANCE'
  | 'IT_ADMIN'
  | 'SUPER_ADMIN';

export interface User {
  id: number;
  name: string;
  email: string;
  phone?: string;
  department?: string;
  avatarUrl?: string;
  location: OfficeLocation;
  role?: UserRole;
  gender?: string;
  // V16 EMS fields
  employeeCode?:     string;
  employeeId?:       string;
  designationTitle?: string;
  designationLevel?: number;
  departmentName?:   string;
  jobTitle?:         string;
  workLocation?:     string;
  userStatus?:       string;
  employmentType?:   string;
  dateOfJoining?:    string;
  skills?:           string[];
  createdAt: string;
}

// ── EMS Types ────────────────────────────────────────────────────────────────

export type WorkMode = 'OFFICE' | 'WFH' | 'TRAVEL';
export type AttendanceStatus = 'PRESENT' | 'ABSENT' | 'HALF_DAY' | 'LEAVE';

export interface AttendanceRecord {
  id: number;
  date: string;         // "YYYY-MM-DD"
  checkInTime?: string; // ISO datetime
  checkOutTime?: string;
  workMode: WorkMode;
  status: AttendanceStatus;
  hoursWorked?: number;
}

export interface AttendanceSummary {
  year: number;
  month: number;
  presentDays: number;
  absentDays: number;
  halfDays: number;
  leaveDays: number;
  totalWorkingDays: number;
  averageHours: number;
}

export interface LeaveType {
  id: number;
  name: string;
  code: string;
  maxDaysPerYear: number;
  isPaid: boolean;
}

export interface LeaveBalance {
  leaveType: LeaveType;
  allocated: number;
  used: number;
  pending: number;
  remaining: number;
}

export type LeaveStatus = 'PENDING' | 'APPROVED' | 'REJECTED' | 'CANCELLED';

export interface LeaveRequest {
  id: number;
  leaveType: LeaveType;
  startDate: string;
  endDate: string;
  days: number;
  reason: string;
  status: LeaveStatus;
  reviewNote?: string;
  createdAt: string;
}

export interface ApplyLeavePayload {
  leaveTypeId: number;
  startDate: string;
  endDate: string;
  reason: string;
}

export interface DirectoryEmployee {
  id: number;
  name: string;
  email: string;
  phone?: string;
  avatarUrl?: string;
  role?: string;
  department?: string;
  departmentName?: string;
  jobTitle?: string;
  designationTitle?: string;
  designationLevel?: number;
  employeeCode?: string;
  workLocation?: string;
  userStatus?: string;
}

export type OfficeLocation = 'Chennai' | 'Coimbatore' | 'Bangalore';

export type ProductCategory =
  | 'Cars'
  | 'Bikes'
  | 'Mobiles'
  | 'Laptops'
  | 'Furniture'
  | 'Properties'
  | 'Electronics'
  | 'Sports';

export type ProductCondition = 'New' | 'Like New' | 'Good' | 'Fair' | 'Poor';

export type FuelType = 'Petrol' | 'Diesel' | 'Electric' | 'Hybrid' | 'CNG' | 'N/A';

export interface Product {
  id: number;
  title: string;
  description: string;
  price: number;
  category: ProductCategory;
  brand?: string;
  model?: string;
  year?: number;
  fuelType?: FuelType;
  kmDriven?: number;
  condition: ProductCondition;
  location: OfficeLocation;
  images: ProductImage[];
  seller: User;
  isFavorite?: boolean;
  favoriteCount: number;
  viewCount: number;
  status: 'active' | 'sold' | 'inactive';
  createdAt: string;
  updatedAt: string;
}

export interface ProductImage {
  id: number;
  url: string;
  thumbnailUrl: string;
  isPrimary: boolean;
  order: number;
}

export interface Favorite {
  id: number;
  userId: number;
  productId: number;
  product: Product;
  createdAt: string;
}

export interface CallRequest {
  id: number;
  requesterId: number;
  requester: User;
  productId: number;
  product: Product;
  status: 'pending' | 'accepted' | 'declined';
  createdAt: string;
}

export type CallRequestStatus = 'PENDING' | 'ACCEPTED' | 'REJECTED';

export interface PurchasedProduct {
  product: Product;
  callRequestStatus: CallRequestStatus;
}

export interface CreateProductPayload {
  title: string;
  description: string;
  price: number;
  category: ProductCategory;
  brand?: string;
  model?: string;
  year?: number;
  fuelType?: FuelType;
  kmDriven?: number;
  condition: ProductCondition;
  location: OfficeLocation;
}

export interface LoginPayload {
  email: string;
  password: string;
}

export interface AuthResponse {
  token: string;
  refreshToken: string;
  user: User;
  expiresIn: number;
}

export interface ApiResponse<T> {
  data: T;
  message: string;
  success: boolean;
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  size: number;
  totalPages: number;
}

export interface ProductFilters {
  category?: ProductCategory;
  location?: OfficeLocation;
  minPrice?: number;
  maxPrice?: number;
  condition?: ProductCondition;
  search?: string;
  page?: number;
  size?: number;
  sortBy?: 'price' | 'createdAt' | 'views';
  sortOrder?: 'asc' | 'desc';
}
