import React from "react";
import { StyleSheet, View } from "react-native";
import { Text } from "react-native-paper";
import { statusColor } from "@/theme/colors";
import type { AttendanceStatus } from "@/types/models";

const LABELS: Record<AttendanceStatus, string> = {
  present: "Present",
  absent: "Absent",
  late: "Late",
  half_day: "Half Day",
  leave: "Leave",
  holiday: "Holiday",
  pending_approval: "Pending",
};

export function StatusBadge({ status }: { status: AttendanceStatus }) {
  const color = statusColor[status];
  return (
    <View style={[styles.badge, { backgroundColor: `${color}22`, borderColor: color }]}>
      <Text style={{ color, fontWeight: "600", fontSize: 12 }}>{LABELS[status]}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 20,
    borderWidth: 1,
    alignSelf: "flex-start",
  },
});
