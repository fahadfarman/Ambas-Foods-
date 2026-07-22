import * as Print from "expo-print";
import * as Sharing from "expo-sharing";
import type { AttendanceRecord } from "@/types/models";
import type { AttendanceSummary } from "@/services/reportService";
import { formatFriendlyDate, formatTime } from "@/utils/dateHelpers";

function rowsHtml(records: AttendanceRecord[]): string {
  return records
    .map(
      (r) => `
      <tr>
        <td>${formatFriendlyDate(r.date)}</td>
        <td class="status status-${r.status}">${r.status.replace("_", " ")}</td>
        <td>${formatTime(r.checkIn?.time ?? null)}</td>
        <td>${formatTime(r.checkOut?.time ?? null)}</td>
        <td>${r.workingHours?.toFixed(2) ?? "-"}</td>
        <td>${r.overtimeHours?.toFixed(2) ?? "-"}</td>
      </tr>`
    )
    .join("");
}

export async function generateAttendancePdf(params: {
  employeeName: string;
  employeeId: string;
  periodLabel: string;
  records: AttendanceRecord[];
  summary: AttendanceSummary;
}): Promise<void> {
  const { employeeName, employeeId, periodLabel, records, summary } = params;

  const html = `
  <html>
    <head>
      <meta charset="utf-8" />
      <style>
        body { font-family: -apple-system, Helvetica, Arial, sans-serif; padding: 24px; color: #1a1a1a; }
        h1 { color: #0B6E4F; margin-bottom: 0; }
        .subtitle { color: #666; margin-top: 4px; }
        .summary { display: flex; flex-wrap: wrap; gap: 12px; margin: 20px 0; }
        .stat { background: #F0F7F4; border-radius: 8px; padding: 12px 16px; min-width: 120px; }
        .stat .value { font-size: 20px; font-weight: 700; color: #0B6E4F; }
        .stat .label { font-size: 11px; color: #555; text-transform: uppercase; }
        table { width: 100%; border-collapse: collapse; margin-top: 12px; }
        th, td { text-align: left; padding: 8px; border-bottom: 1px solid #eee; font-size: 12px; }
        th { background: #0B6E4F; color: white; }
        .status-present, .status-late { color: #0B6E4F; font-weight: 600; }
        .status-absent { color: #C0392B; font-weight: 600; }
        .status-leave, .status-holiday { color: #B8860B; font-weight: 600; }
      </style>
    </head>
    <body>
      <h1>Ambas Foods — Attendance Report</h1>
      <div class="subtitle">${employeeName} (${employeeId}) &middot; ${periodLabel}</div>
      <div class="summary">
        <div class="stat"><div class="value">${summary.presentDays}</div><div class="label">Present</div></div>
        <div class="stat"><div class="value">${summary.absentDays}</div><div class="label">Absent</div></div>
        <div class="stat"><div class="value">${summary.lateDays}</div><div class="label">Late</div></div>
        <div class="stat"><div class="value">${summary.leaveDays}</div><div class="label">Leave</div></div>
        <div class="stat"><div class="value">${summary.totalWorkingHours.toFixed(1)}h</div><div class="label">Working Hours</div></div>
        <div class="stat"><div class="value">${summary.totalOvertimeHours.toFixed(1)}h</div><div class="label">Overtime</div></div>
      </div>
      <table>
        <thead>
          <tr><th>Date</th><th>Status</th><th>Check-In</th><th>Check-Out</th><th>Hours</th><th>OT</th></tr>
        </thead>
        <tbody>${rowsHtml(records)}</tbody>
      </table>
    </body>
  </html>`;

  const { uri } = await Print.printToFileAsync({ html });
  if (await Sharing.isAvailableAsync()) {
    await Sharing.shareAsync(uri, { mimeType: "application/pdf", dialogTitle: "Attendance Report" });
  }
}
