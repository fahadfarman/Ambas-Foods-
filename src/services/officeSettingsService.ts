import { doc, getDoc, setDoc } from "firebase/firestore";
import { db } from "@/config/firebase";
import { attendanceRulesCol, officeSettingsCol, COLLECTIONS } from "@/services/collections";
import type { AttendanceRules, OfficeSettings } from "@/types/models";

const DEFAULT_DOC_ID = "default";

const FALLBACK_OFFICE_SETTINGS: OfficeSettings = {
  id: DEFAULT_DOC_ID,
  officeName: "Ambas Foods - Abbottabad Office",
  latitude: Number(process.env.EXPO_PUBLIC_OFFICE_LATITUDE ?? 34.1463),
  longitude: Number(process.env.EXPO_PUBLIC_OFFICE_LONGITUDE ?? 73.2117),
  geofenceRadiusMeters: Number(process.env.EXPO_PUBLIC_OFFICE_RADIUS_METERS ?? 200),
  gpsVerificationEnabled: true,
  startTime: "09:00",
  endTime: "17:00",
  gracePeriodMinutes: 15,
  lunchBreakMinutes: 60,
  weekendDays: [0, 6],
  updatedAt: new Date().toISOString(),
};

const FALLBACK_ATTENDANCE_RULES: AttendanceRules = {
  id: DEFAULT_DOC_ID,
  lateEntryGraceMinutes: 15,
  halfDayThresholdHours: 4,
  fullDayRequiredHours: 8,
  absentAfterMinutesLate: 240,
  overtimeStartsAfterHours: 8,
  overtimeMultiplier: 1.5,
  updatedAt: new Date().toISOString(),
};

export async function getOfficeSettings(): Promise<OfficeSettings> {
  const snap = await getDoc(doc(officeSettingsCol(), DEFAULT_DOC_ID));
  return snap.exists() ? snap.data() : FALLBACK_OFFICE_SETTINGS;
}

export async function updateOfficeSettings(patch: Partial<OfficeSettings>): Promise<void> {
  await setDoc(
    doc(db, COLLECTIONS.officeSettings, DEFAULT_DOC_ID),
    { ...patch, id: DEFAULT_DOC_ID, updatedAt: new Date().toISOString() },
    { merge: true }
  );
}

export async function getAttendanceRules(): Promise<AttendanceRules> {
  const snap = await getDoc(doc(attendanceRulesCol(), DEFAULT_DOC_ID));
  return snap.exists() ? snap.data() : FALLBACK_ATTENDANCE_RULES;
}

export async function updateAttendanceRules(patch: Partial<AttendanceRules>): Promise<void> {
  await setDoc(
    doc(db, COLLECTIONS.attendanceRules, DEFAULT_DOC_ID),
    { ...patch, id: DEFAULT_DOC_ID, updatedAt: new Date().toISOString() },
    { merge: true }
  );
}
