import React from "react";
import { View } from "react-native";
import { Avatar, Button, Divider, List, Surface, Text, useTheme } from "react-native-paper";
import { useNavigation } from "@react-navigation/native";
import type { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { ScreenContainer } from "@/components/ScreenContainer";
import { useAuth } from "@/hooks/useAuth";
import { useAppSelector } from "@/store/hooks";
import { formatFriendlyDate } from "@/utils/dateHelpers";
import type { EmployeeStackParamList } from "@/navigation/types";

export function ProfileScreen() {
  const theme = useTheme();
  const navigation = useNavigation<NativeStackNavigationProp<EmployeeStackParamList>>();
  const { profile } = useAuth();
  const departments = useAppSelector((s) => s.directory.departments);
  const designations = useAppSelector((s) => s.directory.designations);

  if (!profile) return null;

  const department = departments.find((d) => d.id === profile.departmentId)?.name ?? "Unassigned";
  const designation = designations.find((d) => d.id === profile.designationId)?.title ?? "Unassigned";

  return (
    <ScreenContainer>
      <Surface style={{ borderRadius: 20, padding: 20, alignItems: "center", backgroundColor: theme.colors.surface }} elevation={1}>
        <Avatar.Text label={profile.fullName.slice(0, 2).toUpperCase()} size={72} />
        <Text variant="titleLarge" style={{ marginTop: 12 }}>
          {profile.fullName}
        </Text>
        <Text variant="bodyMedium" style={{ color: theme.colors.onSurfaceVariant }}>
          {designation} · {department}
        </Text>
        <View style={{ flexDirection: "row", gap: 8, marginTop: 16 }}>
          <Button mode="contained-tonal" icon="pencil-outline" onPress={() => navigation.navigate("EditProfile")}>
            Edit Profile
          </Button>
        </View>
      </Surface>

      <Surface style={{ borderRadius: 16, backgroundColor: theme.colors.surface }} elevation={1}>
        <List.Item title="Employee ID" description={profile.employeeId} left={(p) => <List.Icon {...p} icon="badge-account-outline" />} />
        <Divider />
        <List.Item title="Email" description={profile.email} left={(p) => <List.Icon {...p} icon="email-outline" />} />
        <Divider />
        <List.Item title="Phone" description={profile.phone} left={(p) => <List.Icon {...p} icon="phone-outline" />} />
        <Divider />
        <List.Item
          title="Joining Date"
          description={formatFriendlyDate(profile.joiningDate)}
          left={(p) => <List.Icon {...p} icon="calendar-outline" />}
        />
      </Surface>
    </ScreenContainer>
  );
}
