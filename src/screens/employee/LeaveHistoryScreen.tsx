import React, { useCallback, useEffect, useState } from "react";
import { FlatList, View } from "react-native";
import { FAB, Surface, Text, useTheme } from "react-native-paper";
import { useNavigation } from "@react-navigation/native";
import type { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { ScreenContainer } from "@/components/ScreenContainer";
import { EmptyState } from "@/components/EmptyState";
import { ListSkeleton } from "@/components/LoadingSkeleton";
import { useAuth } from "@/hooks/useAuth";
import { listLeaveRequestsForEmployee } from "@/services/leaveService";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { setLeaveLoading, setMyLeaveRequests } from "@/store/slices/leaveSlice";
import { formatFriendlyDate } from "@/utils/dateHelpers";
import type { EmployeeStackParamList } from "@/navigation/types";
import type { LeaveStatus } from "@/types/models";

const STATUS_COLOR: Record<LeaveStatus, string> = {
  pending: "#B8860B",
  approved: "#1E8E5A",
  rejected: "#C0392B",
};

const LEAVE_LABEL: Record<string, string> = {
  sick: "Sick Leave",
  casual: "Casual Leave",
  annual: "Annual Leave",
  emergency: "Emergency Leave",
};

export function LeaveHistoryScreen() {
  const theme = useTheme();
  const dispatch = useAppDispatch();
  const navigation = useNavigation<NativeStackNavigationProp<EmployeeStackParamList>>();
  const { profile } = useAuth();
  const requests = useAppSelector((s) => s.leave.myRequests);
  const loading = useAppSelector((s) => s.leave.loading);

  const load = useCallback(async () => {
    if (!profile) return;
    dispatch(setLeaveLoading(true));
    const list = await listLeaveRequestsForEmployee(profile.employeeId);
    dispatch(setMyLeaveRequests(list));
    dispatch(setLeaveLoading(false));
  }, [profile, dispatch]);

  useEffect(() => {
    load();
  }, [load]);

  return (
    <ScreenContainer scrollable={false}>
      {loading ? (
        <View style={{ padding: 16 }}>
          <ListSkeleton />
        </View>
      ) : (
        <FlatList
          data={requests}
          keyExtractor={(item) => item.id}
          contentContainerStyle={{ padding: 16, gap: 10, paddingBottom: 96 }}
          onRefresh={load}
          refreshing={loading}
          ListEmptyComponent={<EmptyState icon="airplane-takeoff" title="No leave requests yet" description="Tap + to apply for leave." />}
          renderItem={({ item }) => (
            <Surface style={{ borderRadius: 14, padding: 14, backgroundColor: theme.colors.surface }} elevation={1}>
              <View style={{ flexDirection: "row", justifyContent: "space-between" }}>
                <Text variant="titleSmall">{LEAVE_LABEL[item.leaveType]}</Text>
                <Text style={{ color: STATUS_COLOR[item.status], fontWeight: "600", textTransform: "capitalize" }}>
                  {item.status}
                </Text>
              </View>
              <Text variant="bodySmall" style={{ color: theme.colors.onSurfaceVariant, marginTop: 4 }}>
                {formatFriendlyDate(item.startDate)} → {formatFriendlyDate(item.endDate)} · {item.totalDays} day(s)
              </Text>
              <Text variant="bodySmall" style={{ marginTop: 6 }}>
                {item.reason}
              </Text>
              {item.reviewRemarks ? (
                <Text variant="bodySmall" style={{ color: theme.colors.onSurfaceVariant, marginTop: 6 }}>
                  Remarks: {item.reviewRemarks}
                </Text>
              ) : null}
            </Surface>
          )}
        />
      )}
      <FAB icon="plus" style={{ position: "absolute", right: 16, bottom: 16 }} onPress={() => navigation.navigate("ApplyLeave")} />
    </ScreenContainer>
  );
}
