import React, { useEffect, useRef } from "react";
import { Animated, StyleSheet, View, ViewStyle } from "react-native";
import { useTheme } from "react-native-paper";

interface Props {
  width?: number | `${number}%`;
  height?: number;
  style?: ViewStyle;
  borderRadius?: number;
}

export function SkeletonBlock({ width = "100%", height = 16, borderRadius = 8, style }: Props) {
  const theme = useTheme();
  const opacity = useRef(new Animated.Value(0.4)).current;

  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(opacity, { toValue: 1, duration: 650, useNativeDriver: true }),
        Animated.timing(opacity, { toValue: 0.4, duration: 650, useNativeDriver: true }),
      ])
    );
    loop.start();
    return () => loop.stop();
  }, [opacity]);

  return (
    <Animated.View
      style={[
        { width, height, borderRadius, backgroundColor: theme.colors.surfaceVariant, opacity },
        style,
      ]}
    />
  );
}

export function DashboardSkeleton() {
  return (
    <View style={styles.container}>
      <SkeletonBlock height={90} borderRadius={16} />
      <View style={styles.row}>
        <SkeletonBlock width="47%" height={90} borderRadius={16} />
        <SkeletonBlock width="47%" height={90} borderRadius={16} />
      </View>
      <View style={styles.row}>
        <SkeletonBlock width="47%" height={90} borderRadius={16} />
        <SkeletonBlock width="47%" height={90} borderRadius={16} />
      </View>
      <SkeletonBlock height={140} borderRadius={16} />
    </View>
  );
}

export function ListSkeleton({ rows = 6 }: { rows?: number }) {
  return (
    <View style={styles.container}>
      {Array.from({ length: rows }).map((_, i) => (
        <SkeletonBlock key={i} height={64} borderRadius={12} />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { gap: 12 },
  row: { flexDirection: "row", gap: 12 },
});
