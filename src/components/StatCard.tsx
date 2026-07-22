import React from "react";
import { StyleSheet, View } from "react-native";
import { Surface, Text, useTheme } from "react-native-paper";
import { MaterialCommunityIcons } from "@expo/vector-icons";

interface Props {
  label: string;
  value: string | number;
  icon: keyof typeof MaterialCommunityIcons.glyphMap;
  accentColor?: string;
}

export function StatCard({ label, value, icon, accentColor }: Props) {
  const theme = useTheme();
  const color = accentColor ?? theme.colors.primary;

  return (
    <Surface style={[styles.card, { backgroundColor: theme.colors.surface }]} elevation={1}>
      <View style={[styles.iconWrap, { backgroundColor: `${color}1F` }]}>
        <MaterialCommunityIcons name={icon} size={20} color={color} />
      </View>
      <Text variant="headlineSmall" style={{ color: theme.colors.onSurface, fontWeight: "700" }}>
        {value}
      </Text>
      <Text variant="labelMedium" style={{ color: theme.colors.onSurfaceVariant }}>
        {label}
      </Text>
    </Surface>
  );
}

const styles = StyleSheet.create({
  card: {
    flexBasis: "47%",
    borderRadius: 16,
    padding: 14,
    gap: 4,
  },
  iconWrap: {
    width: 36,
    height: 36,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 4,
  },
});
