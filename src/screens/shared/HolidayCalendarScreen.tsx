import React, { useCallback, useEffect, useState } from "react";
import { FlatList, View } from "react-native";
import { Surface, Text, useTheme } from "react-native-paper";
import { ScreenContainer } from "@/components/ScreenContainer";
import { EmptyState } from "@/components/EmptyState";
import { ListSkeleton } from "@/components/LoadingSkeleton";
import { listHolidays } from "@/services/directoryService";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { setHolidays } from "@/store/slices/directorySlice";
import { formatFriendlyDate, todayYmd } from "@/utils/dateHelpers";
import { brand } from "@/theme/colors";

export function HolidayCalendarScreen() {
  const theme = useTheme();
  const dispatch = useAppDispatch();
  const holidays = useAppSelector((s) => s.directory.holidays);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    const list = await listHolidays(true);
    dispatch(setHolidays(list));
    setLoading(false);
  }, [dispatch]);

  useEffect(() => {
    load();
  }, [load]);

  if (loading) {
    return (
      <ScreenContainer>
        <ListSkeleton />
      </ScreenContainer>
    );
  }

  const today = todayYmd();

  return (
    <ScreenContainer scrollable={false}>
      <FlatList
        data={holidays}
        keyExtractor={(item) => item.id}
        contentContainerStyle={{ padding: 16, gap: 10 }}
        onRefresh={load}
        refreshing={loading}
        ListEmptyComponent={<EmptyState icon="calendar-star" title="No holidays published yet" />}
        renderItem={({ item }) => {
          const upcoming = item.date >= today;
          return (
            <Surface style={{ borderRadius: 14, backgroundColor: theme.colors.surface }} elevation={1}>
              <View style={{ flexDirection: "row", alignItems: "center", padding: 14, gap: 12 }}>
                <View
                  style={{
                    width: 4,
                    alignSelf: "stretch",
                    borderRadius: 2,
                    backgroundColor: upcoming ? brand.primary : theme.colors.outline,
                  }}
                />
                <View style={{ flex: 1 }}>
                  <Text variant="titleSmall" style={{ color: theme.colors.onSurface }}>
                    {item.title}
                  </Text>
                  <Text variant="bodySmall" style={{ color: theme.colors.onSurfaceVariant }}>
                    {formatFriendlyDate(item.date)} · {item.type === "public" ? "Public Holiday" : "Company Holiday"}
                  </Text>
                </View>
              </View>
            </Surface>
          );
        }}
      />
    </ScreenContainer>
  );
}
