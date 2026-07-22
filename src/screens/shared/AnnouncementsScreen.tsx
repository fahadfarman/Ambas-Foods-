import React, { useCallback, useEffect, useState } from "react";
import { FlatList } from "react-native";
import { Chip, Surface, Text, useTheme } from "react-native-paper";
import { ScreenContainer } from "@/components/ScreenContainer";
import { EmptyState } from "@/components/EmptyState";
import { ListSkeleton } from "@/components/LoadingSkeleton";
import { listAnnouncements } from "@/services/directoryService";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { setAnnouncements } from "@/store/slices/directorySlice";

export function AnnouncementsScreen() {
  const theme = useTheme();
  const dispatch = useAppDispatch();
  const announcements = useAppSelector((s) => s.directory.announcements);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    const list = await listAnnouncements();
    dispatch(setAnnouncements(list));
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

  return (
    <ScreenContainer scrollable={false}>
      <FlatList
        data={[...announcements].sort((a, b) => Number(b.pinned) - Number(a.pinned))}
        keyExtractor={(item) => item.id}
        contentContainerStyle={{ padding: 16, gap: 12 }}
        onRefresh={load}
        refreshing={loading}
        ListEmptyComponent={<EmptyState icon="bullhorn-outline" title="No announcements yet" />}
        renderItem={({ item }) => (
          <Surface style={{ borderRadius: 16, padding: 16, backgroundColor: theme.colors.surface }} elevation={1}>
            <Text variant="titleMedium" style={{ color: theme.colors.onSurface }}>
              {item.title}
            </Text>
            <Text variant="bodyMedium" style={{ color: theme.colors.onSurfaceVariant, marginTop: 6 }}>
              {item.body}
            </Text>
            <Text variant="bodySmall" style={{ color: theme.colors.onSurfaceVariant, marginTop: 10 }}>
              {new Date(item.createdAt).toLocaleDateString()}
            </Text>
            {item.pinned ? (
              <Chip icon="pin" style={{ alignSelf: "flex-start", marginTop: 8 }} compact>
                Pinned
              </Chip>
            ) : null}
          </Surface>
        )}
      />
    </ScreenContainer>
  );
}
