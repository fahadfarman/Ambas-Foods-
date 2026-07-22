import React from "react";
import { List } from "react-native-paper";
import { useNavigation } from "@react-navigation/native";
import type { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { ScreenContainer } from "@/components/ScreenContainer";
import type { AdminStackParamList } from "@/navigation/types";

export function AdminMoreScreen() {
  const navigation = useNavigation<NativeStackNavigationProp<AdminStackParamList>>();

  return (
    <ScreenContainer>
      <List.Section title="Reports & Insights">
        <List.Item title="Reports" left={(p) => <List.Icon {...p} icon="file-chart-outline" />} onPress={() => navigation.navigate("AdminReports")} />
        <List.Item title="Activity Logs" left={(p) => <List.Icon {...p} icon="text-box-search-outline" />} onPress={() => navigation.navigate("ActivityLogs")} />
      </List.Section>

      <List.Section title="Configuration">
        <List.Item title="Office Location" left={(p) => <List.Icon {...p} icon="map-marker-radius-outline" />} onPress={() => navigation.navigate("OfficeLocationSettings")} />
        <List.Item title="Office Timing" left={(p) => <List.Icon {...p} icon="clock-outline" />} onPress={() => navigation.navigate("OfficeTimingSettings")} />
        <List.Item title="Attendance Rules" left={(p) => <List.Icon {...p} icon="rule" />} onPress={() => navigation.navigate("AttendanceRulesSettings")} />
        <List.Item title="Departments & Designations" left={(p) => <List.Icon {...p} icon="office-building-outline" />} onPress={() => navigation.navigate("DepartmentManagement")} />
      </List.Section>

      <List.Section title="Communication">
        <List.Item title="Holidays" left={(p) => <List.Icon {...p} icon="calendar-star" />} onPress={() => navigation.navigate("HolidayManagement")} />
        <List.Item title="Announcements" left={(p) => <List.Icon {...p} icon="bullhorn-outline" />} onPress={() => navigation.navigate("AnnouncementManagement")} />
        <List.Item title="Notification Center" left={(p) => <List.Icon {...p} icon="bell-ring-outline" />} onPress={() => navigation.navigate("NotificationCenter")} />
      </List.Section>

      <List.Section title="Account">
        <List.Item title="My Profile" left={(p) => <List.Icon {...p} icon="account-circle-outline" />} onPress={() => navigation.navigate("Profile")} />
        <List.Item title="Settings" left={(p) => <List.Icon {...p} icon="cog-outline" />} onPress={() => navigation.navigate("Settings")} />
      </List.Section>
    </ScreenContainer>
  );
}
