import React, { useCallback, useEffect, useMemo, useState } from "react";
import { FlatList, View } from "react-native";
import { SegmentedButtons } from "react-native-paper";
import { ScreenContainer } from "@/components/ScreenContainer";
import { AttendanceRow } from "@/components/AttendanceRow";
import { EmptyState } from "@/components/EmptyState";
import { ListSkeleton } from "@/components/LoadingSkeleton";
import { useAuth } from "@/hooks/useAuth";
import { listAttendanceForEmployee } from "@/services/attendanceService";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { setHistory, setLoading } from "@/store/slices/attendanceSlice";
import { rangeForPreset, type DateRangePreset } from "@/utils/dateHelpers";

const PRESETS: { value: DateRangePreset; label: string }[] = [
  { value: "day", label: "Day" },
  { value: "week", label: "Week" },
  { value: "month", label: "Month" },
  { value: "year", label: "Year" },
];

export function AttendanceHistoryScreen() {
  const dispatch = useAppDispatch();
  const { profile } = useAuth();
  const history = useAppSelector((s) => s.attendance.history);
  const loading = useAppSelector((s) => s.attendance.loading);
  const [preset, setPreset] = useState<DateRangePreset>("month");

  const range = useMemo(() => rangeForPreset(preset), [preset]);

  const load = useCallback(async () => {
    if (!profile) return;
    dispatch(setLoading(true));
    const records = await listAttendanceForEmployee(profile.employeeId, range.start, range.end);
    dispatch(setHistory(records));
    dispatch(setLoading(false));
  }, [profile, dispatch, range]);

  useEffect(() => {
    load();
  }, [load]);

  return (
    <ScreenContainer scrollable={false}>
      <View style={{ padding: 16, paddingBottom: 0 }}>
        <SegmentedButtons
          value={preset}
          onValueChange={(v) => setPreset(v as DateRangePreset)}
          buttons={PRESETS}
        />
      </View>
      {loading ? (
        <View style={{ padding: 16 }}>
          <ListSkeleton />
        </View>
      ) : (
        <FlatList
          data={history}
          keyExtractor={(item) => item.id}
          contentContainerStyle={{ padding: 16, gap: 10 }}
          onRefresh={load}
          refreshing={loading}
          ListEmptyComponent={<EmptyState icon="calendar-blank-outline" title="No attendance records for this period" />}
          renderItem={({ item }) => <AttendanceRow record={item} />}
        />
      )}
    </ScreenContainer>
  );
}
