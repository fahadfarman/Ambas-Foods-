import React from "react";
import { StyleSheet, View } from "react-native";
import { Surface, Text, useTheme } from "react-native-paper";
import { StatusBadge } from "@/components/StatusBadge";
import { formatFriendlyDate, formatTime } from "@/utils/dateHelpers";
import type { AttendanceRecord } from "@/types/models";

export function AttendanceRow({ record }: { record: AttendanceRecord }) {
  const theme = useTheme();
  return (
    <Surface style={[styles.card, { backgroundColor: theme.colors.surface }]} elevation={1}>
      <View style={styles.left}>
        <Text variant="titleSmall" style={{ color: theme.colors.onSurface }}>
          {formatFriendlyDate(record.date)}
        </Text>
        <Text variant="bodySmall" style={{ color: theme.colors.onSurfaceVariant }}>
          In {formatTime(record.checkIn?.time ?? null)} &middot; Out{" "}
          {formatTime(record.checkOut?.time ?? null)}
        </Text>
        {record.workingHours != null ? (
          <Text variant="bodySmall" style={{ color: theme.colors.onSurfaceVariant }}>
            {record.workingHours.toFixed(1)}h worked
            {record.overtimeHours ? ` · ${record.overtimeHours.toFixed(1)}h OT` : ""}
          </Text>
        ) : null}
      </View>
      <StatusBadge status={record.status} />
    </Surface>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    borderRadius: 14,
    padding: 14,
  },
  left: { gap: 2 },
});
