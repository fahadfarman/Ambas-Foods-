import React from "react";
import { List } from "react-native-paper";
import { useNavigation } from "@react-navigation/native";
import type { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { ScreenContainer } from "@/components/ScreenContainer";
import type { EmployeeStackParamList } from "@/navigation/types";

export function MoreScreen() {
  const navigation = useNavigation<NativeStackNavigationProp<EmployeeStackParamList>>();

  return (
    <ScreenContainer>
      <List.Section>
        <List.Item
          title="My Profile"
          left={(props) => <List.Icon {...props} icon="account-circle-outline" />}
          onPress={() => navigation.navigate("Profile")}
        />
        <List.Item
          title="Attendance Reports"
          left={(props) => <List.Icon {...props} icon="file-chart-outline" />}
          onPress={() => navigation.navigate("AttendanceReports")}
        />
        <List.Item
          title="Notifications"
          left={(props) => <List.Icon {...props} icon="bell-outline" />}
          onPress={() => navigation.navigate("Notifications")}
        />
        <List.Item
          title="Announcements"
          left={(props) => <List.Icon {...props} icon="bullhorn-outline" />}
          onPress={() => navigation.navigate("Announcements")}
        />
        <List.Item
          title="Holiday Calendar"
          left={(props) => <List.Icon {...props} icon="calendar-star" />}
          onPress={() => navigation.navigate("HolidayCalendar")}
        />
        <List.Item
          title="Settings"
          left={(props) => <List.Icon {...props} icon="cog-outline" />}
          onPress={() => navigation.navigate("Settings")}
        />
      </List.Section>
    </ScreenContainer>
  );
}
