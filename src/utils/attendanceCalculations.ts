import type { AttendanceRules, OfficeSettings } from "@/types/models";

const MS_PER_HOUR = 1000 * 60 * 60;

export function minutesBetween(startIso: string, endIso: string): number {
  return (new Date(endIso).getTime() - new Date(startIso).getTime()) / (1000 * 60);
}

export function hoursBetween(startIso: string, endIso: string): number {
  return (new Date(endIso).getTime() - new Date(startIso).getTime()) / MS_PER_HOUR;
}

/** Parses "HH:mm" against a reference date, returning an ISO datetime string. */
export function timeOnDate(dateYmd: string, hhmm: string): string {
  const [h, m] = hhmm.split(":").map(Number);
  const d = new Date(`${dateYmd}T00:00:00`);
  d.setHours(h, m, 0, 0);
  return d.toISOString();
}

export function isLateCheckIn(
  checkInIso: string,
  dateYmd: string,
  officeSettings: Pick<OfficeSettings, "startTime">,
  rules: Pick<AttendanceRules, "lateEntryGraceMinutes">
): boolean {
  const scheduledStart = timeOnDate(dateYmd, officeSettings.startTime);
  const graceDeadline = new Date(
    new Date(scheduledStart).getTime() + rules.lateEntryGraceMinutes * 60 * 1000
  ).toISOString();
  return new Date(checkInIso).getTime() > new Date(graceDeadline).getTime();
}

export function isEarlyLeave(
  checkOutIso: string,
  dateYmd: string,
  officeSettings: Pick<OfficeSettings, "endTime">
): boolean {
  const scheduledEnd = timeOnDate(dateYmd, officeSettings.endTime);
  return new Date(checkOutIso).getTime() < new Date(scheduledEnd).getTime();
}

export interface ShiftCalculation {
  workingHours: number;
  overtimeHours: number;
  status: "present" | "half_day";
}

export function calculateShift(
  checkInIso: string,
  checkOutIso: string,
  officeSettings: Pick<OfficeSettings, "lunchBreakMinutes">,
  rules: Pick<AttendanceRules, "halfDayThresholdHours" | "overtimeStartsAfterHours">
): ShiftCalculation {
  const grossHours = hoursBetween(checkInIso, checkOutIso);
  const netHours = Math.max(0, grossHours - officeSettings.lunchBreakMinutes / 60);

  const overtimeHours =
    netHours > rules.overtimeStartsAfterHours
      ? Number((netHours - rules.overtimeStartsAfterHours).toFixed(2))
      : 0;

  const status: ShiftCalculation["status"] =
    netHours < rules.halfDayThresholdHours ? "half_day" : "present";

  return {
    workingHours: Number(netHours.toFixed(2)),
    overtimeHours,
    status,
  };
}

export function isWeekend(dateYmd: string, weekendDays: number[]): boolean {
  const day = new Date(`${dateYmd}T00:00:00`).getDay();
  return weekendDays.includes(day);
}
