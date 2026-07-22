import {
  doc,
  getDoc,
  getDocs,
  orderBy,
  query,
  setDoc,
  updateDoc,
  where,
} from "firebase/firestore";
import { db } from "@/config/firebase";
import { attendanceCol, COLLECTIONS } from "@/services/collections";
import { checkGeofence } from "@/utils/geofencing";
import { calculateShift, isLateCheckIn, isEarlyLeave } from "@/utils/attendanceCalculations";
import { getAttendanceRules, getOfficeSettings } from "@/services/officeSettingsService";
import { logActivity } from "@/services/activityLogService";
import type { AttendanceCheckEvent, AttendanceRecord, UserProfile } from "@/types/models";

function recordId(employeeId: string, dateYmd: string): string {
  return `${employeeId}_${dateYmd}`;
}

export async function getTodayAttendance(
  employeeId: string,
  dateYmd: string
): Promise<AttendanceRecord | null> {
  const snap = await getDoc(doc(attendanceCol(), recordId(employeeId, dateYmd)));
  return snap.exists() ? snap.data() : null;
}

export interface CheckInInput {
  user: Pick<UserProfile, "id" | "employeeId">;
  dateYmd: string;
  latitude: number;
  longitude: number;
  address: string | null;
  deviceId: string;
  photoUrl: string | null;
}

export interface CheckResultGuard {
  allowed: boolean;
  reason?: string;
  distanceMeters: number;
}

export async function evaluateGeofence(
  latitude: number,
  longitude: number
): Promise<CheckResultGuard> {
  const officeSettings = await getOfficeSettings();
  const { withinGeofence, distanceMeters } = checkGeofence(
    { latitude, longitude },
    { latitude: officeSettings.latitude, longitude: officeSettings.longitude },
    officeSettings.geofenceRadiusMeters,
    officeSettings.gpsVerificationEnabled
  );

  if (!withinGeofence) {
    return {
      allowed: false,
      distanceMeters,
      reason: `You are ${Math.round(distanceMeters)}m from ${officeSettings.officeName}, outside the ${officeSettings.geofenceRadiusMeters}m allowed radius.`,
    };
  }
  return { allowed: true, distanceMeters };
}

export async function checkIn(input: CheckInInput): Promise<AttendanceRecord> {
  const existing = await getTodayAttendance(input.user.employeeId, input.dateYmd);
  if (existing?.checkIn) {
    throw new Error("You have already checked in today.");
  }

  const officeSettings = await getOfficeSettings();
  const rules = await getAttendanceRules();
  const guard = await evaluateGeofence(input.latitude, input.longitude);
  if (!guard.allowed) {
    throw new Error(guard.reason);
  }

  const now = new Date().toISOString();
  const late = isLateCheckIn(now, input.dateYmd, officeSettings, rules);

  const checkInEvent: AttendanceCheckEvent = {
    time: now,
    latitude: input.latitude,
    longitude: input.longitude,
    address: input.address,
    deviceId: input.deviceId,
    photoUrl: input.photoUrl,
    withinGeofence: true,
    distanceFromOfficeMeters: Math.round(guard.distanceMeters),
  };

  const record: AttendanceRecord = {
    id: recordId(input.user.employeeId, input.dateYmd),
    employeeId: input.user.employeeId,
    userId: input.user.id,
    date: input.dateYmd,
    status: late ? "late" : "present",
    checkIn: checkInEvent,
    checkOut: null,
    workingHours: null,
    overtimeHours: null,
    isLate: late,
    isEarlyLeave: false,
    isManualEntry: false,
    manualEntryReason: null,
    editedBy: null,
    editedAt: null,
    createdAt: existing?.createdAt ?? now,
    updatedAt: now,
  };

  await setDoc(doc(attendanceCol(), record.id), record);
  return record;
}

export interface CheckOutInput {
  user: Pick<UserProfile, "id" | "employeeId">;
  dateYmd: string;
  latitude: number;
  longitude: number;
  address: string | null;
  deviceId: string;
}

export async function checkOut(input: CheckOutInput): Promise<AttendanceRecord> {
  const existing = await getTodayAttendance(input.user.employeeId, input.dateYmd);
  if (!existing?.checkIn) {
    throw new Error("You must check in before checking out.");
  }
  if (existing.checkOut) {
    throw new Error("You have already checked out today.");
  }

  const officeSettings = await getOfficeSettings();
  const rules = await getAttendanceRules();
  const guard = await evaluateGeofence(input.latitude, input.longitude);
  if (!guard.allowed) {
    throw new Error(guard.reason);
  }

  const now = new Date().toISOString();
  const shift = calculateShift(existing.checkIn.time, now, officeSettings, rules);
  const earlyLeave = isEarlyLeave(now, input.dateYmd, officeSettings);

  const checkOutEvent: AttendanceCheckEvent = {
    time: now,
    latitude: input.latitude,
    longitude: input.longitude,
    address: input.address,
    deviceId: input.deviceId,
    photoUrl: null,
    withinGeofence: true,
    distanceFromOfficeMeters: Math.round(guard.distanceMeters),
  };

  const status = shift.status === "half_day" ? "half_day" : existing.status;

  const updates: Partial<AttendanceRecord> = {
    checkOut: checkOutEvent,
    workingHours: shift.workingHours,
    overtimeHours: shift.overtimeHours,
    isEarlyLeave: earlyLeave,
    status,
    updatedAt: now,
  };

  await updateDoc(doc(db, COLLECTIONS.attendance, existing.id), updates);
  return { ...existing, ...updates } as AttendanceRecord;
}

export async function listAttendanceForEmployee(
  employeeId: string,
  startYmd: string,
  endYmd: string
): Promise<AttendanceRecord[]> {
  const snap = await getDocs(
    query(
      attendanceCol(),
      where("employeeId", "==", employeeId),
      where("date", ">=", startYmd),
      where("date", "<=", endYmd),
      orderBy("date", "desc")
    )
  );
  return snap.docs.map((d) => d.data());
}

export async function listAttendanceForDate(dateYmd: string): Promise<AttendanceRecord[]> {
  const snap = await getDocs(query(attendanceCol(), where("date", "==", dateYmd)));
  return snap.docs.map((d) => d.data());
}

/** Admin correction: overwrite or backfill an attendance record. */
export async function adminUpsertAttendance(
  record: Omit<AttendanceRecord, "createdAt" | "updatedAt">,
  adminId: string,
  adminName: string,
  reason: string
): Promise<void> {
  const now = new Date().toISOString();
  const existing = await getDoc(doc(attendanceCol(), record.id));

  await setDoc(
    doc(db, COLLECTIONS.attendance, record.id),
    {
      ...record,
      isManualEntry: true,
      manualEntryReason: reason,
      editedBy: adminId,
      editedAt: now,
      createdAt: existing.exists() ? existing.data().createdAt : now,
      updatedAt: now,
    },
    { merge: true }
  );

  await logActivity({
    actorId: adminId,
    actorName: adminName,
    action: "attendance_correction",
    targetId: record.id,
    description: `Corrected attendance for ${record.employeeId} on ${record.date}: ${reason}`,
    metadata: { status: record.status },
  });
}

export async function markAbsentees(dateYmd: string, employeeIds: string[]): Promise<void> {
  await Promise.all(
    employeeIds.map(async (employeeId) => {
      const id = recordId(employeeId, dateYmd);
      const existing = await getDoc(doc(attendanceCol(), id));
      if (existing.exists()) return; // already has a record (present/leave/holiday)

      const now = new Date().toISOString();
      const record: AttendanceRecord = {
        id,
        employeeId,
        userId: "",
        date: dateYmd,
        status: "absent",
        checkIn: null,
        checkOut: null,
        workingHours: null,
        overtimeHours: null,
        isLate: false,
        isEarlyLeave: false,
        isManualEntry: true,
        manualEntryReason: "Auto-marked absent (no check-in recorded)",
        editedBy: null,
        editedAt: null,
        createdAt: now,
        updatedAt: now,
      };
      await setDoc(doc(attendanceCol(), id), record);
    })
  );
}
