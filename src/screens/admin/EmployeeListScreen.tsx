import React, { useCallback, useEffect, useMemo, useState } from "react";
import { FlatList, Pressable, View } from "react-native";
import { Avatar, Chip, FAB, Searchbar, Surface, Text, useTheme } from "react-native-paper";
import { useNavigation } from "@react-navigation/native";
import type { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { ScreenContainer } from "@/components/ScreenContainer";
import { EmptyState } from "@/components/EmptyState";
import { ListSkeleton } from "@/components/LoadingSkeleton";
import { listEmployees } from "@/services/employeeService";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { setEmployees, setSearchQuery } from "@/store/slices/employeeSlice";
import type { AdminStackParamList } from "@/navigation/types";

export function EmployeeListScreen() {
  const theme = useTheme();
  const dispatch = useAppDispatch();
  const navigation = useNavigation<NativeStackNavigationProp<AdminStackParamList>>();
  const employees = useAppSelector((s) => s.employee.list);
  const searchQuery = useAppSelector((s) => s.employee.searchQuery);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    const list = await listEmployees();
    dispatch(setEmployees(list));
    setLoading(false);
  }, [dispatch]);

  useEffect(() => {
    load();
  }, [load]);

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return employees;
    return employees.filter(
      (e) =>
        e.fullName.toLowerCase().includes(q) ||
        e.employeeId.toLowerCase().includes(q) ||
        e.email.toLowerCase().includes(q)
    );
  }, [employees, searchQuery]);

  return (
    <ScreenContainer scrollable={false}>
      <View style={{ padding: 16, paddingBottom: 0 }}>
        <Searchbar
          placeholder="Search by name, ID, or email"
          value={searchQuery}
          onChangeText={(v) => dispatch(setSearchQuery(v))}
        />
      </View>
      {loading ? (
        <View style={{ padding: 16 }}>
          <ListSkeleton />
        </View>
      ) : (
        <FlatList
          data={filtered}
          keyExtractor={(item) => item.id}
          contentContainerStyle={{ padding: 16, gap: 10, paddingBottom: 96 }}
          onRefresh={load}
          refreshing={loading}
          ListEmptyComponent={<EmptyState icon="account-search-outline" title="No employees found" />}
          renderItem={({ item }) => (
            <Surface style={{ borderRadius: 14, backgroundColor: theme.colors.surface }} elevation={1}>
              <Pressable
                style={{ flexDirection: "row", alignItems: "center", gap: 12, padding: 12 }}
                onPress={() => navigation.navigate("EmployeeDetail", { employeeUid: item.id })}
              >
                <Avatar.Text label={item.fullName.slice(0, 2).toUpperCase()} size={44} />
                <View style={{ flex: 1 }}>
                  <Text variant="titleSmall">{item.fullName}</Text>
                  <Text variant="bodySmall" style={{ color: theme.colors.onSurfaceVariant }}>
                    {item.employeeId} · {item.email}
                  </Text>
                </View>
                <Chip compact mode={item.employmentStatus === "active" ? "flat" : "outlined"}>
                  {item.employmentStatus}
                </Chip>
              </Pressable>
            </Surface>
          )}
        />
      )}
      <FAB icon="plus" style={{ position: "absolute", right: 16, bottom: 16 }} onPress={() => navigation.navigate("AddEmployee")} />
    </ScreenContainer>
  );
}
