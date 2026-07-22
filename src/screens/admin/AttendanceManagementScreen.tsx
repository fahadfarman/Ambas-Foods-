import React, { useCallback, useEffect, useMemo, useState } from "react";
import { FlatList, Pressable, View } from "react-native";
import { Chip, Searchbar, Surface, Text, useTheme } from "react-native-paper";
import { useNavigation } from "@react-navigation/native";
import type { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { ScreenContainer } from "@/components/ScreenContainer";
import { StatusBadge } from "@/components/StatusBadge";
import { EmptyState } from "@/components/EmptyState";
import { ListSkeleton } from "@/components/LoadingSkeleton";
import { DateField } from "@/components/DateField";
import { listAttendanceForDate } from "@/services/attendanceService";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { setCompanyToday } from "@/store/slices/attendanceSlice";
import { formatTime, todayYmd } from "@/utils/dateHelpers";
import type { AdminStackParamList } from "@/navigation/types";
import type { AttendanceStatus } from "@/types/models";

const STATUS_FILTERS: (AttendanceStatus | "all")[] = ["all", "present", "late", "absent", "half_day", "leave"];

export function AttendanceManagementScreen() {
  const theme = useTheme();
  const dispatch = useAppDispatch();
  const navigation = useNavigation<NativeStackNavigationProp<AdminStackParamList>>();
  const records = useAppSelector((s) => s.attendance.companyToday);
  const [date, setDate] = useState(todayYmd());
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<AttendanceStatus | "all">("all");
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    const list = await listAttendanceForDate(date);
    dispatch(setCompanyToday(list));
    setLoading(false);
  }, [date, dispatch]);

  useEffect(() => {
    load();
  }, [load]);

  const filtered = useMemo(() => {
    return records.filter((r) => {
      const matchesSearch = search.trim() ? r.employeeId.toLowerCase().includes(search.trim().toLowerCase()) : true;
      const matchesStatus = statusFilter === "all" ? true : r.status === statusFilter;
      return matchesSearch && matchesStatus;
    });
  }, [records, search, statusFilter]);

  return (
    <ScreenContainer scrollable={false}>
      <View style={{ padding: 16, paddingBottom: 0, gap: 10 }}>
        <DateField label="Date" valueYmd={date} onChange={setDate} />
        <Searchbar placeholder="Search by employee ID" value={search} onChangeText={setSearch} />
        <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8 }}>
          {STATUS_FILTERS.map((s) => (
            <Chip key={s} selected={statusFilter === s} onPress={() => setStatusFilter(s)}>
              {s === "all" ? "All" : s.replace("_", " ")}
            </Chip>
          ))}
        </View>
      </View>

      {loading ? (
        <View style={{ padding: 16 }}>
          <ListSkeleton />
        </View>
      ) : (
        <FlatList
          data={filtered}
          keyExtractor={(item) => item.id}
          contentContainerStyle={{ padding: 16, gap: 10 }}
          onRefresh={load}
          refreshing={loading}
          ListEmptyComponent={<EmptyState icon="calendar-remove-outline" title="No records for this filter" />}
          renderItem={({ item }) => (
            <Surface style={{ borderRadius: 14, backgroundColor: theme.colors.surface }} elevation={1}>
              <Pressable
                style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center", padding: 14 }}
                onPress={() => navigation.navigate("EditAttendance", { recordId: item.id, employeeId: item.employeeId, date: item.date })}
              >
                <View>
                  <Text variant="titleSmall">{item.employeeId}</Text>
                  <Text variant="bodySmall" style={{ color: theme.colors.onSurfaceVariant }}>
                    In {formatTime(item.checkIn?.time ?? null)} · Out {formatTime(item.checkOut?.time ?? null)}
                  </Text>
                </View>
                <StatusBadge status={item.status} />
              </Pressable>
            </Surface>
          )}
        />
      )}
    </ScreenContainer>
  );
}
