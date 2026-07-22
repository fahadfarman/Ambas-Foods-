import React, { useCallback, useEffect, useState } from "react";
import { FlatList } from "react-native";
import { List, Surface, useTheme } from "react-native-paper";
import { ScreenContainer } from "@/components/ScreenContainer";
import { EmptyState } from "@/components/EmptyState";
import { ListSkeleton } from "@/components/LoadingSkeleton";
import { fetchRecentActivity } from "@/services/activityLogService";
import type { ActivityLog } from "@/types/models";

export function ActivityLogsScreen() {
  const theme = useTheme();
  const [logs, setLogs] = useState<ActivityLog[]>([]);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    const list = await fetchRecentActivity(150);
    setLogs(list);
    setLoading(false);
  }, []);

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

  return (
    <ScreenContainer scrollable={false}>
      <FlatList
        data={logs}
        keyExtractor={(item) => item.id}
        contentContainerStyle={{ padding: 16, gap: 8 }}
        onRefresh={load}
        refreshing={loading}
        ListEmptyComponent={<EmptyState icon="text-box-search-outline" title="No activity recorded yet" />}
        renderItem={({ item }) => (
          <Surface style={{ borderRadius: 12, backgroundColor: theme.colors.surface }} elevation={1}>
            <List.Item
              title={item.description}
              description={`${item.actorName} · ${new Date(item.createdAt).toLocaleString()}`}
              left={(p) => <List.Icon {...p} icon="history" />}
            />
          </Surface>
        )}
      />
    </ScreenContainer>
  );
}
