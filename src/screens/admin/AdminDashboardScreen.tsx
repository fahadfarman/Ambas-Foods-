import React, { useCallback, useEffect, useState } from "react";
import { View } from "react-native";
import { Surface, Text, useTheme } from "react-native-paper";
import { ScreenContainer } from "@/components/ScreenContainer";
import { StatCard } from "@/components/StatCard";
import { DashboardSkeleton } from "@/components/LoadingSkeleton";
import { useAuth } from "@/hooks/useAuth";
import { listEmployees } from "@/services/employeeService";
import { listAttendanceForDate } from "@/services/attendanceService";
import { listLeaveRequestsByStatus } from "@/services/leaveService";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { setCompanyToday } from "@/store/slices/attendanceSlice";
import { setEmployees } from "@/store/slices/employeeSlice";
import { todayYmd } from "@/utils/dateHelpers";

export function AdminDashboardScreen() {
  const theme = useTheme();
  const dispatch = useAppDispatch();
  const { profile } = useAuth();
  const employees = useAppSelector((s) => s.employee.list);
  const companyToday = useAppSelector((s) => s.attendance.companyToday);
  const [pendingLeave, setPendingLeave] = useState(0);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    const [employeeList, todayRecords, pending] = await Promise.all([
      listEmployees(),
      listAttendanceForDate(todayYmd()),
      listLeaveRequestsByStatus("pending"),
    ]);
    dispatch(setEmployees(employeeList));
    dispatch(setCompanyToday(todayRecords));
    setPendingLeave(pending.length);
    setLoading(false);
  }, [dispatch]);

  useEffect(() => {
    load();
  }, [load]);

  if (loading) {
    return (
      <ScreenContainer>
        <DashboardSkeleton />
      </ScreenContainer>
    );
  }

  const activeEmployees = employees.filter((e) => e.employmentStatus === "active");
  const presentToday = companyToday.filter((r) => r.status === "present" || r.status === "late").length;
  const lateToday = companyToday.filter((r) => r.isLate).length;
  const onLeaveToday = companyToday.filter((r) => r.status === "leave").length;
  const absentToday = Math.max(0, activeEmployees.length - companyToday.length);
  const attendancePct = activeEmployees.length
    ? Math.round((presentToday / activeEmployees.length) * 100)
    : 0;

  const departmentCounts = new Map<string, number>();
  for (const e of activeEmployees) {
    const key = e.departmentId ?? "unassigned";
    departmentCounts.set(key, (departmentCounts.get(key) ?? 0) + 1);
  }

  return (
    <ScreenContainer onRefresh={load} refreshing={loading}>
      <Surface style={{ borderRadius: 16, padding: 16, backgroundColor: theme.colors.surface }} elevation={1}>
        <Text variant="titleMedium">Welcome back, {profile?.fullName.split(" ")[0]}</Text>
        <Text variant="bodySmall" style={{ color: theme.colors.onSurfaceVariant, marginTop: 2 }}>
          Real-time attendance overview for {todayYmd()}
        </Text>
      </Surface>

      <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 12 }}>
        <StatCard label="Total Employees" value={activeEmployees.length} icon="account-group-outline" />
        <StatCard label="Present Today" value={presentToday} icon="check-circle-outline" />
        <StatCard label="Absent Today" value={absentToday} icon="close-circle-outline" accentColor="#C0392B" />
        <StatCard label="Late Today" value={lateToday} icon="clock-alert-outline" accentColor="#B8860B" />
        <StatCard label="On Leave" value={onLeaveToday} icon="airplane-takeoff" />
        <StatCard label="Pending Leave Requests" value={pendingLeave} icon="file-alert-outline" />
      </View>

      <Surface style={{ borderRadius: 16, padding: 16, backgroundColor: theme.colors.surface }} elevation={1}>
        <Text variant="titleSmall">Attendance Percentage</Text>
        <Text variant="displaySmall" style={{ color: theme.colors.primary, fontWeight: "700", marginTop: 4 }}>
          {attendancePct}%
        </Text>
      </Surface>

      <Surface style={{ borderRadius: 16, padding: 16, backgroundColor: theme.colors.surface }} elevation={1}>
        <Text variant="titleSmall" style={{ marginBottom: 8 }}>
          Department Headcount
        </Text>
        {Array.from(departmentCounts.entries()).map(([key, count]) => (
          <View key={key} style={{ flexDirection: "row", justifyContent: "space-between", paddingVertical: 4 }}>
            <Text variant="bodyMedium">{key === "unassigned" ? "Unassigned" : key}</Text>
            <Text variant="bodyMedium">{count}</Text>
          </View>
        ))}
      </Surface>
    </ScreenContainer>
  );
}
