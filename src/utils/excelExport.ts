import * as FileSystem from "expo-file-system";
import * as Sharing from "expo-sharing";
import { utils, write } from "xlsx";
import type { AttendanceRecord } from "@/types/models";
import { formatTime } from "@/utils/dateHelpers";

export async function exportAttendanceToExcel(
  records: AttendanceRecord[],
  fileNamePrefix = "attendance-report"
): Promise<void> {
  const rows = records.map((r) => ({
    Date: r.date,
    "Employee ID": r.employeeId,
    Status: r.status,
    "Check-In": formatTime(r.checkIn?.time ?? null),
    "Check-Out": formatTime(r.checkOut?.time ?? null),
    "Working Hours": r.workingHours ?? "",
    "Overtime Hours": r.overtimeHours ?? "",
    Late: r.isLate ? "Yes" : "No",
    "Early Leave": r.isEarlyLeave ? "Yes" : "No",
    "Manual Entry": r.isManualEntry ? "Yes" : "No",
  }));

  const worksheet = utils.json_to_sheet(rows);
  const workbook = utils.book_new();
  utils.book_append_sheet(workbook, worksheet, "Attendance");

  const base64 = write(workbook, { type: "base64", bookType: "xlsx" });
  const fileUri = `${FileSystem.cacheDirectory}${fileNamePrefix}-${Date.now()}.xlsx`;
  await FileSystem.writeAsStringAsync(fileUri, base64, { encoding: FileSystem.EncodingType.Base64 });

  if (await Sharing.isAvailableAsync()) {
    await Sharing.shareAsync(fileUri, {
      mimeType: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      dialogTitle: "Attendance Report (Excel)",
    });
  }
}
