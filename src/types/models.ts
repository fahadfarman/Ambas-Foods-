/**
 * Domain models mirroring Firestore collection documents.
 * Timestamps are stored as Firestore Timestamps; consumers convert to
 * `Date`/ISO strings at the service boundary (see `services/converters.ts`).
 */

export type UserRole = "employee" | "admin";

export type EmploymentStatus = "active" | "inactive" | "terminated";

export interface UserProfile {
  id: string; // Firebase Auth UID, mirrors Firestore doc id
  employeeId: string; // e.g. AMB-0007
  fullName: string;
  email: string;
  phone: string;
  role: UserRole;
  departmentId: string | null;
  designationId: string | null;
  profilePhotoUrl: string | null;
  joiningDate: string; // ISO date
  salary: number | null;
  employmentStatus: EmploymentStatus;
  fcmTokens: string[]; // registered devices for push notifications
  trustedDeviceIds: string[]; // device verification allowlist
  biometricEnabled: boolean;
  languagePreference: "en" | "ur";
  createdAt: string;
  updatedAt: string;
}

export type AttendanceStatus =
  | "present"
  | "absent"
  | "late"
  | "half_day"
  | "leave"
  | "holiday"
  | "pending_approval";

export interface GeoPoint {
  latitude: number;
  longitude: number;
}

export interface AttendanceCheckEvent {
  time: string; // ISO datetime
  latitude: number;
  longitude: number;
  address: string | null;
  deviceId: string;
  photoUrl: string | null;
  withinGeofence: boolean;
  distanceFromOfficeMeters: number;
}

export interface AttendanceRecord {
  id: string; // `${employeeId}_${YYYY-MM-DD}`
  employeeId: string;
  userId: string;
  date: string; // YYYY-MM-DD
  status: AttendanceStatus;
  checkIn: AttendanceCheckEvent | null;
  checkOut: AttendanceCheckEvent | null;
  workingHours: number | null; // decimal hours
  overtimeHours: number | null;
  isLate: boolean;
  isEarlyLeave: boolean;
  isManualEntry: boolean;
  manualEntryReason: string | null;
  editedBy: string | null; // admin uid, when corrected
  editedAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export type LeaveType = "sick" | "casual" | "annual" | "emergency";
export type LeaveStatus = "pending" | "approved" | "rejected";

export interface LeaveRequest {
  id: string;
  employeeId: string;
  userId: string;
  leaveType: LeaveType;
  startDate: string; // YYYY-MM-DD
  endDate: string; // YYYY-MM-DD
  totalDays: number;
  reason: string;
  attachmentUrls: string[];
  status: LeaveStatus;
  reviewedBy: string | null;
  reviewRemarks: string | null;
  reviewedAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface Department {
  id: string;
  name: string;
  description: string | null;
  headOfDepartmentId: string | null;
  createdAt: string;
}

export interface Designation {
  id: string;
  title: string;
  departmentId: string | null;
  createdAt: string;
}

export type HolidayType = "public" | "company";

export interface Holiday {
  id: string;
  title: string;
  date: string; // YYYY-MM-DD
  type: HolidayType;
  description: string | null;
  published: boolean;
  createdAt: string;
}

export type AnnouncementAudience = "all" | "department";

export interface Announcement {
  id: string;
  title: string;
  body: string;
  audience: AnnouncementAudience;
  departmentId: string | null;
  createdBy: string;
  pinned: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface OfficeSettings {
  id: string; // "default"
  officeName: string;
  latitude: number;
  longitude: number;
  geofenceRadiusMeters: number;
  gpsVerificationEnabled: boolean;
  startTime: string; // "09:00"
  endTime: string; // "17:00"
  gracePeriodMinutes: number;
  lunchBreakMinutes: number;
  weekendDays: number[]; // 0 (Sun) - 6 (Sat)
  updatedAt: string;
}

export interface AttendanceRules {
  id: string; // "default"
  lateEntryGraceMinutes: number;
  halfDayThresholdHours: number;
  fullDayRequiredHours: number;
  absentAfterMinutesLate: number | null;
  overtimeStartsAfterHours: number;
  overtimeMultiplier: number;
  updatedAt: string;
}

export type NotificationType =
  | "attendance_reminder"
  | "leave_status"
  | "announcement"
  | "holiday"
  | "meeting_reminder"
  | "emergency_alert"
  | "hr_update";

export interface AppNotification {
  id: string;
  title: string;
  body: string;
  type: NotificationType;
  targetUserId: string | null; // null => broadcast
  targetDepartmentId: string | null;
  data: Record<string, string>;
  read: boolean;
  createdAt: string;
}

export type ActivityLogAction =
  | "attendance_correction"
  | "employee_created"
  | "employee_updated"
  | "employee_deactivated"
  | "leave_approved"
  | "leave_rejected"
  | "login"
  | "logout"
  | "settings_updated";

export interface ActivityLog {
  id: string;
  actorId: string;
  actorName: string;
  action: ActivityLogAction;
  targetId: string | null;
  description: string;
  metadata: Record<string, string>;
  createdAt: string;
}
