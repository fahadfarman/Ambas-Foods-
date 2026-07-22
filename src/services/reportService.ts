import { getDocs, orderBy, query, where } from "firebase/firestore";
import { attendanceCol } from "@/services/collections";
import type { AttendanceRecord } from "@/types/models";

export interface AttendanceSummary {
  presentDays: number;
  absentDays: number;
  lateDays: number;
  halfDays: number;
  leaveDays: number;
  holidayDays: number;
  totalWorkingHours: number;
  totalOvertimeHours: number;
}

export function summarizeAttendance(records: AttendanceRecord[]): AttendanceSummary {
  return records.reduce<AttendanceSummary>(
    (acc, r) => {
      switch (r.status) {
        case "present":
          acc.presentDays += 1;
          break;
        case "late":
          acc.presentDays += 1;
          acc.lateDays += 1;
          break;
        case "absent":
          acc.absentDays += 1;
          break;
        case "half_day":
          acc.halfDays += 1;
          break;
        case "leave":
          acc.leaveDays += 1;
          break;
        case "holiday":
          acc.holidayDays += 1;
          break;
      }
      acc.totalWorkingHours += r.workingHours ?? 0;
      acc.totalOvertimeHours += r.overtimeHours ?? 0;
      return acc;
    },
    {
      presentDays: 0,
      absentDays: 0,
      lateDays: 0,
      halfDays: 0,
      leaveDays: 0,
      holidayDays: 0,
      totalWorkingHours: 0,
      totalOvertimeHours: 0,
    }
  );
}

export async function fetchCompanyAttendance(startYmd: string, endYmd: string): Promise<AttendanceRecord[]> {
  const snap = await getDocs(
    query(
      attendanceCol(),
      where("date", ">=", startYmd),
      where("date", "<=", endYmd),
      orderBy("date", "desc")
    )
  );
  return snap.docs.map((d) => d.data());
}

export interface DepartmentBreakdown {
  departmentId: string;
  presentToday: number;
  absentToday: number;
  onLeaveToday: number;
  totalEmployees: number;
}
