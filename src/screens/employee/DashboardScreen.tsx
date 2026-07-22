import React, { useCallback, useEffect, useState } from "react";
import { View } from "react-native";
import { Avatar, Button, Surface, Text, useTheme } from "react-native-paper";
import { useNavigation } from "@react-navigation/native";
import type { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { ScreenContainer } from "@/components/ScreenContainer";
import { StatCard } from "@/components/StatCard";
import { StatusBadge } from "@/components/StatusBadge";
import { DashboardSkeleton } from "@/components/LoadingSkeleton";
import { useAuth } from "@/hooks/useAuth";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { setHistory, setToday } from "@/store/slices/attendanceSlice";
import { getTodayAttendance, listAttendanceForEmployee } from "@/services/attendanceService";
import { listLeaveRequestsForEmployee } from "@/services/leaveService";
import { summarizeAttendance } from "@/services/reportService";
import { listHolidays } from "@/services/directoryService";
import { setHolidays } from "@/store/slices/directorySlice";
import { rangeForPreset, todayYmd, formatTime, formatFriendlyDate } from "@/utils/dateHelpers";
import { brand } from "@/theme/colors";
import type { EmployeeStackParamList } from "@/navigation/types";

const ANNUAL_LEAVE_ALLOWANCE = 20;

export function DashboardScreen() {
  const theme = useTheme();
  const dispatch = useAppDispatch();
  const navigation = useNavigation<NativeStackNavigationProp<EmployeeStackParamList>>();
  const { profile } = useAuth();
  const today = useAppSelector((s) => s.attendance.today);
  const history = useAppSelector((s) => s.attendance.history);
  const holidays = useAppSelector((s) => s.directory.holidays);
  const [loading, setLoading] = useState(true);
  const [approvedLeaveDays, setApprovedLeaveDays] = useState(0);

  const load = useCallback(async () => {
    if (!profile) return;
    setLoading(true);
    const { start, end } = rangeForPreset("month");
    const [todayRecord, monthHistory, leaveRequests, upcomingHolidays] = await Promise.all([
      getTodayAttendance(profile.employeeId, todayYmd()),
      listAttendanceForEmployee(profile.employeeId, start, end),
      listLeaveRequestsForEmployee(profile.employeeId),
      listHolidays(true),
    ]);
    dispatch(setToday(todayRecord));
    dispatch(setHistory(monthHistory));
    dispatch(setHolidays(upcomingHolidays));
    setApprovedLeaveDays(
      leaveRequests.filter((r) => r.status === "approved").reduce((sum, r) => sum + r.totalDays, 0)
    );
    setLoading(false);
  }, [profile, dispatch]);

  useEffect(() => {
    load();
  }, [load]);

  if (loading || !profile) {
    return (
      <ScreenContainer>
        <DashboardSkeleton />
      </ScreenContainer>
    );
  }

  const summary = summarizeAttendance(history);
  const nextHoliday = holidays.find((h) => h.date >= todayYmd());
  const leaveBalance = Math.max(0, ANNUAL_LEAVE_ALLOWANCE - approvedLeaveDays);

  return (
    <ScreenContainer onRefresh={load} refreshing={loading}>
      <Surface style={{ borderRadius: 20, padding: 18, backgroundColor: brand.primary }} elevation={2}>
        <View style={{ flexDirection: "row", alignItems: "center", gap: 12 }}>
          <Avatar.Text label={profile.fullName.slice(0, 2).toUpperCase()} size={52} />
          <View style={{ flex: 1 }}>
            <Text variant="titleMedium" style={{ color: "white" }}>
              Welcome, {profile.fullName.split(" ")[0]}
            </Text>
            <Text variant="bodySmall" style={{ color: "rgba(255,255,255,0.85)" }}>
              {profile.employeeId} · {formatFriendlyDate(todayYmd())}
            </Text>
          </View>
        </View>
      </Surface>

      <Surface style={{ borderRadius: 16, padding: 16, backgroundColor: theme.colors.surface }} elevation={1}>
        <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center" }}>
          <Text variant="titleMedium">Today's Attendance</Text>
          {today ? <StatusBadge status={today.status} /> : null}
        </View>
        <View style={{ flexDirection: "row", justifyContent: "space-between", marginTop: 14 }}>
          <View>
            <Text variant="bodySmall" style={{ color: theme.colors.onSurfaceVariant }}>
              Check-In
            </Text>
            <Text variant="titleLarge">{formatTime(today?.checkIn?.time ?? null)}</Text>
          </View>
          <View>
            <Text variant="bodySmall" style={{ color: theme.colors.onSurfaceVariant }}>
              Check-Out
            </Text>
            <Text variant="titleLarge">{formatTime(today?.checkOut?.time ?? null)}</Text>
          </View>
          <View>
            <Text variant="bodySmall" style={{ color: theme.colors.onSurfaceVariant }}>
              Overtime
            </Text>
            <Text variant="titleLarge">{today?.overtimeHours ? `${today.overtimeHours.toFixed(1)}h` : "-"}</Text>
          </View>
        </View>

        {!today?.checkIn ? (
          <Button mode="contained" style={{ marginTop: 16 }} onPress={() => navigation.navigate("CheckIn")}>
            Check In Now
          </Button>
        ) : !today?.checkOut ? (
          <Button mode="contained" style={{ marginTop: 16 }} onPress={() => navigation.navigate("CheckOut")}>
            Check Out
          </Button>
        ) : (
          <Text variant="bodyMedium" style={{ marginTop: 16, color: theme.colors.onSurfaceVariant }}>
            You've completed today's shift. See you tomorrow!
          </Text>
        )}
      </Surface>

      <Text variant="titleMedium" style={{ marginTop: 4 }}>
        This Month
      </Text>
      <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 12 }}>
        <StatCard label="Present" value={summary.presentDays} icon="check-circle-outline" accentColor={theme.colors.primary} />
        <StatCard label="Absent" value={summary.absentDays} icon="close-circle-outline" accentColor="#C0392B" />
        <StatCard label="Late Entries" value={summary.lateDays} icon="clock-alert-outline" accentColor="#B8860B" />
        <StatCard label="Overtime Hrs" value={summary.totalOvertimeHours.toFixed(1)} icon="clock-plus-outline" />
      </View>

      <View style={{ flexDirection: "row", gap: 12 }}>
        <Surface style={{ flex: 1, borderRadius: 16, padding: 16, backgroundColor: theme.colors.surface }} elevation={1}>
          <Text variant="bodySmall" style={{ color: theme.colors.onSurfaceVariant }}>
            Leave Balance
          </Text>
          <Text variant="headlineSmall" style={{ fontWeight: "700" }}>
            {leaveBalance} days
          </Text>
        </Surface>
        <Surface style={{ flex: 1, borderRadius: 16, padding: 16, backgroundColor: theme.colors.surface }} elevation={1}>
          <Text variant="bodySmall" style={{ color: theme.colors.onSurfaceVariant }}>
            Next Holiday
          </Text>
          <Text variant="titleMedium" numberOfLines={1}>
            {nextHoliday ? nextHoliday.title : "None scheduled"}
          </Text>
          <Text variant="bodySmall" style={{ color: theme.colors.onSurfaceVariant }}>
            {nextHoliday ? formatFriendlyDate(nextHoliday.date) : ""}
          </Text>
        </Surface>
      </View>
    </ScreenContainer>
  );
}
