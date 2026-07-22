import React, { useEffect, useMemo, useState } from "react";
import { View } from "react-native";
import { Button, SegmentedButtons, Surface, Text, useTheme } from "react-native-paper";
import { ScreenContainer } from "@/components/ScreenContainer";
import { StatCard } from "@/components/StatCard";
import { ListSkeleton } from "@/components/LoadingSkeleton";
import { fetchCompanyAttendance, summarizeAttendance } from "@/services/reportService";
import { exportAttendanceToExcel } from "@/utils/excelExport";
import { rangeForPreset, type DateRangePreset } from "@/utils/dateHelpers";
import type { AttendanceRecord } from "@/types/models";

const PRESETS: { value: DateRangePreset; label: string }[] = [
  { value: "day", label: "Day" },
  { value: "week", label: "Week" },
  { value: "month", label: "Month" },
  { value: "year", label: "Year" },
];

export function AdminReportsScreen() {
  const theme = useTheme();
  const [preset, setPreset] = useState<DateRangePreset>("month");
  const [records, setRecords] = useState<AttendanceRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [exporting, setExporting] = useState(false);

  const range = useMemo(() => rangeForPreset(preset), [preset]);

  useEffect(() => {
    setLoading(true);
    fetchCompanyAttendance(range.start, range.end)
      .then(setRecords)
      .finally(() => setLoading(false));
  }, [range]);

  const summary = summarizeAttendance(records);
  const uniqueEmployees = new Set(records.map((r) => r.employeeId)).size;

  async function handleExport() {
    setExporting(true);
    try {
      await exportAttendanceToExcel(records, `ambas-foods-company-report-${preset}`);
    } finally {
      setExporting(false);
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
            <StatCard label="Employees Recorded" value={uniqueEmployees} icon="account-group-outline" />
            <StatCard label="Present Days" value={summary.presentDays} icon="check-circle-outline" />
            <StatCard label="Absent Days" value={summary.absentDays} icon="close-circle-outline" accentColor="#C0392B" />
            <StatCard label="Late Entries" value={summary.lateDays} icon="clock-alert-outline" accentColor="#B8860B" />
            <StatCard label="Leave Days" value={summary.leaveDays} icon="airplane-takeoff" />
            <StatCard label="Total Overtime Hrs" value={summary.totalOvertimeHours.toFixed(1)} icon="clock-plus-outline" />
          </View>

          <Surface style={{ borderRadius: 16, padding: 16, backgroundColor: theme.colors.surface }} elevation={1}>
            <Text variant="titleSmall" style={{ marginBottom: 12 }}>
              Company-wide Export
            </Text>
            <Button mode="contained-tonal" icon="file-excel-box" onPress={handleExport} loading={exporting} disabled={records.length === 0}>
              Export to Excel
            </Button>
          </Surface>
        </>
      )}
    </ScreenContainer>
  );
}
