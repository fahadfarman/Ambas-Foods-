import {
  collection,
  CollectionReference,
  DocumentData,
  FirestoreDataConverter,
  QueryDocumentSnapshot,
} from "firebase/firestore";
import { db } from "@/config/firebase";
import type {
  ActivityLog,
  Announcement,
  AppNotification,
  AttendanceRecord,
  AttendanceRules,
  Department,
  Designation,
  Holiday,
  LeaveRequest,
  OfficeSettings,
  UserProfile,
} from "@/types/models";

/** Generic pass-through converter: our models are already plain JSON-safe objects. */
function converter<T extends { id: string }>(): FirestoreDataConverter<T> {
  return {
    toFirestore(model: T): DocumentData {
      const { id, ...rest } = model;
      return rest;
    },
    fromFirestore(snapshot: QueryDocumentSnapshot): T {
      return { id: snapshot.id, ...snapshot.data() } as T;
    },
  };
}

function col<T extends { id: string }>(path: string): CollectionReference<T> {
  return collection(db, path).withConverter(converter<T>());
}

export const COLLECTIONS = {
  users: "users",
  attendance: "attendance",
  leaveRequests: "leaveRequests",
  departments: "departments",
  designations: "designations",
  holidays: "holidays",
  announcements: "announcements",
  officeSettings: "officeSettings",
  attendanceRules: "attendanceRules",
  notifications: "notifications",
  activityLogs: "activityLogs",
} as const;

export const usersCol = () => col<UserProfile>(COLLECTIONS.users);
export const attendanceCol = () => col<AttendanceRecord>(COLLECTIONS.attendance);
export const leaveRequestsCol = () => col<LeaveRequest>(COLLECTIONS.leaveRequests);
export const departmentsCol = () => col<Department>(COLLECTIONS.departments);
export const designationsCol = () => col<Designation>(COLLECTIONS.designations);
export const holidaysCol = () => col<Holiday>(COLLECTIONS.holidays);
export const announcementsCol = () => col<Announcement>(COLLECTIONS.announcements);
export const officeSettingsCol = () => col<OfficeSettings>(COLLECTIONS.officeSettings);
export const attendanceRulesCol = () => col<AttendanceRules>(COLLECTIONS.attendanceRules);
export const notificationsCol = () => col<AppNotification>(COLLECTIONS.notifications);
export const activityLogsCol = () => col<ActivityLog>(COLLECTIONS.activityLogs);
