import React, { useEffect, useMemo, useState } from "react";
import { View } from "react-native";
import { Button, SegmentedButtons, Surface, Text, useTheme } from "react-native-paper";
import { ScreenContainer } from "@/components/ScreenContainer";
import { StatCard } from "@/components/StatCard";
import { ListSkeleton } from "@/components/LoadingSkeleton";
import { useAuth } from "@/hooks/useAuth";
import { listAttendanceForEmployee } from "@/services/attendanceService";
import { summarizeAttendance } from "@/services/reportService";
import { generateAttendancePdf } from "@/utils/pdfExport";
import { exportAttendanceToExcel } from "@/utils/excelExport";
import { rangeForPreset, type DateRangePreset } from "@/utils/dateHelpers";
import type { AttendanceRecord } from "@/types/models";

const PRESETS: { value: DateRangePreset; label: string }[] = [
  { value: "day", label: "Day" },
  { value: "week", label: "Week" },
  { value: "month", label: "Month" },
  { value: "year", label: "Year" },
];

export function AttendanceReportsScreen() {
  const theme = useTheme();
  const { profile } = useAuth();
  const [preset, setPreset] = useState<DateRangePreset>("month");
  const [records, setRecords] = useState<AttendanceRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [exporting, setExporting] = useState<"pdf" | "excel" | null>(null);

  const range = useMemo(() => rangeForPreset(preset), [preset]);

  useEffect(() => {
    if (!profile) return;
    setLoading(true);
    listAttendanceForEmployee(profile.employeeId, range.start, range.end)
      .then(setRecords)
      .finally(() => setLoading(false));
  }, [profile, range]);

  const summary = summarizeAttendance(records);

  async function handleExportPdf() {
    if (!profile) return;
    setExporting("pdf");
    try {
      await generateAttendancePdf({
        employeeName: profile.fullName,
        employeeId: profile.employeeId,
        periodLabel: `${range.start} to ${range.end}`,
        records,
        summary,
      });
    } finally {
      setExporting(null);
    }
  }

  async function handleExportExcel() {
    setExporting("excel");
    try {
      await exportAttendanceToExcel(records, `${profile?.employeeId ?? "attendance"}-${preset}`);
    } finally {
      setExporting(null);
    }
  }

  return (
    <ScreenContainer>
      <SegmentedButtons value={preset} onValueChange={(v) => setPreset(v as DateRangePreset)} buttons={PRESETS} />

      {loading ? (
        <ListSkeleton rows={4} />
      ) : (
        <>
          <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 12 }}>
            <StatCard label="Present" value={summary.presentDays} icon="check-circle-outline" />
            <StatCard label="Absent" value={summary.absentDays} icon="close-circle-outline" accentColor="#C0392B" />
            <StatCard label="Late" value={summary.lateDays} icon="clock-alert-outline" accentColor="#B8860B" />
            <StatCard label="Leave" value={summary.leaveDays} icon="airplane-takeoff" />
            <StatCard label="Working Hrs" value={summary.totalWorkingHours.toFixed(1)} icon="timer-outline" />
            <StatCard label="Overtime Hrs" value={summary.totalOvertimeHours.toFixed(1)} icon="clock-plus-outline" />
          </View>

          <Surface style={{ borderRadius: 16, padding: 16, marginTop: 8, backgroundColor: theme.colors.surface }} elevation={1}>
            <Text variant="titleSmall" style={{ marginBottom: 12 }}>
              Export Report
            </Text>
            <View style={{ flexDirection: "row", gap: 10 }}>
              <Button
                mode="contained-tonal"
                icon="file-pdf-box"
                onPress={handleExportPdf}
                loading={exporting === "pdf"}
                disabled={!!exporting || records.length === 0}
                style={{ flex: 1 }}
              >
                PDF
              </Button>
              <Button
                mode="contained-tonal"
                icon="file-excel-box"
                onPress={handleExportExcel}
                loading={exporting === "excel"}
                disabled={!!exporting || records.length === 0}
                style={{ flex: 1 }}
              >
                Excel
              </Button>
            </View>
          </Surface>
        </>
      )}
    </ScreenContainer>
  );
}
