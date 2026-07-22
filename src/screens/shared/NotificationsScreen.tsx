import React, { useCallback, useEffect, useState } from "react";
import { FlatList } from "react-native";
import { List, Surface, useTheme } from "react-native-paper";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { ScreenContainer } from "@/components/ScreenContainer";
import { EmptyState } from "@/components/EmptyState";
import { ListSkeleton } from "@/components/LoadingSkeleton";
import { useAuth } from "@/hooks/useAuth";
import { listNotificationsForUser, markNotificationRead } from "@/services/notificationService";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { markRead, setNotifications } from "@/store/slices/notificationSlice";

const TYPE_ICON: Record<string, keyof typeof MaterialCommunityIcons.glyphMap> = {
  attendance_reminder: "clock-alert-outline",
  leave_status: "airplane-takeoff",
  announcement: "bullhorn-outline",
  holiday: "calendar-star",
  meeting_reminder: "account-group-outline",
  emergency_alert: "alert-octagon-outline",
  hr_update: "briefcase-outline",
};

export function NotificationsScreen() {
  const theme = useTheme();
  const dispatch = useAppDispatch();
  const { profile } = useAuth();
  const items = useAppSelector((s) => s.notification.items);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    if (!profile) return;
    setLoading(true);
    const list = await listNotificationsForUser(profile.id);
    dispatch(setNotifications(list));
    setLoading(false);
  }, [profile, dispatch]);

  useEffect(() => {
    load();
  }, [load]);

  async function handlePress(id: string, read: boolean) {
    if (!read) {
      dispatch(markRead(id));
      await markNotificationRead(id);
    }
  }

  if (loading) {
    return (
      <ScreenContainer>
        <ListSkeleton />
      </ScreenContainer>
    );
  }

  return (
    <ScreenContainer scrollable={false}>
      <FlatList
        data={items}
        keyExtractor={(item) => item.id}
        contentContainerStyle={{ padding: 16, gap: 10 }}
        onRefresh={load}
        refreshing={loading}
        ListEmptyComponent={<EmptyState icon="bell-outline" title="No notifications yet" />}
        renderItem={({ item }) => (
          <Surface
            style={{ borderRadius: 14, backgroundColor: item.read ? theme.colors.surface : theme.colors.surfaceVariant }}
            elevation={1}
          >
            <List.Item
              title={item.title}
              description={item.body}
              descriptionNumberOfLines={3}
              left={(props) => <List.Icon {...props} icon={TYPE_ICON[item.type] ?? "bell-outline"} />}
              onPress={() => handlePress(item.id, item.read)}
            />
          </Surface>
        )}
      />
    </ScreenContainer>
  );
}
